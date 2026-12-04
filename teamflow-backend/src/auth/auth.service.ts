import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException
} from '@nestjs/common';

import { InjectModel, InjectConnection } from '@nestjs/mongoose';

import { JwtService } from '@nestjs/jwt';

import { ConfigService } from '@nestjs/config';

import { Model, Connection, Types } from 'mongoose';

import * as bcrypt from 'bcrypt';

import { createHash } from 'crypto';

import {
  User,
  UserDocument,
} from '../users/schemas/user.schema';

import {
  Organization,
  OrganizationDocument,
} from '../organizations/schemas/organization.schema';

import { RegisterDto } from './dto/register.dto';

import { LoginDto } from './dto/login.dto';

import { UserRole } from '../common/enums/user-role.enum';

import { JwtPayload } from './interfaces/jwt-payload.interface';

import { UserStatus } from '../common/enums/user-status.enum';

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: number }).code === 11000
  );
}

// bcrypt truncates input at 72 bytes, which would make every JWT
// from the same user look identical. SHA-256 covers the whole token.
function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectModel(Organization.name)
    private readonly organizationModel: Model<OrganizationDocument>,

    @InjectConnection()
    private readonly connection: Connection,

    private readonly jwtService: JwtService,

    private readonly configService: ConfigService,
  ) {}

  private async generateTokens(payload: JwtPayload) {
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
      expiresIn: this.configService.get<string>(
        'JWT_ACCESS_EXPIRY',
        '15m',
      ) as any,
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get<string>(
        'JWT_REFRESH_EXPIRY',
        '7d',
      ) as any,
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  private async saveRefreshToken(userId: string, refreshToken: string) {
    const refreshTokenHash = hashRefreshToken(refreshToken);

    await this.userModel.updateOne(
      { _id: userId },
      {
        $set: {
          refreshTokenHash,
        },
      },
    );
  }

  async register(dto: RegisterDto) {
    const session = await this.connection.startSession();

    try {
      let result: any;

      await session.withTransaction(async () => {
        const organization = await this.organizationModel.create(
          [
            {
              name: dto.organizationName.trim(),
              domain: dto.organizationDomain.toLowerCase().trim(),
            },
          ],
          { session },
        );

        const passwordHash = await bcrypt.hash(dto.password, 12);

        const users = await this.userModel.create(
          [
            {
              organizationId: organization[0]._id,
              firstName: dto.firstName.trim(),
              lastName: dto.lastName.trim(),
              email: dto.email.toLowerCase().trim(),
              passwordHash,
              role: UserRole.HR_ADMIN,
              status: 'ACTIVE',
            },
          ],
          { session },
        );

        result = {
          organization: organization[0],
          user: users[0],
        };
      });

      const tokens = await this.generateTokens({
        sub: result.user._id.toString(),
        organizationId: result.organization._id.toString(),
        role: result.user.role,
      });

      await this.saveRefreshToken(
        result.user._id.toString(),
        tokens.refreshToken,
      );

      return {
        message: 'Organization registered successfully',

        user: {
          id: result.user._id,
          firstName: result.user.firstName,
          lastName: result.user.lastName,
          email: result.user.email,
          role: result.user.role,
        },

        organization: {
          id: result.organization._id,
          name: result.organization.name,
          domain: result.organization.domain,
        },

        accessToken: tokens.accessToken,

        refreshToken: tokens.refreshToken,
      };
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException(
          'Organization domain or user email already exists',
        );
      }

      throw error;
    } finally {
      await session.endSession();
    }
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();

    // Find the user globally using their unique email.
    const user = await this.userModel
      .findOne({
        email,
        status: 'ACTIVE',
      })
      .select('+passwordHash');

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Resolve the organization from the matched user.
    const organization = await this.organizationModel
      .findOne({
        _id: user.organizationId,
        status: 'ACTIVE',
      })
      .select('_id name domain');

    if (!organization) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Verify password.
    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Preserve tenant isolation in JWT.
    const payload: JwtPayload = {
      sub: user._id.toString(),
      organizationId: organization._id.toString(),
      role: user.role,
    };

    const tokens = await this.generateTokens(payload);

    // Save the hashed refresh token.
    await this.saveRefreshToken(user._id.toString(), tokens.refreshToken);

    return {
      message: 'Login successful',

      user: {
        userId: user._id.toString(),
        organizationId: user.organizationId.toString(),
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      },

      organization: {
        id: organization._id.toString(),
        name: organization.name,
        domain: organization.domain,
      },

      accessToken: tokens.accessToken,

      refreshToken: tokens.refreshToken,
    };
  }

  async refreshTokens(refreshToken: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }

    let payload: JwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
    const user = await this.userModel
      .findOne({
        _id: new Types.ObjectId(payload.sub),
        organizationId: new Types.ObjectId(payload.organizationId),
        status: 'ACTIVE',
      })
      .select('+refreshTokenHash');
    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedException('Refresh token is no longer valid');
    }

    const incomingHash = hashRefreshToken(refreshToken);

    if (incomingHash !== user.refreshTokenHash) {
      throw new UnauthorizedException(
        'Refresh token has been revoked or rotated',
      );
    }

    const organization = await this.organizationModel
      .findOne({
        _id: payload.organizationId,
        status: 'ACTIVE',
      })
      .select('_id');

    if (!organization) {
      throw new UnauthorizedException('Organization is inactive');
    }

    const tokens = await this.generateTokens({
      sub: user._id.toString(),
      organizationId: user.organizationId.toString(),
      role: user.role,
    });

    const newHash = hashRefreshToken(tokens.refreshToken);

    // Atomic compare-and-swap prevents two concurrent refreshes
    // from both successfully rotating the same refresh token.
    const update = await this.userModel.updateOne(
      {
        _id: user._id,
        refreshTokenHash: user.refreshTokenHash,
      },
      {
        $set: {
          refreshTokenHash: newHash,
        },
      },
    );

    if (update.modifiedCount !== 1) {
      throw new UnauthorizedException('Refresh token has already been rotated');
    }

    return tokens;
  }

  async logout(userId: string) {
    await this.userModel.updateOne(
      {
        _id: userId,
      },
      {
        $set: {
          refreshTokenHash: null,
        },
      },
    );

    return {
      message: 'Logged out successfully',
    };
  }

  async acceptInvitation(token: string, password: string) {
    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new BadRequestException('Password must not exceed 72 bytes');
    }

    const invitationTokenHash = createHash('sha256')
      .update(token)
      .digest('hex');

    const user = await this.userModel
      .findOne({
        invitationTokenHash,
        status: UserStatus.INVITED,
        role: UserRole.HR_ADMIN,
        invitationExpiresAt: { $gt: new Date() },
      })
      .select('+invitationTokenHash +invitationExpiresAt');

    if (!user) {
      throw new BadRequestException(
        'Invitation is invalid, expired, or already used',
      );
    }

    // Do not activate an account for an inactive organization.
    const organization = await this.organizationModel
      .findOne({
        _id: user.organizationId,
        status: 'ACTIVE',
      })
      .select('_id');

    if (!organization) {
      throw new BadRequestException(
        'Invitation is invalid, expired, or already used',
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Atomic update ensures an invitation can only be accepted once,
    // even if two requests arrive at nearly the same time.
    const activatedUser = await this.userModel
      .findOneAndUpdate(
        {
          _id: user._id,
          organizationId: user.organizationId,
          invitationTokenHash,
          status: UserStatus.INVITED,
          role: UserRole.HR_ADMIN,
          invitationExpiresAt: { $gt: new Date() },
        },
        {
          $set: {
            passwordHash,
            status: UserStatus.ACTIVE,
            invitationAcceptedAt: new Date(),
            refreshTokenHash: null,
            invitationTokenHash: null,
            invitationExpiresAt: null,
          },
        },
        {
          new: true,
          runValidators: true,
        },
      )
      .select(
        'firstName lastName email role status organizationId invitationAcceptedAt',
      )
      .lean()
      .exec();

    if (!activatedUser) {
      throw new BadRequestException(
        'Invitation is invalid, expired, or already used',
      );
    }

    return {
      message: 'Invitation accepted successfully. You can now log in.',
      user: {
        id: activatedUser._id.toString(),
        firstName: activatedUser.firstName,
        lastName: activatedUser.lastName,
        email: activatedUser.email,
        role: activatedUser.role,
        status: activatedUser.status,
        organizationId: activatedUser.organizationId.toString(),
      },
    };
  }
}
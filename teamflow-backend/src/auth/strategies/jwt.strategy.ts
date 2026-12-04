
import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import {
  User,
  UserDocument,
} from '../../users/schemas/user.schema';

import {
  Organization,
  OrganizationDocument,
} from '../../organizations/schemas/organization.schema';

import { JwtPayload } from '../interfaces/jwt-payload.interface';
import { UserRole } from '../../common/enums/user-role.enum';
import { OrganizationStatus } from '../../common/enums/organization-status.enum';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectModel(Organization.name)
    private readonly organizationModel: Model<OrganizationDocument>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),

      ignoreExpiration: false,

      secretOrKey: configService.getOrThrow<string>(
        'JWT_ACCESS_SECRET',
      ),
    });
  }

  async validate(payload: JwtPayload) {
    // Validate token identifiers.
    if (
      !Types.ObjectId.isValid(payload.sub) ||
      !Types.ObjectId.isValid(payload.organizationId)
    ) {
      throw new UnauthorizedException('Invalid token');
    }

    // Always verify the user against the database.
    // Never trust the role supplied by the JWT payload.
    const user = await this.userModel
      .findOne({
        _id: new Types.ObjectId(payload.sub),
        organizationId: new Types.ObjectId(payload.organizationId),
        status: 'ACTIVE',
      })
      .select(
        '_id organizationId firstName lastName email role',
      )
      .lean()
      .exec();

    if (!user) {
      throw new UnauthorizedException(
        'User is inactive or does not exist',
      );
    }

    // Super Admin has platform-level access.
    // Their access must not depend on the status of
    // the organization associated with their user record.
    if (user.role !== UserRole.SUPER_ADMIN) {
      const organization = await this.organizationModel
        .findOne({
          _id: user.organizationId,
          status: OrganizationStatus.ACTIVE,
        })
        .select('_id')
        .lean()
        .exec();

      if (!organization) {
        throw new UnauthorizedException(
          'Your organization is inactive or suspended. Please contact platform support.',
        );
      }
    }

    return {
      userId: user._id.toString(),
      organizationId: user.organizationId.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    };
  }
}

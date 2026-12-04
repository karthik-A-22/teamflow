import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import {
  Organization,
  OrganizationDocument,
} from './schemas/organization.schema';

import { User, UserDocument } from '../users/schemas/user.schema';

import { UserRole } from '../common/enums/user-role.enum';

import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';

import { OrganizationStatus } from '../common/enums/organization-status.enum';
import { ServiceUnavailableException } from '@nestjs/common';

import { ConfigService } from '@nestjs/config';

import { randomBytes, createHash } from 'crypto';

import { EmailService } from '../email/email.service';

import { UserStatus } from '../common/enums/user-status.enum';

import { InviteHrAdminDto } from './dto/invite-hr-admin.dto';

interface OrganizationHrAdminResult {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: UserStatus;
  invitationExpiresAt: Date | null;
}

export interface OrganizationResult {
  _id: Types.ObjectId;
  name: string;
  domain: string;
  status: OrganizationStatus;
  createdAt?: Date;
  updatedAt?: Date;
  hrAdmin: OrganizationHrAdminResult | null;
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: number }).code === 11000
  );
}

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectModel(Organization.name)
    private readonly organizationModel: Model<OrganizationDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    private readonly emailService: EmailService,

    private readonly configService: ConfigService,
  ) {}

  private validateId(id: string): void {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid organization ID');
    }
  }

  private normalizeUpdate(dto: UpdateOrganizationDto) {
    const updateData = { ...dto };

    if (updateData.name !== undefined) {
      updateData.name = updateData.name.trim();
    }

    if (updateData.domain !== undefined) {
      updateData.domain = updateData.domain.trim().toLowerCase();
    }

    return updateData;
  }

  async create(dto: CreateOrganizationDto) {
    try {
      const organization = new this.organizationModel({
        name: dto.name.trim(),
        domain: dto.domain.trim().toLowerCase(),
        status: OrganizationStatus.ACTIVE,
      });

      return await organization.save();
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('Organization domain already exists');
      }

      throw error;
    }
  }

  async findAll(): Promise<OrganizationResult[]> {
    const organizations = await this.organizationModel
      .find()
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    if (!organizations.length) {
      return [];
    }

    const organizationIds = organizations.map((org) => org._id);

    const hrAdmins = await this.userModel
      .find({
        organizationId: { $in: organizationIds },
        role: UserRole.HR_ADMIN,
        status: { $in: [UserStatus.ACTIVE, UserStatus.INVITED] },
      })
      .select(
        '_id organizationId firstName lastName email status createdAt +invitationExpiresAt',
      )
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    const hrAdminMap = new Map<string, OrganizationHrAdminResult>();

    for (const admin of hrAdmins) {
      const organizationId = admin.organizationId.toString();
      const existingAdmin = hrAdminMap.get(organizationId);

      // Prefer ACTIVE over INVITED.
      // Since results are newest-first, retain the newest admin of each status.
      if (
        !existingAdmin ||
        (existingAdmin.status !== UserStatus.ACTIVE &&
          admin.status === UserStatus.ACTIVE)
      ) {
        hrAdminMap.set(organizationId, {
          id: admin._id.toString(),
          firstName: admin.firstName,
          lastName: admin.lastName,
          email: admin.email,
          status: admin.status,
          invitationExpiresAt: admin.invitationExpiresAt ?? null,
        });
      }
    }

    return organizations.map((organization) => ({
      ...organization,
      hrAdmin: hrAdminMap.get(organization._id.toString()) ?? null,
    }));
  }

  async findOne(id: string) {
    this.validateId(id);

    const organization = await this.organizationModel
      .findById(id)
      .lean()
      .exec();

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return organization;
  }

  async update(id: string, dto: UpdateOrganizationDto) {
    this.validateId(id);

    const updateData = this.normalizeUpdate(dto);

    try {
      const organization = await this.organizationModel
        .findByIdAndUpdate(
          id,
          { $set: updateData },
          {
            new: true,
            runValidators: true,
          },
        )
        .lean()
        .exec();

      if (!organization) {
        throw new NotFoundException('Organization not found');
      }

      return organization;
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('Organization domain already exists');
      }

      throw error;
    }
  }

  async updateStatus(id: string, status: OrganizationStatus) {
    this.validateId(id);

    const organization = await this.organizationModel
      .findByIdAndUpdate(
        id,
        { $set: { status } },
        {
          new: true,
          runValidators: true,
        },
      )
      .lean()
      .exec();

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return organization;
  }

  // ==========================================
  // HR ADMIN - OWN ORGANIZATION
  // ==========================================

  async findMyOrganization(organizationId: string) {
    this.validateId(organizationId);

    const organization = await this.organizationModel
      .findById(organizationId)
      .lean()
      .exec();

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return organization;
  }

  async updateMyOrganization(
    organizationId: string,
    dto: UpdateOrganizationDto,
  ) {
    this.validateId(organizationId);

    const updateData = this.normalizeUpdate(dto);

    try {
      const organization = await this.organizationModel
        .findByIdAndUpdate(
          organizationId,
          { $set: updateData },
          {
            new: true,
            runValidators: true,
          },
        )
        .lean()
        .exec();

      if (!organization) {
        throw new NotFoundException('Organization not found');
      }

      return organization;
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('Organization domain already exists');
      }

      throw error;
    }
  }

  async getPlatformStats() {
    const now = new Date();

    const currentMonthStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
    );

    const previousMonthStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1),
    );

    const trendStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1),
    );

    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (5 - index), 1),
      );

      return {
        key: `${date.getUTCFullYear()}-${String(
          date.getUTCMonth() + 1,
        ).padStart(2, '0')}`,
        month: date.toLocaleString('en-US', {
          month: 'short',
          timeZone: 'UTC',
        }),
        year: date.getUTCFullYear(),
      };
    });

    const tenantUserFilter = {
      role: { $ne: UserRole.SUPER_ADMIN },
    };

    const [
      totalOrganizations,
      activeOrganizations,
      inactiveOrganizations,
      suspendedOrganizations,
      totalUsers,
      totalEmployees,
      organizationsThisMonth,
      organizationsPreviousMonth,
      usersThisMonth,
      usersPreviousMonth,
      monthlyOrganizationData,
      monthlyUserData,
    ] = await Promise.all([
      this.organizationModel.countDocuments(),

      this.organizationModel.countDocuments({
        status: OrganizationStatus.ACTIVE,
      }),

      this.organizationModel.countDocuments({
        status: OrganizationStatus.INACTIVE,
      }),

      this.organizationModel.countDocuments({
        status: OrganizationStatus.SUSPENDED,
      }),

      this.userModel.countDocuments(tenantUserFilter),

      this.userModel.countDocuments({
        role: UserRole.EMPLOYEE,
      }),

      this.organizationModel.countDocuments({
        createdAt: { $gte: currentMonthStart },
      }),

      this.organizationModel.countDocuments({
        createdAt: {
          $gte: previousMonthStart,
          $lt: currentMonthStart,
        },
      }),

      this.userModel.countDocuments({
        ...tenantUserFilter,
        createdAt: { $gte: currentMonthStart },
      }),

      this.userModel.countDocuments({
        ...tenantUserFilter,
        createdAt: {
          $gte: previousMonthStart,
          $lt: currentMonthStart,
        },
      }),

      this.organizationModel.aggregate([
        {
          $match: {
            createdAt: { $gte: trendStart },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m',
                date: '$createdAt',
                timezone: 'UTC',
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),

      this.userModel.aggregate([
        {
          $match: {
            ...tenantUserFilter,
            createdAt: { $gte: trendStart },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m',
                date: '$createdAt',
                timezone: 'UTC',
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const organizationCounts = new Map<string, number>(
      monthlyOrganizationData.map((item) => [item._id, item.count]),
    );

    const userCounts = new Map<string, number>(
      monthlyUserData.map((item) => [item._id, item.count]),
    );

    return {
      organizations: {
        total: totalOrganizations,
        active: activeOrganizations,
        inactive: inactiveOrganizations,
        suspended: suspendedOrganizations,
        createdThisMonth: organizationsThisMonth,
        createdPreviousMonth: organizationsPreviousMonth,
      },

      users: {
        total: totalUsers,
        employees: totalEmployees,
        createdThisMonth: usersThisMonth,
        createdPreviousMonth: usersPreviousMonth,
      },

      registrationTrend: months.map((month) => ({
        month: month.month,
        year: month.year,
        count: organizationCounts.get(month.key) ?? 0,
      })),

      userRegistrationTrend: months.map((month) => ({
        month: month.month,
        year: month.year,
        count: userCounts.get(month.key) ?? 0,
      })),
    };
  }

  async inviteHrAdmin(organizationId: string, dto: InviteHrAdminDto) {
    this.validateId(organizationId);

    const organization = await this.organizationModel.findOne({
      _id: organizationId,
      status: OrganizationStatus.ACTIVE,
    });

    if (!organization) {
      throw new NotFoundException('Active organization not found');
    }

    const email = dto.email.trim().toLowerCase();

    const existingUser = await this.userModel.findOne({
      email,
    });

    if (existingUser) {
      throw new ConflictException('This email address is already registered');
    }

    const rawToken = randomBytes(32).toString('hex');

    const invitationTokenHash = createHash('sha256')
      .update(rawToken)
      .digest('hex');

    const invitationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    let invitedUser: UserDocument;

    try {
      invitedUser = await this.userModel.create({
        organizationId: organization._id,
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        email,
        passwordHash: null,
        role: UserRole.HR_ADMIN,
        status: UserStatus.INVITED,
        invitationTokenHash,
        invitationExpiresAt,
        refreshTokenHash: null,
      });
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('This email address is already registered');
      }

      throw error;
    }

    const frontendUrl = this.configService
      .getOrThrow<string>('FRONTEND_URL')
      .replace(/\/+$/, '');

    const invitationUrl = `${frontendUrl}/accept-invitation?token=${rawToken}`;

    try {
      await this.emailService.sendHrAdminInvitation(
        invitedUser.email,
        invitedUser.firstName,
        organization.name,
        invitationUrl,
      );
    } catch {
      // Keep the invited record so the invitation can be resent.
      throw new ServiceUnavailableException(
        'The HR Admin account was created, but the invitation email could not be sent. Please retry the invitation.',
      );
    }

    return {
      message: 'HR Admin invitation sent successfully',
      user: {
        id: invitedUser._id.toString(),
        firstName: invitedUser.firstName,
        lastName: invitedUser.lastName,
        email: invitedUser.email,
        role: invitedUser.role,
        status: invitedUser.status,
        organizationId: invitedUser.organizationId.toString(),
        invitationExpiresAt,
      },
    };
  }

  async resendHrAdminInvitation(organizationId: string) {
    this.validateId(organizationId);

    const organization = await this.organizationModel.findOne({
      _id: organizationId,
      status: OrganizationStatus.ACTIVE,
    });

    if (!organization) {
      throw new NotFoundException('Active organization not found');
    }

    const invitedUser = await this.userModel.findOne({
      organizationId: organization._id,
      role: UserRole.HR_ADMIN,
      status: UserStatus.INVITED,
    });

    if (!invitedUser) {
      throw new NotFoundException(
        'No pending HR Admin invitation found for this organization',
      );
    }

    const rawToken = randomBytes(32).toString('hex');

    const invitationTokenHash = createHash('sha256')
      .update(rawToken)
      .digest('hex');

    const invitationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    // Replace the old token. Only the new invitation will be valid.
    const updatedUser = await this.userModel.findOneAndUpdate(
      {
        _id: invitedUser._id,
        organizationId: organization._id,
        role: UserRole.HR_ADMIN,
        status: UserStatus.INVITED,
      },
      {
        $set: {
          invitationTokenHash,
          invitationExpiresAt,
        },
      },
      {
        new: true,
      },
    );

    if (!updatedUser) {
      throw new ConflictException(
        'Invitation could not be renewed. Please try again.',
      );
    }

    const frontendUrl = this.configService
      .getOrThrow<string>('FRONTEND_URL')
      .replace(/\/+$/, '');

    const invitationUrl = `${frontendUrl}/accept-invitation?token=${rawToken}`;

    try {
      await this.emailService.sendHrAdminInvitation(
        updatedUser.email,
        updatedUser.firstName,
        organization.name,
        invitationUrl,
      );
    } catch {
      throw new ServiceUnavailableException(
        'Invitation was renewed, but the email could not be sent. Please retry.',
      );
    }

    return {
      message: 'HR Admin invitation resent successfully',
      user: {
        id: updatedUser._id.toString(),
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        role: updatedUser.role,
        status: updatedUser.status,
        invitationExpiresAt,
      },
    };
  }
}

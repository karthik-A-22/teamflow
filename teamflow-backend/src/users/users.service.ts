import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';

import { Model, Types } from 'mongoose';

import { User, UserDocument } from './schemas/user.schema';

import { UserRole } from '../common/enums/user-role.enum';

import { UserStatus } from '../common/enums/user-status.enum';

import { ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { MongoServerError } from 'mongodb';
import { UserQueryDto } from './dto/user-query.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Department, DepartmentDocument } from 'src/departments/schemas/department.schema';
import { LeaveBalancesService } from 'src/leave-balances/leave-balances.service';


@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    @InjectModel(Department.name)
    private readonly departmentModel: Model<DepartmentDocument>,
     private readonly leaveBalancesService: LeaveBalancesService
  ) {}

  private validateObjectId(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid MongoDB ObjectId');
    }
  }

  async findByOrganization(
    organizationId: string,
    requesterId: string,
    requesterRole: UserRole,
    query: UserQueryDto,
  ) {
    this.validateObjectId(organizationId);
    this.validateObjectId(requesterId);

    const {
      page = 1,
      limit = 10,
      search,
      departmentId,
      status,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const filter: any = {
      organizationId: new Types.ObjectId(organizationId),
    };

    // Default to active employees unless a status is specified.
    filter.status = status ?? UserStatus.ACTIVE;

    // Managers can only see their direct reports.
    if (requesterRole === UserRole.MANAGER) {
      filter.managerId = new Types.ObjectId(requesterId);
    }

    if (departmentId) {
      this.validateObjectId(departmentId);
      filter.departmentId = new Types.ObjectId(departmentId);
    }

    if (search?.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      filter.$or = [
        { firstName: { $regex: escapedSearch, $options: 'i' } },
        { lastName: { $regex: escapedSearch, $options: 'i' } },
        { email: { $regex: escapedSearch, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;

    const sort: Record<string, 1 | -1> = {
      [sortBy]: sortOrder === 'asc' ? 1 : -1,
    };

    const [users, total] = await Promise.all([
      this.userModel
        .find(filter)
        .select('-passwordHash -refreshTokenHash')
        .populate('managerId', 'firstName lastName email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),

      this.userModel.countDocuments(filter),
    ]);

    return {
      data: users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
  }

  async findOne(
    organizationId: string,
    userId: string,
    requesterId: string,
    requesterRole: UserRole,
  ) {
    this.validateObjectId(organizationId);
    this.validateObjectId(userId);
    this.validateObjectId(requesterId);

    const filter: any = {
      _id: new Types.ObjectId(userId),
      organizationId: new Types.ObjectId(organizationId),
      status: UserStatus.ACTIVE,
    };

    if (requesterRole === UserRole.MANAGER) {
      filter.managerId = new Types.ObjectId(requesterId);
    }

    const user = await this.userModel
      .findOne(filter)
      .select('-passwordHash -refreshTokenHash')
      .populate('managerId', 'firstName lastName email')
      .lean();

    if (!user) {
      throw new NotFoundException(
        'User not found in permitted organization scope',
      );
    }

    return user;
  }

  async updateStatus(
    organizationId: string,
    userId: string,
    requesterId: string,
    status: UserStatus,
  ) {
    this.validateObjectId(organizationId);
    this.validateObjectId(userId);
    this.validateObjectId(requesterId);

    if (userId === requesterId) {
      throw new ForbiddenException(
        'You cannot deactivate or modify your own account status',
      );
    }

    const user = await this.userModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(userId),
          organizationId: new Types.ObjectId(organizationId),
        },
        {
          $set: { status },
        },
        {
          new: true,
          runValidators: true,
        },
      )
      .select('-passwordHash -refreshTokenHash')
      .lean();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      message: 'User status updated successfully',
      user,
    };
  }

  async createEmployee(organizationId: string, dto: CreateUserDto) {
    this.validateObjectId(organizationId);

    const normalizedEmail = dto.email.toLowerCase().trim();

    if (dto.managerId) {
      this.validateObjectId(dto.managerId);

      const manager = await this.userModel
        .findOne({
          _id: new Types.ObjectId(dto.managerId),
          organizationId: new Types.ObjectId(organizationId),
          role: UserRole.MANAGER,
          status: UserStatus.ACTIVE,
        })
        .select('_id');

      if (!manager) {
        throw new BadRequestException('Manager not found in this organization');
      }
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    try {
      const employee = await this.userModel.create({
        organizationId: new Types.ObjectId(organizationId),
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        email: normalizedEmail,
        passwordHash,
        role: UserRole.EMPLOYEE,
        status: UserStatus.ACTIVE,
        managerId: dto.managerId ? new Types.ObjectId(dto.managerId) : null,
      });
      const leaveYear = new Date().getFullYear();

      await this.leaveBalancesService.initializeEmployeeBalances(
        organizationId,
        employee.id,
        leaveYear,
      );

      // Remove sensitive fields using destructuring.
      const {
        passwordHash: _passwordHash,
        refreshTokenHash: _refreshTokenHash,
        ...safeUser
      } = employee.toObject();

      return {
        message: 'Employee created successfully',
        user: safeUser,
      };
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) {
        throw new ConflictException(
          'Email already exists in this organization',
        );
      }

      throw error;
    }
  }

  async updateEmployee(
    organizationId: string,
    userId: string,
    dto: UpdateUserDto,
  ) {
    this.validateObjectId(organizationId);
    this.validateObjectId(userId);

    const updateData: Record<string, string> = {};

    if (dto.firstName !== undefined) {
      updateData.firstName = dto.firstName.trim();
    }

    if (dto.lastName !== undefined) {
      updateData.lastName = dto.lastName.trim();
    }

    if (dto.email !== undefined) {
      updateData.email = dto.email.toLowerCase().trim();
    }

    if (Object.keys(updateData).length === 0) {
      throw new BadRequestException('No fields provided for update');
    }

    try {
      const user = await this.userModel
        .findOneAndUpdate(
          {
            _id: new Types.ObjectId(userId),
            organizationId: new Types.ObjectId(organizationId),
          },
          { $set: updateData },
          { new: true, runValidators: true },
        )
        .select('-passwordHash -refreshTokenHash')
        .lean();

      if (!user) {
        throw new NotFoundException('Employee not found');
      }

      return {
        message: 'Employee updated successfully',
        user,
      };
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) {
        throw new ConflictException('Email already exists');
      }

      throw error;
    }
  }

  async updateUserRole(
    organizationId: string,
    userId: string,
    requesterId: string,
    role: UserRole,
  ) {
    this.validateObjectId(organizationId);
    this.validateObjectId(userId);
    this.validateObjectId(requesterId);

    if (userId === requesterId) {
      throw new ForbiddenException('You cannot change your own role');
    }

    if (![UserRole.EMPLOYEE, UserRole.MANAGER].includes(role)) {
      throw new BadRequestException(
        'Only EMPLOYEE and MANAGER roles can be assigned through this API',
      );
    }

    const user = await this.userModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(userId),
          organizationId: new Types.ObjectId(organizationId),
        },
        { $set: { role } },
        { new: true, runValidators: true },
      )
      .select('-passwordHash -refreshTokenHash')
      .lean();

    if (!user) {
      throw new NotFoundException('Employee not found');
    }

    return {
      message: `User role updated to ${role}`,
      user,
    };
  }

  async assignDepartment(
    organizationId: string,
    userId: string,
    departmentId: string,
  ) {
    this.validateObjectId(organizationId);
    this.validateObjectId(userId);
    this.validateObjectId(departmentId);

    const department = await this.departmentModel
      .findOne({
        _id: new Types.ObjectId(departmentId),
        organizationId: new Types.ObjectId(organizationId),
        isActive: true,
      })
      .select('_id');

    if (!department) {
      throw new BadRequestException(
        'Active department not found in this organization',
      );
    }

    const user = await this.userModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(userId),
          organizationId: new Types.ObjectId(organizationId),
        },
        {
          $set: {
            departmentId: new Types.ObjectId(departmentId),
          },
        },
        { new: true, runValidators: true },
      )
      .select('-passwordHash -refreshTokenHash')
      .populate('departmentId', 'name code')
      .lean();

    if (!user) {
      throw new NotFoundException('Employee not found');
    }

    return {
      message: 'Employee department assigned successfully',
      user,
    };
  }
}

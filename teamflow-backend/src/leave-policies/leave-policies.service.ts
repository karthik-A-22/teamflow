import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MongoServerError } from 'mongodb';

import {
  LeavePolicy,
  LeavePolicyDocument,
} from './schemas/leave-policy.schema';

import { CreateLeavePolicyDto } from './dto/create-leave-policy.dto';
import { UpdateLeavePolicyDto } from './dto/update-leave-policy.dto';
import { LeavePolicyQueryDto } from './dto/leave-policy-query.dto';

@Injectable()
export class LeavePoliciesService {
  constructor(
    @InjectModel(LeavePolicy.name)
    private readonly leavePolicyModel: Model<LeavePolicyDocument>,
  ) {}

  private validateId(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid MongoDB ObjectId');
    }
  }

  private validateCarryForward(
    carryForward: boolean | undefined,
    maxCarryForwardDays: number | undefined,
  ) {
    if (
      carryForward === false &&
      maxCarryForwardDays !== undefined &&
      maxCarryForwardDays > 0
    ) {
      throw new BadRequestException(
        'Maximum carry-forward days must be zero when carry-forward is disabled',
      );
    }
  }

  async create(organizationId: string, dto: CreateLeavePolicyDto) {
    this.validateId(organizationId);

    this.validateCarryForward(dto.carryForward, dto.maxCarryForwardDays);

    if (
      dto.carryForward === true &&
      (dto.maxCarryForwardDays ?? 0) > dto.annualAllowance
    ) {
      throw new BadRequestException(
        'Carry-forward limit cannot exceed annual allowance',
      );
    }

    try {
      const policy = await this.leavePolicyModel.create({
        organizationId: new Types.ObjectId(organizationId),
        leaveType: dto.leaveType,
        annualAllowance: dto.annualAllowance,
        isPaid: dto.isPaid ?? true,
        carryForward: dto.carryForward ?? false,
        maxCarryForwardDays: dto.maxCarryForwardDays ?? 0,
        maxConsecutiveDays: dto.maxConsecutiveDays ?? 0,
        requiresAttachment: dto.requiresAttachment ?? false,
        minNoticeDays: dto.minNoticeDays ?? 0,
      });

      return {
        message: 'Leave policy created successfully',
        policy,
      };
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) {
        throw new ConflictException(
          'Policy already exists for this leave type',
        );
      }

      throw error;
    }
  }

  async findAll(
    organizationId: string,
    includeInactive = false,
    query?: LeavePolicyQueryDto,
  ) {
    this.validateId(organizationId);

    const filter: Record<string, unknown> = {
      organizationId: new Types.ObjectId(organizationId),
    };

    if (!includeInactive) {
      filter.isActive = true;
    } else if (query?.isActive !== undefined) {
      filter.isActive = query.isActive === 'true';
    }

    if (query?.leaveType) {
      filter.leaveType = query.leaveType;
    }

    return this.leavePolicyModel
      .find(filter)
      .sort({ leaveType: 1 })
      .lean();
  }

  async findOne(organizationId: string, policyId: string) {
    this.validateId(organizationId);
    this.validateId(policyId);

    const policy = await this.leavePolicyModel
      .findOne({
        _id: new Types.ObjectId(policyId),
        organizationId: new Types.ObjectId(organizationId),
      })
      .lean();

    if (!policy) {
      throw new NotFoundException('Leave policy not found');
    }

    return policy;
  }

  async update(
    organizationId: string,
    policyId: string,
    dto: UpdateLeavePolicyDto,
  ) {
    this.validateId(organizationId);
    this.validateId(policyId);

    const existing = await this.leavePolicyModel.findOne({
      _id: new Types.ObjectId(policyId),
      organizationId: new Types.ObjectId(organizationId),
    });

    if (!existing) {
      throw new NotFoundException('Leave policy not found');
    }

    const carryForward = dto.carryForward ?? existing.carryForward;
    const maxCarryForwardDays =
      dto.maxCarryForwardDays ?? existing.maxCarryForwardDays;
    const annualAllowance = dto.annualAllowance ?? existing.annualAllowance;

    if (!carryForward && maxCarryForwardDays > 0) {
      throw new BadRequestException(
        'Maximum carry-forward days must be zero when carry-forward is disabled',
      );
    }

    if (carryForward && maxCarryForwardDays > annualAllowance) {
      throw new BadRequestException(
        'Carry-forward limit cannot exceed annual allowance',
      );
    }

    try {
      const policy = await this.leavePolicyModel
        .findOneAndUpdate(
          {
            _id: new Types.ObjectId(policyId),
            organizationId: new Types.ObjectId(organizationId),
          },
          { $set: dto },
          { new: true, runValidators: true },
        )
        .lean();

      return {
        message: 'Leave policy updated successfully',
        policy,
      };
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) {
        throw new ConflictException(
          'Policy already exists for this leave type',
        );
      }

      throw error;
    }
  }

  async updateStatus(
    organizationId: string,
    policyId: string,
    isActive: boolean,
  ) {
    this.validateId(organizationId);
    this.validateId(policyId);

    const policy = await this.leavePolicyModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(policyId),
          organizationId: new Types.ObjectId(organizationId),
        },
        { $set: { isActive } },
        { new: true, runValidators: true },
      )
      .lean();

    if (!policy) {
      throw new NotFoundException('Leave policy not found');
    }

    return {
      message: 'Leave policy status updated successfully',
      policy,
    };
  }
}
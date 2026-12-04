import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MongoServerError } from 'mongodb';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import {
  LeaveBalance,
  LeaveBalanceDocument,
} from './schemas/leave-balance.schema';

import {
  LeavePolicy,
  LeavePolicyDocument,
} from '../leave-policies/schemas/leave-policy.schema';

import { User, UserDocument } from '../users/schemas/user.schema';
import { UserStatus } from '../common/enums/user-status.enum';
import {
  LeaveBalanceAdjustment,
  LeaveBalanceAdjustmentDocument,
} from './schemas/leave-balance-adjustment.schema';
import { AdjustLeaveBalanceDto } from './dto/adjust-leave-balance.dto';

@Injectable()
export class LeaveBalancesService {
  constructor(
    @InjectConnection()
    private readonly connection: Connection,

    @InjectModel(LeaveBalance.name)
    private readonly balanceModel: Model<LeaveBalanceDocument>,

    @InjectModel(LeavePolicy.name)
    private readonly policyModel: Model<LeavePolicyDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectModel(LeaveBalanceAdjustment.name)
    private readonly adjustmentModel: Model<LeaveBalanceAdjustmentDocument>,
  ) {}

  private validateId(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid MongoDB ObjectId');
    }
  }

  async initializeEmployeeBalances(
    organizationId: string,
    employeeId: string,
    leaveYear: number,
  ): Promise<any[]> {
    this.validateId(organizationId);
    this.validateId(employeeId);

    if (!Number.isInteger(leaveYear) || leaveYear < 2000) {
      throw new BadRequestException('Invalid leave year');
    }

    const employee = await this.userModel
      .findOne({
        _id: new Types.ObjectId(employeeId),
        organizationId: new Types.ObjectId(organizationId),
        status: UserStatus.ACTIVE,
      })
      .select('_id');

    if (!employee) {
      throw new NotFoundException('Active employee not found');
    }

    const policies = await this.policyModel
      .find({
        organizationId: new Types.ObjectId(organizationId),
        isActive: true,
      })
      .lean();

    if (policies.length === 0) {
      throw new BadRequestException(
        'No active leave policies configured for this organization',
      );
    }

    const operations = policies.map((policy) => ({
      updateOne: {
        filter: {
          organizationId: new Types.ObjectId(organizationId),
          employeeId: new Types.ObjectId(employeeId),
          leaveType: policy.leaveType,
          leaveYear,
        },
        update: {
          $setOnInsert: {
            organizationId: new Types.ObjectId(organizationId),
            employeeId: new Types.ObjectId(employeeId),
            policyId: policy._id,
            leaveType: policy.leaveType,
            leaveYear,
            allocated: policy.annualAllowance,
            carryForward: 0,
            used: 0,
            pending: 0,
            adjusted: 0,
          },
        },
        upsert: true,
      },
    }));

    await this.balanceModel.bulkWrite(operations);

    return this.getEmployeeBalances(organizationId, employeeId, leaveYear);
  }

  async getEmployeeBalances(
    organizationId: string,
    employeeId: string,
    leaveYear: number,
  ): Promise<any[]> {
    this.validateId(organizationId);
    this.validateId(employeeId);

    const balances = await this.balanceModel
      .find({
        organizationId: new Types.ObjectId(organizationId),
        employeeId: new Types.ObjectId(employeeId),
        leaveYear,
      })
      .populate('policyId')
      .sort({ leaveType: 1 })
      .lean();

    return balances.map((balance) => {
      const total = balance.allocated + balance.carryForward + balance.adjusted;

      return {
        ...balance,
        total,
        available: Math.max(0, total - balance.used - balance.pending),
      };
    });
  }

  async adjustBalance(
    organizationId: string,
    adjustedBy: string,
    dto: AdjustLeaveBalanceDto,
  ) {
    this.validateId(organizationId);
    this.validateId(adjustedBy);
    this.validateId(dto.employeeId);
    this.validateId(dto.balanceId);

    if (dto.adjustment === 0) {
      throw new BadRequestException('Adjustment must not be zero');
    }

    const session = await this.connection.startSession();

    try {
      let result: any;

      await session.withTransaction(async () => {
        const balance = await this.balanceModel
          .findOne({
            _id: new Types.ObjectId(dto.balanceId),
            organizationId: new Types.ObjectId(organizationId),
            employeeId: new Types.ObjectId(dto.employeeId),
          })
          .session(session);

        if (!balance) {
          throw new NotFoundException('Leave balance not found');
        }

        const newAvailable =
          balance.allocated +
          balance.carryForward +
          balance.adjusted +
          dto.adjustment -
          balance.used -
          balance.pending;

        if (newAvailable < 0) {
          throw new BadRequestException(
            'Adjustment would result in a negative available balance',
          );
        }

        const updatedBalance = await this.balanceModel.findOneAndUpdate(
          {
            _id: balance._id,
            organizationId: new Types.ObjectId(organizationId),
            employeeId: new Types.ObjectId(dto.employeeId),
          },
          {
            $inc: {
              adjusted: dto.adjustment,
            },
          },
          {
            new: true,
            session,
          },
        );

        if (!updatedBalance) {
          throw new ConflictException(
            'Balance changed concurrently. Please retry.',
          );
        }

        await this.adjustmentModel.create(
          [
            {
              organizationId: new Types.ObjectId(organizationId),
              employeeId: new Types.ObjectId(dto.employeeId),
              balanceId: balance._id,
              adjustedBy: new Types.ObjectId(adjustedBy),
              adjustment: dto.adjustment,
              reason: dto.reason,
            },
          ],
          { session },
        );

        result = updatedBalance;
      });

      return {
        message: 'Leave balance adjusted successfully',
        balance: result,
      };
    } finally {
      await session.endSession();
    }
  }

  async getAdjustmentHistory(organizationId: string, employeeId: string) {
    this.validateId(organizationId);
    this.validateId(employeeId);

    return this.adjustmentModel
      .find({
        organizationId: new Types.ObjectId(organizationId),
        employeeId: new Types.ObjectId(employeeId),
      })
      .populate('adjustedBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()
      .exec();
  }
}

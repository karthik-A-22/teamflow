import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { LeaveBalancesService } from './leave-balances.service';

import {
  LeaveBalance,
  LeaveBalanceSchema,
} from './schemas/leave-balance.schema';

import {
  LeavePolicy,
  LeavePolicySchema,
} from '../leave-policies/schemas/leave-policy.schema';

import {
  User,
  UserSchema,
} from '../users/schemas/user.schema';
import { LeaveBalancesController } from './leave-balances.controller';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { LeaveBalanceAdjustment, LeaveBalanceAdjustmentSchema } from './schemas/leave-balance-adjustment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: LeaveBalance.name,
        schema: LeaveBalanceSchema,
      },
      {
        name: LeavePolicy.name,
        schema: LeavePolicySchema,
      },
      {
        name: User.name,
        schema: UserSchema,
      },
      {
        name: LeaveBalanceAdjustment.name,
        schema: LeaveBalanceAdjustmentSchema,
      },
    ]),
  ],
  providers: [LeaveBalancesService, RolesGuard],
  exports: [LeaveBalancesService],
  controllers: [LeaveBalancesController],
})
export class LeaveBalancesModule {}
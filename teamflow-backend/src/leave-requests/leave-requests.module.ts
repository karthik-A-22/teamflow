import { Module } from '@nestjs/common';

import { MongooseModule } from '@nestjs/mongoose';

import { LeaveRequestsController } from './leave-requests.controller';

import { LeaveRequestsService } from './leave-requests.service';

import {
  LeaveRequest,
  LeaveRequestSchema,
} from './schemas/leave-request.schema';

import {
  LeaveBalance,
  LeaveBalanceSchema,
} from '../leave-balances/schemas/leave-balance.schema';

import {
  LeavePolicy,
  LeavePolicySchema,
} from '../leave-policies/schemas/leave-policy.schema';

import {
  User,
  UserSchema,
} from '../users/schemas/user.schema';

import { RolesGuard } from '../auth/guards/roles.guard';
import { HolidaysModule } from 'src/holidays/holidays.module';
import { NotificationsModule } from 'src/notifications/notifications.module';
import { EmailModule } from 'src/email/email.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: LeaveRequest.name,
        schema: LeaveRequestSchema,
      },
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
    ]),
    HolidaysModule,
    NotificationsModule,
    EmailModule
  ],
  controllers: [LeaveRequestsController],
  providers: [LeaveRequestsService, RolesGuard],
  exports: [LeaveRequestsService],
})
export class LeaveRequestsModule {}
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { LeavePoliciesController } from './leave-policies.controller';
import { LeavePoliciesService } from './leave-policies.service';

import {
  LeavePolicy,
  LeavePolicySchema,
} from './schemas/leave-policy.schema';

import { RolesGuard } from '../auth/guards/roles.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: LeavePolicy.name,
        schema: LeavePolicySchema,
      },
    ]),
  ],
  controllers: [LeavePoliciesController],
  providers: [LeavePoliciesService, RolesGuard],
})
export class LeavePoliciesModule {}
import { Module } from '@nestjs/common';

import { MongooseModule } from '@nestjs/mongoose';

import {
  User,
  UserSchema,
} from './schemas/user.schema';

import {
  Department,
  DepartmentSchema,
} from '../departments/schemas/department.schema';

import { UsersController } from './users.controller';

import { UsersService } from './users.service';

import { RolesGuard } from '../auth/guards/roles.guard';
import { LeaveBalancesModule } from 'src/leave-balances/leave-balances.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: User.name,
        schema: UserSchema,
      },
      {
        name: Department.name,
        schema: DepartmentSchema,
      },
    ]),
    LeaveBalancesModule
  ],

  controllers: [UsersController],

  providers: [UsersService, RolesGuard],

  exports: [UsersService],
})
export class UsersModule {}
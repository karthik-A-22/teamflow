import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { LeaveType } from '../../common/enums/leave-type.enum';

export type LeaveBalanceDocument =
  HydratedDocument<LeaveBalance>;

@Schema({
  timestamps: true,
  versionKey: false,
})
export class LeaveBalance {
  @Prop({
    type: Types.ObjectId,
    ref: 'Organization',
    required: true,
  })
  organizationId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
  })
  employeeId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'LeavePolicy',
    required: true,
  })
  policyId: Types.ObjectId;

  @Prop({
    required: true,
    enum: Object.values(LeaveType),
  })
  leaveType: LeaveType;

  @Prop({
    required: true,
    min: 0,
  })
  leaveYear: number;

  @Prop({
    required: true,
    min: 0,
    default: 0,
  })
  allocated: number;

  @Prop({
    required: true,
    min: 0,
    default: 0,
  })
  carryForward: number;

  @Prop({
    required: true,
    min: 0,
    default: 0,
  })
  used: number;

  @Prop({
    required: true,
    min: 0,
    default: 0,
  })
  pending: number;

  @Prop({
    required: true,
    min: 0,
    default: 0,
  })
  adjusted: number;
}

export const LeaveBalanceSchema =
  SchemaFactory.createForClass(LeaveBalance);

LeaveBalanceSchema.index(
  {
    organizationId: 1,
    employeeId: 1,
    leaveType: 1,
    leaveYear: 1,
  },
  { unique: true },
);

LeaveBalanceSchema.index({
  organizationId: 1,
  employeeId: 1,
  leaveYear: 1,
});
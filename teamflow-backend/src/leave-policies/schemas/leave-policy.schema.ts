import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { LeaveType } from '../../common/enums/leave-type.enum';

export type LeavePolicyDocument = HydratedDocument<LeavePolicy>;

@Schema({
  timestamps: true,
  versionKey: false,
})
export class LeavePolicy {
  @Prop({
    type: Types.ObjectId,
    ref: 'Organization',
    required: true,
  })
  organizationId: Types.ObjectId;

  @Prop({
    required: true,
    enum: Object.values(LeaveType),
  })
  leaveType: LeaveType;

  @Prop({
    required: true,
    min: 0,
    default: 0,
  })
  annualAllowance: number;

  @Prop({
    default: true,
  })
  isPaid: boolean;

  @Prop({
    default: false,
  })
  carryForward: boolean;

  @Prop({
    default: 0,
    min: 0,
  })
  maxCarryForwardDays: number;

  @Prop({
    default: 0,
    min: 0,
  })
  maxConsecutiveDays: number;

  @Prop({
    default: false,
  })
  requiresAttachment: boolean;

  @Prop({
    default: 0,
    min: 0,
  })
  minNoticeDays: number;

  @Prop({
    default: true,
  })
  isActive: boolean;
}

export const LeavePolicySchema =
  SchemaFactory.createForClass(LeavePolicy);

LeavePolicySchema.index(
  { organizationId: 1, leaveType: 1 },
  { unique: true },
);

LeavePolicySchema.index({
  organizationId: 1,
  isActive: 1,
});
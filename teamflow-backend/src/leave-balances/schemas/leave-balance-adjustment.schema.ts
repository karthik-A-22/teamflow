import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type LeaveBalanceAdjustmentDocument =
  HydratedDocument<LeaveBalanceAdjustment>;

@Schema({
  timestamps: true,
  versionKey: false,
})
export class LeaveBalanceAdjustment {
  @Prop({ type: Types.ObjectId, ref: 'Organization', required: true })
  organizationId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  employeeId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'LeaveBalance', required: true })
  balanceId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  adjustedBy: Types.ObjectId;

  @Prop({ required: true })
  adjustment: number;

  @Prop({ required: true, trim: true, maxlength: 250 })
  reason: string;
}

export const LeaveBalanceAdjustmentSchema =
  SchemaFactory.createForClass(LeaveBalanceAdjustment);

LeaveBalanceAdjustmentSchema.index({
  organizationId: 1,
  employeeId: 1,
  createdAt: -1,
});
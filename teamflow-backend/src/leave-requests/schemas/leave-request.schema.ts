import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { LeaveType } from '../../common/enums/leave-type.enum';

export enum LeaveRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}

export type LeaveRequestDocument =
  HydratedDocument<LeaveRequest>;

@Schema({ timestamps: true })
export class LeaveRequest {
  @Prop({
    type: Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true,
  })
  organizationId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  employeeId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
  })
  managerId: Types.ObjectId;

  @Prop({
    type: String,
    enum: LeaveType,
    required: true,
  })
  leaveType: LeaveType;

  // Date-only values, normalized to UTC midnight.
  @Prop({ type: Date, required: true })
  startDate: Date;

  @Prop({ type: Date, required: true })
  endDate: Date;

  @Prop({ type: Number, required: true, min: 1 })
  totalDays: number;

  @Prop({ type: String, required: true, trim: true, maxlength: 1000 })
  reason: string;

  @Prop({
    type: String,
    enum: LeaveRequestStatus,
    default: LeaveRequestStatus.PENDING,
    index: true,
  })
  status: LeaveRequestStatus;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  actionBy?: Types.ObjectId;

  @Prop({ type: Date })
  actionAt?: Date;

  @Prop({ type: String, trim: true, maxlength: 500 })
  actionComment?: string;

  @Prop({ type: Boolean, required: true })
  isPaid: boolean;
}

export const LeaveRequestSchema =
  SchemaFactory.createForClass(LeaveRequest);

LeaveRequestSchema.index({
  organizationId: 1,
  employeeId: 1,
  status: 1,
  startDate: 1,
  endDate: 1,
});

LeaveRequestSchema.index({
  organizationId: 1,
  managerId: 1,
  status: 1,
  createdAt: -1,
});
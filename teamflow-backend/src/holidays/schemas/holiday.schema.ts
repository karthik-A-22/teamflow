import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { HolidayType } from '../../common/enums/holiday-type.enum';

export type HolidayDocument = HydratedDocument<Holiday>;

@Schema({ timestamps: true })
export class Holiday {
  @Prop({
    type: Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true,
  })
  organizationId: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  })
  name: string;

  // Stored as UTC midnight, e.g. 2027-01-26T00:00:00.000Z
  @Prop({ type: Date, required: true })
  date: Date;

  @Prop({
    type: String,
    enum: HolidayType,
    required: true,
  })
  type: HolidayType;

  @Prop({
    type: String,
    trim: true,
    maxlength: 500,
  })
  description?: string;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  // Optional office/location label; this day's holiday is
  // organization-wide in this Day 9 implementation.
  @Prop({ type: String, trim: true, maxlength: 100 })
  location?: string;
}

export const HolidaySchema = SchemaFactory.createForClass(Holiday);

HolidaySchema.index(
  { organizationId: 1, date: 1 },
  { unique: true },
);

HolidaySchema.index({
  organizationId: 1,
  date: 1,
  isActive: 1,
});
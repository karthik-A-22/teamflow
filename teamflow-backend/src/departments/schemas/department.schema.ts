import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type DepartmentDocument = HydratedDocument<Department>;

@Schema({
  timestamps: true,
  versionKey: false,
})
export class Department {
  @Prop({
    type: Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true,
  })
  organizationId: Types.ObjectId;

  @Prop({
    required: true,
    trim: true,
    maxlength: 100,
  })
  name: string;

  @Prop({
    required: true,
    uppercase: true,
    trim: true,
    maxlength: 20,
  })
  code: string;

  @Prop({
    trim: true,
    maxlength: 500,
  })
  description?: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    default: null,
  })
  headId?: Types.ObjectId | null;

  @Prop({
    default: true,
  })
  isActive: boolean;
}

export const DepartmentSchema =
  SchemaFactory.createForClass(Department);

DepartmentSchema.index(
  { organizationId: 1, code: 1 },
  { unique: true },
);

DepartmentSchema.index({
  organizationId: 1,
  isActive: 1,
});
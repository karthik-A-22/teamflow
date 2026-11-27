import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { HydratedDocument } from 'mongoose';

import { OrganizationStatus } from '../../common/enums/organization-status.enum';

export type OrganizationDocument = HydratedDocument<Organization>;

@Schema({
  timestamps: true,
  versionKey: false,
})
export class Organization {
  @Prop({
    required: true,
    trim: true,
    maxlength: 100,
  })
  name: string;

  @Prop({
    required: true,
    lowercase: true,
    trim: true,
  })
  domain: string;

  @Prop({
    enum: Object.values(OrganizationStatus),
    default: OrganizationStatus.ACTIVE,
  })
  status: OrganizationStatus;
}

export const OrganizationSchema = SchemaFactory.createForClass(Organization);

OrganizationSchema.index(
  { domain: 1 },
  { unique: true },
);
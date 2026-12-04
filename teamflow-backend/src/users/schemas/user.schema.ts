
import {
  Prop,
  Schema,
  SchemaFactory,
} from '@nestjs/mongoose';

import {
  HydratedDocument,
  Types,
} from 'mongoose';

import { UserRole } from '../../common/enums/user-role.enum';
import { UserStatus } from '../../common/enums/user-status.enum';

export type UserDocument = HydratedDocument<User>;

@Schema({
  timestamps: true,
  versionKey: false,
})
export class User {
  @Prop({
    type: Types.ObjectId,
    ref: 'Organization',
    required: true,
  })
  organizationId: Types.ObjectId;

  @Prop({
    required: true,
    trim: true,
    maxlength: 50,
  })
  firstName: string;

  @Prop({
    required: true,
    trim: true,
    maxlength: 50,
  })
  lastName: string;

  @Prop({
    required: true,
    lowercase: true,
    trim: true,
  })
  email: string;

  @Prop({ type: String, required: false, select: false, default: null })
  passwordHash: string | null;

  @Prop({
    type: String,
    select: false,
    default: null,
  })
  refreshTokenHash: string | null;

  // Invitation security fields
  @Prop({
    type: String,
    select: false,
    default: null,
  })
  invitationTokenHash: string | null;

  @Prop({
    type: Date,
    select: false,
    default: null,
  })
  invitationExpiresAt: Date | null;

  @Prop({
    type: Date,
    default: null,
  })
  invitationAcceptedAt: Date | null;

  @Prop({
    type: String,
    enum: Object.values(UserRole),
    default: UserRole.EMPLOYEE,
  })
  role: UserRole;

  @Prop({
    type: String,
    enum: Object.values(UserStatus),
    default: UserStatus.ACTIVE,
  })
  status: UserStatus;

  @Prop({
    type: Types.ObjectId,
    ref: 'Department',
    default: null,
  })
  departmentId?: Types.ObjectId | null;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    default: null,
  })
  managerId: Types.ObjectId | null;
}

export const UserSchema = SchemaFactory.createForClass(User);

// One email address can belong to only one organization.
UserSchema.index(
  { email: 1 },
  {
    unique: true,
    name: 'unique_email_global',
  },
);

// Efficient organization-scoped user lookups.
UserSchema.index({
  organizationId: 1,
  email: 1,
});

UserSchema.index({
  organizationId: 1,
  status: 1,
  createdAt: -1,
});

UserSchema.index({
  organizationId: 1,
  managerId: 1,
  status: 1,
});

UserSchema.index({
  organizationId: 1,
  departmentId: 1,
  status: 1,
});


import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { AppModule } from '../app.module';

import {
  User,
  UserDocument,
} from '../users/schemas/user.schema';

import {
  Organization,
  OrganizationDocument,
} from '../organizations/schemas/organization.schema';

import { UserRole } from '../common/enums/user-role.enum';
import { UserStatus } from '../common/enums/user-status.enum';
import { OrganizationStatus } from '../common/enums/organization-status.enum';

async function seedSuperAdmin() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const userModel = app.get<Model<UserDocument>>(
      getModelToken(User.name),
    );

    const organizationModel = app.get<Model<OrganizationDocument>>(
      getModelToken(Organization.name),
    );

    // Read credentials from environment variables.
    const firstName = process.env.SUPER_ADMIN_FIRST_NAME;
    const lastName = process.env.SUPER_ADMIN_LAST_NAME;
    const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.SUPER_ADMIN_PASSWORD;

    const organizationName =
      process.env.PLATFORM_ORGANIZATION_NAME || 'TeamFlow Platform';

    const organizationDomain =
      process.env.PLATFORM_ORGANIZATION_DOMAIN || 'platform.teamflow.local';

    if (!firstName || !lastName || !email || !password) {
      throw new Error(
        'Missing Super Admin environment variables.',
      );
    }

    if (password.length < 12) {
      throw new Error(
        'Super Admin password must contain at least 12 characters.',
      );
    }

    // Prevent duplicate accounts.
    const existingUser = await userModel.findOne({ email });

    if (existingUser) {
      if (existingUser.role === UserRole.SUPER_ADMIN) {
        throw new Error(
          'A Super Admin account with this email already exists.',
        );
      }

      throw new Error(
        'This email already belongs to another user.',
      );
    }

    // Create or retrieve the platform organization.
    const organization = await organizationModel.findOneAndUpdate(
      { domain: organizationDomain.toLowerCase().trim() },
      {
        $setOnInsert: {
          name: organizationName.trim(),
          domain: organizationDomain.toLowerCase().trim(),
          status: OrganizationStatus.ACTIVE,
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      },
    );

    // Hash password.
    const passwordHash = await bcrypt.hash(password, 12);

    // Create Super Admin.
    await userModel.create({
      organizationId: organization._id,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email,
      passwordHash,
      role: UserRole.SUPER_ADMIN,
      status: UserStatus.ACTIVE,
      departmentId: null,
      managerId: null,
    });

    console.log('Super Admin account created successfully.');
    console.log(`Email: ${email}`);
    console.log(`Platform organization: ${organization.name}`);
  } finally {
    await app.close();
  }
}

seedSuperAdmin().catch((error) => {
  console.error('Super Admin seeding failed:', error.message);
  process.exitCode = 1;
});

import { Module } from '@nestjs/common';

import { MongooseModule } from '@nestjs/mongoose';

import {
  Organization,
  OrganizationSchema,
} from './schemas/organization.schema';

import { OrganizationsController } from './organizations.controller';

import { OrganizationsService } from './organizations.service';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Organization.name,
        schema: OrganizationSchema,
      },
    ]),
  ],

  controllers: [OrganizationsController],

  providers: [OrganizationsService, RolesGuard],

  exports: [OrganizationsService],
})
export class OrganizationsModule {}
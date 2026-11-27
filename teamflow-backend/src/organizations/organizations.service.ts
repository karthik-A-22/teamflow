import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';

import { Model } from 'mongoose';

import {
  Organization,
  OrganizationDocument,
} from './schemas/organization.schema';

import { CreateOrganizationDto } from './dto/create-organization.dto';

import { UpdateOrganizationDto } from './dto/update-organization.dto';

import { BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: number }).code === 11000
  );
}

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectModel(Organization.name)
    private readonly organizationModel: Model<OrganizationDocument>,
  ) {}

  async create(dto: CreateOrganizationDto) {
    try {
      const organization = new this.organizationModel({
        name: dto.name,
        domain: dto.domain.toLowerCase(),
      });

      return await organization.save();
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('Organization domain already exists');
      }

      throw error;
    }
  }

  async findAll() {
    return this.organizationModel.find().sort({ createdAt: -1 }).lean();
  }

  async findOne(id: string) {
    const organization = await this.organizationModel.findById(id).lean();

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return organization;
  }

  async update(id: string, dto: UpdateOrganizationDto) {
    const updateData = { ...dto };

    if (updateData.domain) {
      updateData.domain = updateData.domain.toLowerCase();
    }

    try {
      const organization = await this.organizationModel
        .findByIdAndUpdate(
          id,
          { $set: updateData },
          {
            new: true,
            runValidators: true,
          },
        )
        .lean();

      if (!organization) {
        throw new NotFoundException('Organization not found');
      }

      return organization;
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('Organization domain already exists');
      }

      throw error;
    }
  }

  async findMyOrganization(organizationId: string) {
    if (!Types.ObjectId.isValid(organizationId)) {
      throw new BadRequestException('Invalid organization ID');
    }

    const organization = await this.organizationModel
      .findById(organizationId)
      .lean();

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return organization;
  }

  async updateMyOrganization(
    organizationId: string,
    dto: UpdateOrganizationDto,
  ) {
    if (!Types.ObjectId.isValid(organizationId)) {
      throw new BadRequestException('Invalid organization ID');
    }

    const organization = await this.organizationModel
      .findByIdAndUpdate(
        organizationId,
        { $set: dto },
        {
          new: true,
          runValidators: true,
        },
      )
      .lean();

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return organization;
  }
}

import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Holiday, HolidayDocument } from './schemas/holiday.schema';
import { CreateHolidayDto } from './dto/create-holiday.dto';
import { UpdateHolidayDto } from './dto/update-holiday.dto';
import { HolidayQueryDto } from './dto/holiday-query.dto';

import {
  endOfUtcDay,
  parseDateOnly,
} from '../common/utils/date.util';

@Injectable()
export class HolidaysService {
  constructor(
    @InjectModel(Holiday.name)
    private readonly holidayModel: Model<HolidayDocument>,
  ) {}

  // ----------------------------------------
  // HELPERS
  // ----------------------------------------

  // Convert string IDs to ObjectId once, so every query
  // compares ObjectId to ObjectId.
  private toObjectId(id: string, label: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(`Invalid ${label}`);
    }

    return new Types.ObjectId(id);
  }

  // ----------------------------------------
  // HR: CREATE HOLIDAY
  // ----------------------------------------

  async create(
    organizationId: string,
    dto: CreateHolidayDto,
  ): Promise<HolidayDocument> {
    const orgId = this.toObjectId(organizationId, 'organization');
    const date = parseDateOnly(dto.date);

    try {
      return await this.holidayModel.create({
        organizationId: orgId,
        name: dto.name,
        date,
        type: dto.type,
        description: dto.description,
        location: dto.location,
        isActive: true,
      });
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new ConflictException(
          'A holiday already exists for this date',
        );
      }
      throw error;
    }
  }

  // ----------------------------------------
  // LIST HOLIDAYS
  // ----------------------------------------

  async findAll(
    organizationId: string,
    query: HolidayQueryDto,
  ): Promise<HolidayDocument[]> {
    const orgId = this.toObjectId(organizationId, 'organization');

    const from = parseDateOnly(query.from);
    const to = parseDateOnly(query.to);

    if (from > to) {
      throw new BadRequestException(
        'From date cannot be after to date',
      );
    }

    const filter: Record<string, any> = {
      organizationId: orgId,
      date: {
        $gte: from,
        $lte: endOfUtcDay(to),
      },
    };

    if (query.isActive !== undefined) {
      filter.isActive = query.isActive === 'true';
    }

    return this.holidayModel
      .find(filter)
      .sort({ date: 1 })
      .exec();
  }

  // ----------------------------------------
  // GET ONE HOLIDAY
  // ----------------------------------------

  async findOne(
    organizationId: string,
    holidayId: string,
  ): Promise<HolidayDocument> {
    const orgId = this.toObjectId(organizationId, 'organization');
    const id = this.toObjectId(holidayId, 'holiday ID');

    const holiday = await this.holidayModel.findOne({
      _id: id,
      organizationId: orgId,
    });

    if (!holiday) {
      throw new NotFoundException('Holiday not found');
    }

    return holiday;
  }

  // ----------------------------------------
  // HR: UPDATE HOLIDAY
  // ----------------------------------------

  async update(
    organizationId: string,
    holidayId: string,
    dto: UpdateHolidayDto,
  ): Promise<HolidayDocument> {
    const orgId = this.toObjectId(organizationId, 'organization');
    const id = this.toObjectId(holidayId, 'holiday ID');

    const update: Record<string, any> = { ...dto };

    if (dto.date) {
      update.date = parseDateOnly(dto.date);
    }

    try {
      const holiday = await this.holidayModel.findOneAndUpdate(
        {
          _id: id,
          organizationId: orgId,
        },
        { $set: update },
        {
          new: true,
          runValidators: true,
        },
      );

      if (!holiday) {
        throw new NotFoundException('Holiday not found');
      }

      return holiday;
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new ConflictException(
          'A holiday already exists for this date',
        );
      }
      throw error;
    }
  }

  // ----------------------------------------
  // HR: ACTIVATE / DEACTIVATE
  // ----------------------------------------

  async updateStatus(
    organizationId: string,
    holidayId: string,
    isActive: boolean,
  ): Promise<HolidayDocument> {
    const orgId = this.toObjectId(organizationId, 'organization');
    const id = this.toObjectId(holidayId, 'holiday ID');

    const holiday = await this.holidayModel.findOneAndUpdate(
      {
        _id: id,
        organizationId: orgId,
      },
      {
        $set: { isActive },
      },
      {
        new: true,
      },
    );

    if (!holiday) {
      throw new NotFoundException('Holiday not found');
    }

    return holiday;
  }

  // ----------------------------------------
  // USED BY LEAVE REQUESTS: ACTIVE HOLIDAY DATES
  // ----------------------------------------

  async getActiveDates(
    organizationId: string,
    from: Date,
    to: Date,
  ): Promise<Date[]> {
    const orgId = this.toObjectId(organizationId, 'organization');

    const holidays = await this.holidayModel
      .find({
        organizationId: orgId,
        isActive: true,
        date: {
          $gte: from,
          $lte: endOfUtcDay(to),
        },
      })
      .select('date')
      .lean()
      .exec();

    return holidays.map((holiday) => holiday.date);
  }
}
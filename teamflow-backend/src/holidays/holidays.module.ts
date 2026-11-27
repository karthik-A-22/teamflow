import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { HolidaysController } from './holidays.controller';
import { HolidaysService } from './holidays.service';

import {
  Holiday,
  HolidaySchema,
} from './schemas/holiday.schema';

import { RolesGuard } from '../auth/guards/roles.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Holiday.name,
        schema: HolidaySchema,
      },
    ]),
  ],
  controllers: [HolidaysController],
  providers: [HolidaysService, RolesGuard],
  exports: [HolidaysService],
})
export class HolidaysModule {}
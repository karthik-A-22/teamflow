import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { HolidaysService } from './holidays.service';

import { CreateHolidayDto } from './dto/create-holiday.dto';
import { UpdateHolidayDto } from './dto/update-holiday.dto';
import { HolidayQueryDto } from './dto/holiday-query.dto';

import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { ApiOperation, ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UpdateHolidayStatusDto } from './dto/update-holiday-status.dto';
@ApiTags('Holidays')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('holidays')
export class HolidaysController {
  constructor(
    private readonly holidaysService: HolidaysService,
  ) {}

  // HR creates a holiday
  @Post()
  @Roles(UserRole.HR_ADMIN)
  create(
    @CurrentUser() user: any,
    @Body() dto: CreateHolidayDto,
  ) {
    return this.holidaysService.create(
      user.organizationId,
      dto,
    );
  }

  // Employees and managers view organization holidays
  @Get()
  @Roles(
    UserRole.EMPLOYEE,
    UserRole.MANAGER,
    UserRole.HR_ADMIN,
  )
  findAll(
    @CurrentUser() user: any,
    @Query() query: HolidayQueryDto,
  ) {
    return this.holidaysService.findAll(
      user.organizationId,
      query,
    );
  }

  @Get(':holidayId')
  @Roles(
    UserRole.EMPLOYEE,
    UserRole.MANAGER,
    UserRole.HR_ADMIN,
  )
  findOne(
    @CurrentUser() user: any,
    @Param('holidayId') holidayId: string,
  ) {
    return this.holidaysService.findOne(
      user.organizationId,
      holidayId,
    );
  }

  // HR updates holiday details
  @Patch(':holidayId')
  @Roles(UserRole.HR_ADMIN)
  update(
    @CurrentUser() user: any,
    @Param('holidayId') holidayId: string,
    @Body() dto: UpdateHolidayDto,
  ) {
    return this.holidaysService.update(
      user.organizationId,
      holidayId,
      dto,
    );
  }

  @Patch(':holidayId/status')
  @Roles(UserRole.HR_ADMIN)
  updateStatus(
    @CurrentUser() user: any,
    @Param('holidayId') holidayId: string,
    @Body() dto: UpdateHolidayStatusDto,
  ) {
    return this.holidaysService.updateStatus(
      user.organizationId,
      holidayId,
      dto.isActive,
    );
  }
}
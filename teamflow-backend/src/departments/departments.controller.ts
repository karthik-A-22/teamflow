import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  Delete,
} from '@nestjs/common';

import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { DepartmentsService } from './departments.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

import { UserRole } from '../common/enums/user-role.enum';

import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { DepartmentQueryDto } from './dto/department-query.dto';

import { IsBoolean } from 'class-validator';

class UpdateDepartmentStatusDto {
  @IsBoolean()
  isActive: boolean;
}

@ApiTags('Departments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('departments')
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  @Post()
  @Roles(UserRole.HR_ADMIN)
  @ApiOperation({ summary: 'Create department' })
  create(
    @CurrentUser('organizationId') organizationId: string,
    @Body() dto: CreateDepartmentDto,
  ) {
    return this.departmentsService.create(organizationId, dto);
  }

  @Get()
  @Roles(UserRole.HR_ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get organization departments' })
  findAll(
    @CurrentUser('organizationId') organizationId: string,
    @Query() query: DepartmentQueryDto,
  ) {
    return this.departmentsService.findAll(organizationId, query);
  }

  @Get(':departmentId')
  @Roles(UserRole.HR_ADMIN, UserRole.MANAGER)
  findOne(
    @CurrentUser('organizationId') organizationId: string,
    @Param('departmentId') departmentId: string,
  ) {
    return this.departmentsService.findOne(organizationId, departmentId);
  }

  @Patch(':departmentId')
  @Roles(UserRole.HR_ADMIN)
  update(
    @CurrentUser('organizationId') organizationId: string,
    @Param('departmentId') departmentId: string,
    @Body() dto: UpdateDepartmentDto,
  ) {
    return this.departmentsService.update(organizationId, departmentId, dto);
  }

  @Patch(':departmentId/status')
  @Roles(UserRole.HR_ADMIN)
  updateStatus(
    @CurrentUser('organizationId') organizationId: string,
    @Param('departmentId') departmentId: string,
    @Body() dto: UpdateDepartmentStatusDto,
  ) {
    return this.departmentsService.updateStatus(
      organizationId,
      departmentId,
      dto.isActive,
    );
  }

  @Delete(':departmentId')
  @Roles(UserRole.HR_ADMIN)
  @ApiOperation({ summary: 'Delete department' })
  remove(
    @CurrentUser('organizationId') organizationId: string,
    @Param('departmentId') departmentId: string,
  ) {
    return this.departmentsService.remove(organizationId, departmentId);
  }
}
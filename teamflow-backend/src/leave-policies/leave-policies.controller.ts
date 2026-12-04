import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { LeavePoliciesService } from './leave-policies.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

import { UserRole } from '../common/enums/user-role.enum';

import { CreateLeavePolicyDto } from './dto/create-leave-policy.dto';
import { UpdateLeavePolicyDto } from './dto/update-leave-policy.dto';
import { UpdateLeavePolicyStatusDto } from './dto/update-leave-policy-status.dto';
import { LeavePolicyQueryDto } from './dto/leave-policy-query.dto';

@ApiTags('Leave Policies')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('leave-policies')
export class LeavePoliciesController {
  constructor(
    private readonly leavePoliciesService: LeavePoliciesService,
  ) {}

  @Post()
  @Roles(UserRole.HR_ADMIN)
  @ApiOperation({ summary: 'Create leave policy' })
  create(
    @CurrentUser('organizationId') organizationId: string,
    @Body() dto: CreateLeavePolicyDto,
  ) {
    return this.leavePoliciesService.create(organizationId, dto);
  }

  @Get()
  @Roles(UserRole.HR_ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE)
  @ApiOperation({ summary: 'Get organization leave policies' })
  findAll(
    @CurrentUser('organizationId') organizationId: string,
    @CurrentUser('role') role: UserRole,
    @Query() query: LeavePolicyQueryDto,
  ) {
    return this.leavePoliciesService.findAll(
      organizationId,
      role === UserRole.HR_ADMIN,
      query,
    );
  }

  @Get(':policyId')
  @Roles(UserRole.HR_ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE)
  findOne(
    @CurrentUser('organizationId') organizationId: string,
    @Param('policyId') policyId: string,
  ) {
    return this.leavePoliciesService.findOne(
      organizationId,
      policyId,
    );
  }

  @Patch(':policyId')
  @Roles(UserRole.HR_ADMIN)
  update(
    @CurrentUser('organizationId') organizationId: string,
    @Param('policyId') policyId: string,
    @Body() dto: UpdateLeavePolicyDto,
  ) {
    return this.leavePoliciesService.update(
      organizationId,
      policyId,
      dto,
    );
  }

  @Patch(':policyId/status')
  @Roles(UserRole.HR_ADMIN)
  updateStatus(
    @CurrentUser('organizationId') organizationId: string,
    @Param('policyId') policyId: string,
    @Body() dto: UpdateLeavePolicyStatusDto,
  ) {
    return this.leavePoliciesService.updateStatus(
      organizationId,
      policyId,
      dto.isActive,
    );
  }
}
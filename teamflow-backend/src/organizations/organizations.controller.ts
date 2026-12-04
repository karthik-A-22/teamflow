import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Param,
  UseGuards,
  ParseEnumPipe,
} from '@nestjs/common';

import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

import { OrganizationResult, OrganizationsService } from './organizations.service';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { CreateOrganizationDto } from './dto/create-organization.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

import { UserRole } from '../common/enums/user-role.enum';
import { OrganizationStatus } from '../common/enums/organization-status.enum';
import { InviteHrAdminDto } from './dto/invite-hr-admin.dto';

@ApiTags('Organizations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.HR_ADMIN)
@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  // ==========================================
  // HR ADMIN - OWN ORGANIZATION
  // ==========================================

  @Get('me')
  @ApiOperation({ summary: 'Get my organization' })
  findMyOrganization(@CurrentUser('organizationId') organizationId: string) {
    return this.organizationsService.findMyOrganization(organizationId);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update my organization' })
  updateMyOrganization(
    @CurrentUser('organizationId') organizationId: string,
    @Body() dto: UpdateOrganizationDto,
  ) {
    return this.organizationsService.updateMyOrganization(organizationId, dto);
  }

  // ==========================================
  // SUPER ADMIN - PLATFORM ORGANIZATION MANAGEMENT
  // ==========================================

  @Post()
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Create an organization' })
  create(@Body() dto: CreateOrganizationDto) {
    return this.organizationsService.create(dto);
  }

  @Get()
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get all organizations' })
  findAll(): Promise<OrganizationResult[]> {
    return this.organizationsService.findAll();
  }

  @Get('platform/stats')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Get platform-wide organization and user statistics',
  })
  getPlatformStats() {
    return this.organizationsService.getPlatformStats();
  }

  @Get(':id')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get organization by ID' })
  findOne(@Param('id') id: string) {
    return this.organizationsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update an organization' })
  update(@Param('id') id: string, @Body() dto: UpdateOrganizationDto) {
    return this.organizationsService.update(id, dto);
  }

  @Patch(':id/status')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Change organization status' })
  updateStatus(
    @Param('id') id: string,
    @Body('status', new ParseEnumPipe(OrganizationStatus))
    status: OrganizationStatus,
  ) {
    return this.organizationsService.updateStatus(id, status);
  }

  @Post(':id/invite-hr-admin')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Invite the initial HR Admin for an organization',
  })
  inviteHrAdmin(@Param('id') id: string, @Body() dto: InviteHrAdminDto) {
    return this.organizationsService.inviteHrAdmin(id, dto);
  }

  @Post(':id/resend-hr-admin-invitation')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Resend pending HR Admin invitation',
  })
  resendHrAdminInvitation(@Param('id') id: string) {
    return this.organizationsService.resendHrAdminInvitation(id);
  }
}

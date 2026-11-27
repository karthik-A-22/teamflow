import { Controller, Get, Param, UseGuards, Patch, Body, Post, Query } from '@nestjs/common';

import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../auth/guards/roles.guard';

import { Roles } from '../auth/decorators/roles.decorator';

import { CurrentUser } from '../auth/decorators/current-user.decorator';

import { UserRole } from '../common/enums/user-role.enum';

import { UsersService } from './users.service';

import { CreateUserDto } from './dto/create-user.dto';

import { UpdateUserStatusDto } from './dto/update-user-status.dto';

import { UserQueryDto } from './dto/user-query.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { AssignDepartmentDto } from './dto/assign-department.dto';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({
    summary: 'Get current authenticated user',
  })
  getMyProfile(@CurrentUser() user: any) {
    return user;
  }

  @Get()
  @Roles(UserRole.HR_ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get employees with pagination and filters' })
  findAll(
    @CurrentUser('organizationId') organizationId: string,
    @CurrentUser('userId') requesterId: string,
    @CurrentUser('role') requesterRole: UserRole,
    @Query() query: UserQueryDto,
  ) {
    return this.usersService.findByOrganization(
      organizationId,
      requesterId,
      requesterRole,
      query,
    );
  }

  @Get(':userId')
  @Roles(UserRole.HR_ADMIN, UserRole.MANAGER)
  @ApiOperation({
    summary: 'Get employee by ID within permitted scope',
  })
  findOne(@CurrentUser() user: any, @Param('userId') userId: string) {
    return this.usersService.findOne(
      user.organizationId,
      userId,
      user.userId,
      user.role,
    );
  }

  @Patch(':userId/status')
  @Roles(UserRole.HR_ADMIN)
  @ApiOperation({
    summary: 'Activate or deactivate an employee',
  })
  updateStatus(
    @CurrentUser() user: any,
    @Param('userId') userId: string,
    @Body() dto: UpdateUserStatusDto,
  ) {
    return this.usersService.updateStatus(
      user.organizationId,
      userId,
      user.userId,
      dto.status,
    );
  }

  @Post()
  @Roles(UserRole.HR_ADMIN)
  @ApiOperation({
    summary: 'Create employee within authenticated organization',
  })
  createEmployee(
    @CurrentUser('organizationId') organizationId: string,
    @Body() dto: CreateUserDto,
  ) {
    return this.usersService.createEmployee(organizationId, dto);
  }

  @Patch(':userId')
  @Roles(UserRole.HR_ADMIN)
  @ApiOperation({ summary: 'Update employee details' })
  updateEmployee(
    @CurrentUser('organizationId') organizationId: string,
    @Param('userId') userId: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.usersService.updateEmployee(organizationId, userId, dto);
  }

  @Patch(':userId/role')
  @Roles(UserRole.HR_ADMIN)
  @ApiOperation({ summary: 'Promote or change employee role' })
  updateUserRole(
    @CurrentUser('organizationId') organizationId: string,
    @CurrentUser('userId') requesterId: string,
    @Param('userId') userId: string,
    @Body() dto: UpdateUserRoleDto,
  ) {
    return this.usersService.updateUserRole(
      organizationId,
      userId,
      requesterId,
      dto.role,
    );
  }

  @Patch(':userId/department')
  @Roles(UserRole.HR_ADMIN)
  assignDepartment(
    @CurrentUser('organizationId') organizationId: string,
    @Param('userId') userId: string,
    @Body() dto: AssignDepartmentDto,
  ) {
    return this.usersService.assignDepartment(
      organizationId,
      userId,
      dto.departmentId,
    );
  }
}

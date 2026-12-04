import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards
} from '@nestjs/common';

import { LeaveRequestsService } from './leave-requests.service';

import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';

import { ReviewLeaveRequestDto } from './dto/review-leave-request.dto';

import { CurrentUser } from '../auth/decorators/current-user.decorator';

import { Roles } from '../auth/decorators/roles.decorator';

import { UserRole } from '../common/enums/user-role.enum';

import { LeaveRequestDocument } from './schemas/leave-request.schema';

import { LeaveCalendarQueryDto } from './dto/leave-calendar-query.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Leave Requests')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('leave-requests')
export class LeaveRequestsController {
  constructor(
    private readonly leaveRequestsService: LeaveRequestsService,
  ) {}

  // EMPLOYEE: Apply for leave
  @Post()
  @Roles(UserRole.EMPLOYEE, UserRole.MANAGER)
  async create(
    @CurrentUser() user: any,
    @Body() dto: CreateLeaveRequestDto,
  ): Promise<LeaveRequestDocument> {
    return this.leaveRequestsService.createLeaveRequest(
      user.organizationId,
      user.userId,
      dto,
    );
  }

  // EMPLOYEE: View own requests
  @Get('me')
  @Roles(
    UserRole.EMPLOYEE,
    UserRole.MANAGER,
    UserRole.HR_ADMIN,
  )
  async getMyRequests(
    @CurrentUser() user: any,
  ): Promise<LeaveRequestDocument[]> {
    return this.leaveRequestsService.getMyLeaveRequests(
      user.organizationId,
      user.userId,
    );
  }

  // MANAGER / HR ADMIN: View approval inbox
  @Get('approvals')
  @Roles(UserRole.MANAGER, UserRole.HR_ADMIN)
  async getPendingApprovals(
    @CurrentUser() user: any,
  ): Promise<LeaveRequestDocument[]> {
    return this.leaveRequestsService.getPendingApprovals(
      user.organizationId,
      user.userId,
      user.role,
    );
  }

  // MANAGER / HR ADMIN: Approve
  @Patch(':requestId/approve')
  @Roles(UserRole.MANAGER, UserRole.HR_ADMIN)
  async approve(
    @CurrentUser() user: any,
    @Param('requestId') requestId: string,
    @Body() dto: ReviewLeaveRequestDto,
  ): Promise<LeaveRequestDocument> {
    return this.leaveRequestsService.approveLeaveRequest(
      user.organizationId,
      user.userId,
      user.role,
      requestId,
      dto,
    );
  }

  // MANAGER / HR ADMIN: Reject
  @Patch(':requestId/reject')
  @Roles(UserRole.MANAGER, UserRole.HR_ADMIN)
  async reject(
    @CurrentUser() user: any,
    @Param('requestId') requestId: string,
    @Body() dto: ReviewLeaveRequestDto,
  ): Promise<LeaveRequestDocument> {
    return this.leaveRequestsService.rejectLeaveRequest(
      user.organizationId,
      user.userId,
      user.role,
      requestId,
      dto,
    );
  }

  // EMPLOYEE: Cancel pending request
  @Patch(':requestId/cancel')
  @Roles(UserRole.EMPLOYEE, UserRole.MANAGER)
  async cancel(
    @CurrentUser() user: any,
    @Param('requestId') requestId: string,
  ): Promise<LeaveRequestDocument> {
    return this.leaveRequestsService.cancelLeaveRequest(
      user.organizationId,
      user.userId,
      requestId,
    );
  }

  @Get('calendar')
@Roles(
  UserRole.EMPLOYEE,
  UserRole.MANAGER,
  UserRole.HR_ADMIN,
)
getCalendar(
  @CurrentUser() user: any,
  @Query() query: LeaveCalendarQueryDto,
) {
  return this.leaveRequestsService.getLeaveCalendar(
    user.organizationId,
    user.userId,
    user.role,
    query,
  );
}
}
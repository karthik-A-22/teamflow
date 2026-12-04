import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { LeaveBalancesService } from './leave-balances.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

import { UserRole } from '../common/enums/user-role.enum';
import { LeaveBalanceQueryDto } from './dto/leave-balance-query.dto';
import { AdjustLeaveBalanceDto } from './dto/adjust-leave-balance.dto';

@ApiTags('Leave Balances')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('leave-balances')
export class LeaveBalancesController {
  constructor(private readonly leaveBalancesService: LeaveBalancesService) {}

  @Get('me')
  @Roles(UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR_ADMIN)
  @ApiOperation({ summary: 'Get my leave balances' })
  getMyBalances(
    @CurrentUser('organizationId') organizationId: string,
    @CurrentUser('userId') employeeId: string,
    @Query() query: LeaveBalanceQueryDto,
  ): Promise<unknown> {
    return this.leaveBalancesService.getEmployeeBalances(
      organizationId,
      employeeId,
      query.leaveYear,
    );
  }

  @Get('employee/:employeeId')
  @Roles(UserRole.HR_ADMIN)
  @ApiOperation({ summary: 'Get employee leave balances' })
  getEmployeeBalances(
    @CurrentUser('organizationId') organizationId: string,
    @Param('employeeId') employeeId: string,
    @Query() query: LeaveBalanceQueryDto,
  ): Promise<unknown> {
    return this.leaveBalancesService.getEmployeeBalances(
      organizationId,
      employeeId,
      query.leaveYear,
    );
  }

  @Post('adjust')
  @Roles(UserRole.HR_ADMIN)
  @ApiOperation({ summary: 'Adjust employee leave balance' })
  adjustBalance(
    @CurrentUser('organizationId') organizationId: string,
    @CurrentUser('userId') adjustedBy: string,
    @Body() dto: AdjustLeaveBalanceDto,
  ) {
    return this.leaveBalancesService.adjustBalance(
      organizationId,
      adjustedBy,
      dto,
    );
  }

  @Get('employee/:employeeId/adjustments')
  @Roles(UserRole.HR_ADMIN)
  @ApiOperation({ summary: 'Get employee leave balance adjustment history' })
  getAdjustmentHistory(
    @CurrentUser('organizationId') organizationId: string,
    @Param('employeeId') employeeId: string,
  ) {
    return this.leaveBalancesService.getAdjustmentHistory(
      organizationId,
      employeeId,
    );
  }
}

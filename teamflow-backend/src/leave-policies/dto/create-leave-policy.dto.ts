import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  Max,
  Min,
} from 'class-validator';

import { LeaveType } from '../../common/enums/leave-type.enum';

export class CreateLeavePolicyDto {
  @IsEnum(LeaveType)
  leaveType: LeaveType;

  @IsInt()
  @Min(0)
  @Max(365)
  annualAllowance: number;

  @IsOptional()
  @IsBoolean()
  isPaid?: boolean;

  @IsOptional()
  @IsBoolean()
  carryForward?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(365)
  maxCarryForwardDays?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(365)
  maxConsecutiveDays?: number;

  @IsOptional()
  @IsBoolean()
  requiresAttachment?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(365)
  minNoticeDays?: number;
}
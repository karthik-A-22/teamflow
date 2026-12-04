import { IsBooleanString, IsEnum, IsOptional } from 'class-validator';
import { LeaveType } from '../../common/enums/leave-type.enum';

export class LeavePolicyQueryDto {
  @IsOptional()
  @IsBooleanString()
  isActive?: string;

  @IsOptional()
  @IsEnum(LeaveType)
  leaveType?: LeaveType;
}

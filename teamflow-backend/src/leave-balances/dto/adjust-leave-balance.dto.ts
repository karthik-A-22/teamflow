import {
  IsInt,
  IsMongoId,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class AdjustLeaveBalanceDto {
  @IsMongoId()
  employeeId: string;

  @IsMongoId()
  balanceId: string;

  @IsInt()
  @Min(-365)
  @Max(365)
  adjustment: number;

  @IsString()
  @MinLength(5)
  @MaxLength(250)
  reason: string;
}
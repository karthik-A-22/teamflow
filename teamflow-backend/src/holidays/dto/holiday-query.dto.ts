import {
  IsDateString,
  IsOptional,
  IsBooleanString,
} from 'class-validator';

export class HolidayQueryDto {
  @IsDateString()
  from: string;

  @IsDateString()
  to: string;

  @IsOptional()
  @IsBooleanString()
  isActive?: string;
}
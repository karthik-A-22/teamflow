
import { IsBoolean } from 'class-validator';

export class UpdateHolidayStatusDto {
  @IsBoolean()
  isActive: boolean;
}

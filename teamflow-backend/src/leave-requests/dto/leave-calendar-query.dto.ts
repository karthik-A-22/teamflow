import { IsDateString } from 'class-validator';

export class LeaveCalendarQueryDto {
  @IsDateString()
  from: string;

  @IsDateString()
  to: string;
}
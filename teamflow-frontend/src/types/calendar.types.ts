
import type { LeaveType } from './leaves.types';

export type CalendarLeaveStatus = 'PENDING' | 'APPROVED';

export type HolidayType = 'PUBLIC' | 'OPTIONAL';

export interface CalendarLeaveEvent {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  totalDays: number;
  status: CalendarLeaveStatus;
}

export interface CalendarHoliday {
  _id: string;
  name: string;
  date: string;
  type: HolidayType;
  description?: string;
  location?: string;
  isActive: boolean;
}

export interface CalendarQuery {
  from: string;
  to: string;
}

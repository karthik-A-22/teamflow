import { LeaveType } from '../../common/enums/leave-type.enum';
import { LeaveRequestStatus } from '../schemas/leave-request.schema';

export interface LeaveCalendarEvent {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  totalDays: number;
  status: LeaveRequestStatus;
}
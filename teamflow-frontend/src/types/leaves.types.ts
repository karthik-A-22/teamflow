export type LeaveType = 'CASUAL' | 'SICK' | 'EARNED' | 'UNPAID';


export type LeaveStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED';

export interface LeaveRequest {
  _id: string;
  organizationId: string;
  employeeId: string;
  managerId: string;
  leaveType: LeaveType;
  startDate: string; // ISO, UTC midnight
  endDate: string;
  totalDays: number;
  reason: string;
  status: LeaveStatus;
  isPaid: boolean;
  actionBy?: string;
  actionAt?: string;
  actionComment?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeavePolicy {
  _id: string;
  leaveType: LeaveType;
  annualAllowance: number;
  isPaid: boolean;
  carryForward: boolean;
  maxCarryForwardDays: number;
  maxConsecutiveDays: number;
  requiresAttachment: boolean;
  minNoticeDays: number;
  isActive: boolean;
}

export interface LeaveBalance {
  _id: string;
  leaveType: LeaveType;
  leaveYear: number;
  allocated: number;
  carryForward: number;
  used: number;
  pending: number;
  adjusted: number;
  total: number;
  available: number;
  // Populated by the backend; fall back to string if it isn't.
  policyId: LeavePolicy | string;
}

export interface Holiday {
  _id: string;
  name: string;
  date: string; // ISO, UTC midnight
  type: 'PUBLIC' | 'OPTIONAL';
  isActive: boolean;
}

export interface CreateLeavePayload {
  leaveType: LeaveType;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  reason: string;
}

export interface LeaveRequestEmployee {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  departmentId?: string | { _id: string; name: string };
}
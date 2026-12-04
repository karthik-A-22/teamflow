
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
  startDate: string;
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
  policyId: LeavePolicy | string;
}

export interface Holiday {
  _id: string;
  name: string;
  date: string;
  type: 'PUBLIC' | 'OPTIONAL';
  isActive: boolean;
}

export interface CreateLeavePayload {
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface LeaveRequestEmployee {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  departmentId?: string | { _id: string; name: string };
}

export interface CreateLeavePolicyPayload {
  leaveType: LeaveType;
  annualAllowance: number;
  isPaid: boolean;
  carryForward: boolean;
  maxCarryForwardDays: number;
  maxConsecutiveDays: number;
  requiresAttachment: boolean;
  minNoticeDays: number;
}

export type UpdateLeavePolicyPayload =
  Partial<CreateLeavePolicyPayload>;

export interface LeavePolicyQueryParams {
  isActive?: boolean;
  leaveType?: LeaveType;
}

export interface AdjustLeaveBalancePayload {
  employeeId: string;
  balanceId: string;
  adjustment: number;
  reason: string;
}

export interface AdjustmentUser {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
}


export interface LeaveBalanceAdjustment {
  _id: string;
  organizationId: string;
  employeeId: string;
  balanceId: string;
  adjustedBy:
    | string
    | {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
      };
  adjustment: number;
  reason: string;
  createdAt: string;
  updatedAt: string;
}


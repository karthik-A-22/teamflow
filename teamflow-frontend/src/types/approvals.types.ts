
import type { LeaveType, LeaveStatus } from './leaves.types';

export interface ApprovalEmployee {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface ApprovalRequest {
  _id: string;
  organizationId: string;
  employeeId: ApprovalEmployee | string;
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

export interface ReviewLeaveRequestPayload {
  comment?: string;
}

export type ApprovalFilter =
  | 'ALL'
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED';

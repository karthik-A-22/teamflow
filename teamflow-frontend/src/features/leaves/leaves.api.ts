
import { api } from '../../lib/axios';

import type {
  CreateLeavePayload,
  Holiday,
  LeaveBalance,
  LeaveRequest,
  CreateLeavePolicyPayload,
  UpdateLeavePolicyPayload,
  LeavePolicy,
  LeavePolicyQueryParams,
  AdjustLeaveBalancePayload,
  LeaveBalanceAdjustment,
} from '../../types/leaves.types';

export const leavesApi = {
  async getMyRequests(): Promise<LeaveRequest[]> {
    const response = await api.get<LeaveRequest[]>('/leave-requests/me');
    return response.data;
  },

  async cancelRequest(requestId: string): Promise<LeaveRequest> {
    const response = await api.patch<LeaveRequest>(
      `/leave-requests/${requestId}/cancel`,
    );
    return response.data;
  },

  async createRequest(payload: CreateLeavePayload): Promise<LeaveRequest> {
    const response = await api.post<LeaveRequest>('/leave-requests', payload);
    return response.data;
  },

  async getMyBalances(leaveYear: number): Promise<LeaveBalance[]> {
    const response = await api.get<LeaveBalance[]>('/leave-balances/me', {
      params: { leaveYear },
    });
    return response.data;
  },

  async getEmployeeBalances(
    employeeId: string,
    leaveYear: number,
  ): Promise<LeaveBalance[]> {
    const response = await api.get<LeaveBalance[]>(
      `/leave-balances/employee/${employeeId}`,
      { params: { leaveYear } },
    );
    return response.data;
  },

  async adjustBalance(
    payload: AdjustLeaveBalancePayload,
  ): Promise<{ message: string; balance: LeaveBalance }> {
    const response = await api.post<{
      message: string;
      balance: LeaveBalance;
    }>('/leave-balances/adjust', payload);

    return response.data;
  },

  async getAdjustmentHistory(
    employeeId: string,
  ): Promise<LeaveBalanceAdjustment[]> {
    const response = await api.get<LeaveBalanceAdjustment[]>(
      `/leave-balances/employee/${employeeId}/adjustments`,
    );
    return response.data;
  },

  async getHolidays(from: string, to: string): Promise<Holiday[]> {
    const response = await api.get<Holiday[]>('/holidays', {
      params: { from, to, isActive: 'true' },
    });
    return response.data;
  },

  async getPolicies(params?: LeavePolicyQueryParams): Promise<LeavePolicy[]> {
    const queryParams: Record<string, string> = {};
    if (params?.isActive !== undefined) {
      queryParams.isActive = String(params.isActive);
    }
    if (params?.leaveType) {
      queryParams.leaveType = params.leaveType;
    }

    const response = await api.get<LeavePolicy[]>('/leave-policies', {
      params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
    });
    return response.data;
  },

  async createPolicy(
    payload: CreateLeavePolicyPayload,
  ): Promise<{ message: string; policy: LeavePolicy }> {
    const response = await api.post('/leave-policies', payload);
    return response.data;
  },

  async updatePolicy(
    policyId: string,
    payload: UpdateLeavePolicyPayload,
  ): Promise<{ message: string; policy: LeavePolicy }> {
    const response = await api.patch(`/leave-policies/${policyId}`, payload);
    return response.data;
  },

  async updatePolicyStatus(
    policyId: string,
    isActive: boolean,
  ): Promise<{ message: string; policy: LeavePolicy }> {
    const response = await api.patch(
      `/leave-policies/${policyId}/status`,
      { isActive },
    );
    return response.data;
  },
};

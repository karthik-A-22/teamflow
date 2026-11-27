import { api } from '../../lib/axios';
import type {
  CreateLeavePayload,
  Holiday,
  LeaveBalance,
  LeaveRequest,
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
    const response = await api.post<LeaveRequest>(
      '/leave-requests',
      payload,
    );
    return response.data;
  },

  async getMyBalances(leaveYear: number): Promise<LeaveBalance[]> {
    const response = await api.get<LeaveBalance[]>('/leave-balances/me', {
      params: { leaveYear },
    });
    return response.data;
  },

  async getHolidays(from: string, to: string): Promise<Holiday[]> {
    const response = await api.get<Holiday[]>('/holidays', {
      params: { from, to, isActive: 'true' },
    });
    return response.data;
  },
};
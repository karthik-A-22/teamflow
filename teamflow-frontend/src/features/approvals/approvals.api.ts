
import { api } from '../../lib/axios';

import type {
  ApprovalRequest,
  ReviewLeaveRequestPayload,
} from '../../types/approvals.types';

export const approvalsApi = {
  getApprovals: async (): Promise<ApprovalRequest[]> => {
    const response = await api.get<ApprovalRequest[]>(
      '/leave-requests/approvals',
    );

    return response.data;
  },

  approveRequest: async (
    requestId: string,
    payload: ReviewLeaveRequestPayload = {},
  ): Promise<ApprovalRequest> => {
    const response = await api.patch<ApprovalRequest>(
      `/leave-requests/${requestId}/approve`,
      payload,
    );

    return response.data;
  },

  rejectRequest: async (
    requestId: string,
    payload: ReviewLeaveRequestPayload,
  ): Promise<ApprovalRequest> => {
    const response = await api.patch<ApprovalRequest>(
      `/leave-requests/${requestId}/reject`,
      payload,
    );

    return response.data;
  },
};

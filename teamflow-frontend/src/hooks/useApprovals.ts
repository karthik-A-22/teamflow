
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import { approvalsApi } from '../features/approvals/approvals.api';
import { leaveKeys } from './useLeaves';
import { getErrorMessage } from '../utils/leaves.utils';

import type {
  ReviewLeaveRequestPayload,
} from '../types/approvals.types';

export const approvalKeys = {
  all: ['approvals'] as const,
  list: () => [...approvalKeys.all, 'list'] as const,
};

export function useApprovals() {
  return useQuery({
    queryKey: approvalKeys.list(),
    queryFn: approvalsApi.getApprovals,
    staleTime: 30 * 1000,
  });
}

export function useApproveLeaveRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      requestId,
      payload,
    }: {
      requestId: string;
      payload?: ReviewLeaveRequestPayload;
    }) => approvalsApi.approveRequest(requestId, payload),

    onSuccess: async () => {
      toast.success('Leave request approved successfully');

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: approvalKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: leaveKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: ['leave-balances'],
        }),
      ]);
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useRejectLeaveRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      requestId,
      payload,
    }: {
      requestId: string;
      payload: ReviewLeaveRequestPayload;
    }) => approvalsApi.rejectRequest(requestId, payload),

    onSuccess: async () => {
      toast.success('Leave request rejected successfully');

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: approvalKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: leaveKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: ['leave-balances'],
        }),
      ]);
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

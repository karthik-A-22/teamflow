import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import { leavesApi } from '../features/leaves/leaves.api';
import { getErrorMessage } from '../utils/leaves.utils';
import type { CreateLeavePayload } from '../types/leaves.types';

export const leaveKeys = {
  all: ['leave-requests'] as const,
  mine: ['leave-requests', 'me'] as const,
};

export function useMyLeaveRequests() {
  return useQuery({
    queryKey: leaveKeys.mine,
    queryFn: leavesApi.getMyRequests,
  });
}

export function useMyBalances(leaveYear: number) {
  return useQuery({
    queryKey: ['leave-balances', 'me', leaveYear],
    queryFn: () => leavesApi.getMyBalances(leaveYear),
  });
}

export function useHolidays(from: string, to: string, enabled: boolean) {
  return useQuery({
    queryKey: ['holidays', from, to],
    queryFn: () => leavesApi.getHolidays(from, to),
    enabled,
    staleTime: 10 * 60 * 1000, // holidays rarely change
  });
}
export function useCancelLeaveRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (requestId: string) => leavesApi.cancelRequest(requestId),

    onSuccess: () => {
      toast.success('Leave request cancelled');
      queryClient.invalidateQueries({ queryKey: leaveKeys.all });
      queryClient.invalidateQueries({ queryKey: ['leave-balances'] });
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
      queryClient.invalidateQueries({ queryKey: leaveKeys.all });
    },
  });
}

export function useCreateLeaveRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateLeavePayload) =>
      leavesApi.createRequest(payload),

    onSuccess: () => {
      toast.success('Leave request submitted');
      queryClient.invalidateQueries({ queryKey: leaveKeys.all });
      // Pending days are now reserved against the balance.
      queryClient.invalidateQueries({ queryKey: ['leave-balances'] });
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

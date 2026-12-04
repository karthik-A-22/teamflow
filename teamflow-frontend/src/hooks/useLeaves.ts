
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { toast } from 'sonner';

import { leavesApi } from '../features/leaves/leaves.api';
import { getErrorMessage } from '../utils/leaves.utils';

import type {
  CreateLeavePayload,
  CreateLeavePolicyPayload,
  UpdateLeavePolicyPayload,
  LeavePolicyQueryParams,
  AdjustLeaveBalancePayload,
} from '../types/leaves.types';

export const leaveKeys = {
  all: ['leave-requests'] as const,
  mine: ['leave-requests', 'me'] as const,
  policies: ['leave-policies'] as const,
  balances: ['leave-balances'] as const,

  myBalances: (leaveYear: number) =>
    ['leave-balances', 'me', leaveYear] as const,

  employeeBalances: (employeeId: string, leaveYear: number) =>
    ['leave-balances', employeeId, leaveYear] as const,

  balanceHistory: (employeeId: string) =>
    ['leave-balances', 'history', employeeId] as const,
};

export function useMyLeaveRequests() {
  return useQuery({
    queryKey: leaveKeys.mine,
    queryFn: leavesApi.getMyRequests,
  });
}

export function useMyBalances(leaveYear: number) {
  return useQuery({
    queryKey: leaveKeys.myBalances(leaveYear),
    queryFn: () => leavesApi.getMyBalances(leaveYear),
  });
}

export function useEmployeeBalances(
  employeeId: string,
  leaveYear: number,
) {
  return useQuery({
    queryKey: leaveKeys.employeeBalances(employeeId, leaveYear),
    queryFn: () => leavesApi.getEmployeeBalances(employeeId, leaveYear),
    enabled: Boolean(employeeId),
  });
}

export function useLeaveBalanceHistory(employeeId: string) {
  return useQuery({
    queryKey: leaveKeys.balanceHistory(employeeId),
    queryFn: () => leavesApi.getAdjustmentHistory(employeeId),
    enabled: Boolean(employeeId),
  });
}

export function useAdjustLeaveBalance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AdjustLeaveBalancePayload) =>
      leavesApi.adjustBalance(payload),

    onSuccess: () => {
      toast.success('Leave balance adjusted successfully');

      queryClient.invalidateQueries({
        queryKey: leaveKeys.balances,
      });
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useHolidays(
  from: string,
  to: string,
  enabled: boolean,
) {
  return useQuery({
    queryKey: ['holidays', from, to],
    queryFn: () => leavesApi.getHolidays(from, to),
    enabled,
    staleTime: 10 * 60 * 1000,
  });
}

export function useCancelLeaveRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (requestId: string) =>
      leavesApi.cancelRequest(requestId),

    onSuccess: () => {
      toast.success('Leave request cancelled');

      queryClient.invalidateQueries({
        queryKey: leaveKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: leaveKeys.balances,
      });
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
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

      queryClient.invalidateQueries({
        queryKey: leaveKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: leaveKeys.balances,
      });
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useLeavePolicies(role?: string, params?: LeavePolicyQueryParams) {
  return useQuery({
    queryKey: [...leaveKeys.policies, role, params ?? null],
    queryFn: () => leavesApi.getPolicies(params),
    enabled: Boolean(role),
  });
}

export function useCreateLeavePolicy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateLeavePolicyPayload) =>
      leavesApi.createPolicy(payload),

    onSuccess: () => {
      toast.success('Leave policy created successfully');

      queryClient.invalidateQueries({
        queryKey: leaveKeys.policies,
      });
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateLeavePolicy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      policyId,
      payload,
    }: {
      policyId: string;
      payload: UpdateLeavePolicyPayload;
    }) => leavesApi.updatePolicy(policyId, payload),

    onSuccess: () => {
      toast.success('Leave policy updated successfully');

      queryClient.invalidateQueries({
        queryKey: leaveKeys.policies,
      });
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateLeavePolicyStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      policyId,
      isActive,
    }: {
      policyId: string;
      isActive: boolean;
    }) => leavesApi.updatePolicyStatus(policyId, isActive),

    onSuccess: () => {
      toast.success('Leave policy status updated');

      queryClient.invalidateQueries({
        queryKey: leaveKeys.policies,
      });
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

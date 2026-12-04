
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { toast } from 'sonner';

import { organizationsApi } from '../features/organizations/organizations.api';

import type {
  CreateOrganizationPayload,
  UpdateOrganizationPayload,
  UpdateOrganizationStatusPayload,
  InviteHrAdminPayload,
} from '../types/organizations.types';

export const organizationKeys = {
  all: ['organizations'] as const,
  lists: () => [...organizationKeys.all, 'list'] as const,
  details: () => [...organizationKeys.all, 'detail'] as const,
  detail: (id: string) => [...organizationKeys.details(), id] as const,
};

export function useOrganizations() {
  return useQuery({
    queryKey: organizationKeys.lists(),
    queryFn: organizationsApi.getAll,
  });
}

export function useCreateOrganization() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateOrganizationPayload) =>
      organizationsApi.create(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: organizationKeys.all,
      });
      toast.success('Organization created successfully');
    },
    onError: () => {
      toast.error('Failed to create organization');
    },
  });
}

export function useUpdateOrganization() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateOrganizationPayload;
    }) => organizationsApi.update(id, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: organizationKeys.all,
      });
      toast.success('Organization updated successfully');
    },
    onError: () => {
      toast.error('Failed to update organization');
    },
  });
}

export function useUpdateOrganizationStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateOrganizationStatusPayload;
    }) => organizationsApi.updateStatus(id, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: organizationKeys.all,
      });
      toast.success('Organization status updated');
    },
    onError: () => {
      toast.error('Failed to update organization status');
    },
  });
}

export const usePlatformStats = () => {
  return useQuery({
    queryKey: [...organizationKeys.all, "platform-stats"],
    queryFn: organizationsApi.getPlatformStats,
  });
};


export function useInviteHrAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      organizationId,
      payload,
    }: {
      organizationId: string;
      payload: InviteHrAdminPayload;
    }) => organizationsApi.inviteHrAdmin(organizationId, payload),

    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: organizationKeys.all,
      });

      toast.success(
        response.message || "HR Admin invitation created successfully",
      );
    },

    onError: async (error: Error) => {
      const axiosError = error as Error & {
        response?: {
          status?: number;
          data?: { message?: string | string[] };
        };
      };

      const status = axiosError.response?.status;
      const message = axiosError.response?.data?.message;

      const readable = Array.isArray(message) ? message.join(", ") : message;

      // A 503 means the invitation may have been saved,
      // but the email could not be delivered.
      if (status === 503) {
        await queryClient.invalidateQueries({
          queryKey: organizationKeys.all,
        });

        toast.warning(
          "Invitation created, but email delivery failed. You can resend it.",
        );
        return;
      }

      toast.error(readable || "Unable to create HR Admin invitation");
    },
  });
}

export function useResendHrAdminInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (organizationId: string) =>
      organizationsApi.resendHrAdminInvitation(organizationId),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({ queryKey: organizationKeys.all });
      toast.success(response.message || 'HR Admin invitation resent successfully');
    },
    onError: (error: Error) => {
      const message = (error as Error & { response?: { data?: { message?: string | string[] } } }).response?.data?.message;
      const readable = Array.isArray(message) ? message.join(', ') : message;
      toast.error(readable || 'Unable to resend HR Admin invitation');
    },
  });
}

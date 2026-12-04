
import { api } from '../../lib/axios';

import type {
  Organization,
  PlatformStats,
  CreateOrganizationPayload,
  UpdateOrganizationPayload,
  UpdateOrganizationStatusPayload,
  InviteHrAdminPayload,
  HrAdminInvitationResponse,
} from "../../types/organizations.types";

export const organizationsApi = {
  async getAll(): Promise<Organization[]> {
    const response = await api.get<Organization[]>("/organizations");
    return response.data;
  },
  
  async getPlatformStats(): Promise<PlatformStats> {
    const response = await api.get<PlatformStats>(
      "/organizations/platform/stats",
    );

    return response.data;
  },

  async getById(id: string): Promise<Organization> {
    const response = await api.get<Organization>(`/organizations/${id}`);
    return response.data;
  },

  async create(payload: CreateOrganizationPayload): Promise<Organization> {
    const response = await api.post<Organization>("/organizations", payload);
    return response.data;
  },

  async update(
    id: string,
    payload: UpdateOrganizationPayload,
  ): Promise<Organization> {
    const response = await api.patch<Organization>(
      `/organizations/${id}`,
      payload,
    );
    return response.data;
  },

  async inviteHrAdmin(
    organizationId: string,
    payload: InviteHrAdminPayload,
  ): Promise<HrAdminInvitationResponse> {
    const response = await api.post<HrAdminInvitationResponse>(
      `/organizations/${organizationId}/invite-hr-admin`,
      payload,
    );
    return response.data;
  },

  async resendHrAdminInvitation(
    organizationId: string,
  ): Promise<HrAdminInvitationResponse> {
    const response = await api.post<HrAdminInvitationResponse>(
      `/organizations/${organizationId}/resend-hr-admin-invitation`,
    );
    return response.data;
  },

  async updateStatus(
    id: string,
    payload: UpdateOrganizationStatusPayload,
  ): Promise<Organization> {
    const response = await api.patch<Organization>(
      `/organizations/${id}/status`,
      payload,
    );
    return response.data;
  },
};

export type OrganizationStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

export interface Organization {
  _id: string;
  name: string;
  domain: string;
  status: OrganizationStatus;
  createdAt: string;
  updatedAt: string;
  hrAdmin: OrganizationHrAdmin | null;
}

export interface CreateOrganizationPayload {
  name: string;
  domain: string;
}

export interface UpdateOrganizationPayload {
  name?: string;
  domain?: string;
}

export interface UpdateOrganizationStatusPayload {
  status: OrganizationStatus;
}

export interface PlatformStats {
  organizations: {
    total: number;
    active: number;
    inactive: number;
    suspended: number;
    createdThisMonth: number;
    createdPreviousMonth: number;
  };

  users: {
    total: number;
    employees: number;
    createdThisMonth: number;
    createdPreviousMonth: number;
  };

  registrationTrend: {
    month: string;
    year: number;
    count: number;
  }[];

  userRegistrationTrend: {
    month: string;
    year: number;
    count: number;
  }[];
}


export interface InviteHrAdminPayload {
  firstName: string;
  lastName: string;
  email: string;
}

export interface HrAdminInvitationResponse {
  message: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: 'HR_ADMIN';
    status: 'INVITED';
    organizationId: string;
    invitationExpiresAt?: string;
  };
}

export interface OrganizationHrAdmin {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: 'INVITED' | 'ACTIVE';
  invitationExpiresAt?: string | null;
}
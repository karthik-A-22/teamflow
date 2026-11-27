
export type UserRole =
  | 'SUPER_ADMIN'
  | 'HR_ADMIN'
  | 'MANAGER'
  | 'EMPLOYEE';

export interface AuthUser {
  userId: string;
  organizationId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  user: AuthUser;
  organization: {
    id: string;
    name: string;
    domain: string;
  };
  accessToken: string;
}

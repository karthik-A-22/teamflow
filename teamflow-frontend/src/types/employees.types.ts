import type { UserRole } from './auth.types';

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface EmployeeManager {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface Employee {
  _id: string;
  organizationId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  departmentId?: string | { _id: string; name?: string; code?: string } | null;
  managerId?: string | EmployeeManager | null;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeePagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface EmployeesResponse {
  data: Employee[];
  pagination: EmployeePagination;
}

export interface EmployeeQuery {
  page: number;
  limit: number;
  search?: string;
  departmentId?: string;
  status?: UserStatus;
  sortBy: 'firstName' | 'lastName' | 'createdAt' | 'email';
  sortOrder: 'asc' | 'desc';
}

export interface CreateEmployeePayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  managerId?: string;
}

export interface UpdateEmployeePayload {
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface Department {
  _id: string;
  name: string;
  code: string;
  isActive: boolean;
}

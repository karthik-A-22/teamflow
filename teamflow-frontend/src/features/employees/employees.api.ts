import { api } from '../../lib/axios';
import type {
  CreateEmployeePayload,
  Department,
  Employee,
  EmployeeQuery,
  EmployeesResponse,
  UpdateEmployeePayload,
  UserStatus,
} from '../../types/employees.types';
import type { UserRole } from '../../types/auth.types';

export const employeesApi = {
  async getEmployees(params: EmployeeQuery): Promise<EmployeesResponse> {
    const response = await api.get<EmployeesResponse>('/users', { params });
    return response.data;
  },

  async getDepartments(): Promise<Department[]> {
    const response = await api.get<Department[]>('/departments', {
      params: { isActive: 'true' },
    });
    return response.data;
  },

  async createEmployee(payload: CreateEmployeePayload): Promise<Employee> {
    const response = await api.post<{ user: Employee } | Employee>('/users', payload);
    return 'user' in response.data ? response.data.user : response.data;
  },

  async updateEmployee(id: string, payload: UpdateEmployeePayload): Promise<Employee> {
    const response = await api.patch<{ user: Employee } | Employee>(`/users/${id}`, payload);
    return 'user' in response.data ? response.data.user : response.data;
  },

  async updateStatus(id: string, status: UserStatus): Promise<void> {
    await api.patch(`/users/${id}/status`, { status });
  },

  async updateRole(id: string, role: UserRole): Promise<void> {
    await api.patch(`/users/${id}/role`, { role });
  },

  async assignDepartment(id: string, departmentId: string): Promise<void> {
    await api.patch(`/users/${id}/department`, { departmentId });
  },
};

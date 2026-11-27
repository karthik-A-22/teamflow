import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { employeesApi } from './employees.api';
import type {
  CreateEmployeePayload,
  EmployeeQuery,
  UpdateEmployeePayload,
  UserStatus,
} from '../../types/employees.types';
import type { UserRole } from '../../types/auth.types';

export const employeeKeys = {
  all: ['employees'] as const,
  list: (params: EmployeeQuery) => [...employeeKeys.all, params] as const,
  departments: ['departments', 'active'] as const,
};

export function useEmployees(params: EmployeeQuery) {
  return useQuery({
    queryKey: employeeKeys.list(params),
    queryFn: () => employeesApi.getEmployees(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useActiveDepartments() {
  return useQuery({
    queryKey: employeeKeys.departments,
    queryFn: employeesApi.getDepartments,
    staleTime: 5 * 60 * 1000,
  });
}

function useEmployeeMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<unknown>,
  successMessage: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      toast.success(successMessage);
      await queryClient.invalidateQueries({ queryKey: employeeKeys.all });
    },
    onError: (error: unknown) => {
      const message =
        (error as { response?: { data?: { message?: string | string[] } } })
          ?.response?.data?.message;
      toast.error(Array.isArray(message) ? message.join(', ') : message || 'Something went wrong. Please try again.');
    },
  });
}

export function useCreateEmployee() {
  return useEmployeeMutation(
    (payload: CreateEmployeePayload) => employeesApi.createEmployee(payload),
    'Employee added successfully',
  );
}

export function useUpdateEmployee() {
  return useEmployeeMutation(
    ({ id, payload }: { id: string; payload: UpdateEmployeePayload }) =>
      employeesApi.updateEmployee(id, payload),
    'Employee details updated',
  );
}

export function useUpdateEmployeeStatus() {
  return useEmployeeMutation(
    ({ id, status }: { id: string; status: UserStatus }) =>
      employeesApi.updateStatus(id, status),
    'Employee status updated',
  );
}

export function useUpdateEmployeeRole() {
  return useEmployeeMutation(
    ({ id, role }: { id: string; role: UserRole }) =>
      employeesApi.updateRole(id, role),
    'Employee role updated',
  );
}

export function useAssignEmployeeDepartment() {
  return useEmployeeMutation(
    ({ id, departmentId }: { id: string; departmentId: string }) =>
      employeesApi.assignDepartment(id, departmentId),
    'Department assigned successfully',
  );
}

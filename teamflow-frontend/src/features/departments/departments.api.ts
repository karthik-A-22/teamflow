
import { api } from "../../lib/axios";

import type {
  Department,
  CreateDepartmentPayload,
  UpdateDepartmentPayload,
  DepartmentQueryParams,
  DepartmentStatusPayload,
  DepartmentResponse,
  DeleteDepartmentResponse,
} from "../../types/departments.types";

export const departmentsApi = {
  getAll: async (params?: DepartmentQueryParams): Promise<Department[]> => {
    const response = await api.get<Department[]>("/departments", {
      params,
    });

    return response.data;
  },

  getById: async (departmentId: string): Promise<Department> => {
    const response = await api.get<Department>(
      `/departments/${departmentId}`,
    );

    return response.data;
  },

  create: async (
    payload: CreateDepartmentPayload,
  ): Promise<DepartmentResponse> => {
    const response = await api.post<DepartmentResponse>(
      "/departments",
      payload,
    );

    return response.data;
  },

  update: async (
    departmentId: string,
    payload: UpdateDepartmentPayload,
  ): Promise<DepartmentResponse> => {
    const response = await api.patch<DepartmentResponse>(
      `/departments/${departmentId}`,
      payload,
    );

    return response.data;
  },

  updateStatus: async (
    departmentId: string,
    payload: DepartmentStatusPayload,
  ): Promise<DepartmentResponse> => {
    const response = await api.patch<DepartmentResponse>(
      `/departments/${departmentId}/status`,
      payload,
    );

    return response.data;
  },

  delete: async (
    departmentId: string,
  ): Promise<DeleteDepartmentResponse> => {
    const response = await api.delete<DeleteDepartmentResponse>(
      `/departments/${departmentId}`,
    );

    return response.data;
  },
};

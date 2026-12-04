
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";

import { departmentsApi } from "../features/departments/departments.api";

import type {
  CreateDepartmentPayload,
  UpdateDepartmentPayload,
  DepartmentQueryParams,
  DepartmentStatusPayload,
} from "../types/departments.types";

export const departmentKeys = {
  all: ["departments"] as const,

  lists: () => [...departmentKeys.all, "list"] as const,

  list: (params?: DepartmentQueryParams) =>
    [...departmentKeys.lists(), params] as const,

  details: () => [...departmentKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...departmentKeys.details(), id] as const,
};

export const useDepartments = (params?: DepartmentQueryParams) => {
  return useQuery({
    queryKey: departmentKeys.list(params),
    queryFn: () => departmentsApi.getAll(params),
  });
};

export const useDepartment = (departmentId: string) => {
  return useQuery({
    queryKey: departmentKeys.detail(departmentId),
    queryFn: () => departmentsApi.getById(departmentId),
    enabled: Boolean(departmentId),
  });
};

function useDepartmentMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<unknown>,
  successMessage: string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,

    onSuccess: async () => {
      toast.success(successMessage);

      await queryClient.invalidateQueries({
        queryKey: departmentKeys.all,
      });
    },

    onError: (error: unknown) => {
      const message = (
        error as {
          response?: {
            data?: {
              message?: string | string[];
            };
          };
        }
      )?.response?.data?.message;

      toast.error(
        Array.isArray(message)
          ? message.join(", ")
          : message || "Something went wrong. Please try again.",
      );
    },
  });
}

export const useCreateDepartment = () =>
  useDepartmentMutation(
    (payload: CreateDepartmentPayload) =>
      departmentsApi.create(payload),
    "Department created successfully",
  );

export const useUpdateDepartment = () =>
  useDepartmentMutation(
    ({
      departmentId,
      payload,
    }: {
      departmentId: string;
      payload: UpdateDepartmentPayload;
    }) => departmentsApi.update(departmentId, payload),
    "Department updated successfully",
  );

export const useUpdateDepartmentStatus = () =>
  useDepartmentMutation(
    ({
      departmentId,
      payload,
    }: {
      departmentId: string;
      payload: DepartmentStatusPayload;
    }) => departmentsApi.updateStatus(departmentId, payload),
    "Department status updated successfully",
  );

export const useDeleteDepartment = () =>
  useDepartmentMutation(
    (departmentId: string) =>
      departmentsApi.delete(departmentId),
    "Department deleted successfully",
  );

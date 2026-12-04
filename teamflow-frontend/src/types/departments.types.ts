
export interface DepartmentHead {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface Department {
  _id: string;
  name: string;
  code: string;
  description?: string;
  headId: DepartmentHead | null;
  isActive: boolean;
  employeeCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDepartmentPayload {
  name: string;
  code: string;
  description?: string;
  headId?: string | null;
}

export interface UpdateDepartmentPayload {
  name?: string;
  code?: string;
  description?: string;
  headId?: string | null;
}

export interface DepartmentQueryParams {
  search?: string;
  isActive?: string;
}

export interface DepartmentStatusPayload {
  isActive: boolean;
}

export interface DepartmentResponse {
  message: string;
  department: Department;
}

export interface DeleteDepartmentResponse {
  message: string;
}

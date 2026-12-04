import { useEffect, useMemo, useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CirclePlus,
  Search,
  Users,
  Pencil,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../auth/AuthContext";

import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";

import type { UserRole } from "../../types/auth.types";
import type {
  Employee,
  EmployeeQuery,
  UserStatus,
} from "../../types/employees.types";

import { EmployeeFormModal } from "./EmployeeFormModal";

import {
  useActiveDepartments,
  useAssignEmployeeDepartment,
  useCreateEmployee,
  useEmployees,
  useUpdateEmployee,
  useUpdateEmployeeRole,
  useUpdateEmployeeStatus,
} from "./useEmployees";

const PAGE_SIZE = 10;

const initialSort: EmployeeQuery["sortBy"] = "createdAt";

function getDepartmentId(employee: Employee): string {
  if (!employee.departmentId) return "";

  return typeof employee.departmentId === "string"
    ? employee.departmentId
    : employee.departmentId._id;
}

function getDepartmentName(
  employee: Employee,
  departments: { _id: string; name: string }[],
): string {
  if (employee.role === "HR_ADMIN") return "Not applicable";

  if (!employee.departmentId) return "Not assigned";

  if (typeof employee.departmentId === "object") {
    return employee.departmentId.name || "Department unavailable";
  }

  return (
    departments.find((department) => department._id === employee.departmentId)
      ?.name ?? "Department unavailable"
  );
}

function getManagerName(employee: Employee): string {
  if (!employee.managerId) return "—";

  if (typeof employee.managerId === "string") {
    return "—";
  }

  return `${employee.managerId.firstName} ${employee.managerId.lastName}`;
}

function statusVariant(status: UserStatus) {
  if (status === "ACTIVE") return "success" as const;
  if (status === "INACTIVE") return "warning" as const;

  return "danger" as const;
}

function initials(employee: Employee) {
  return `${employee.firstName.charAt(0)}${employee.lastName.charAt(0)}`.toUpperCase();
}

export default function EmployeesPage() {
  const { user } = useAuth();

  const isHrAdmin = user?.role === "HR_ADMIN";

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [status, setStatus] = useState<UserStatus | "">("ACTIVE");
  const [sortBy, setSortBy] = useState<EmployeeQuery["sortBy"]>(initialSort);
  const [sortOrder, setSortOrder] =
    useState<EmployeeQuery["sortOrder"]>("desc");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  // Debounced search
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  // Employee query
  const query = useMemo<EmployeeQuery>(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: search || undefined,
      departmentId: departmentId || undefined,
      status: status || undefined,
      sortBy,
      sortOrder,
    }),
    [page, search, departmentId, status, sortBy, sortOrder],
  );

  const employeesQuery = useEmployees(query);
  const departmentsQuery = useActiveDepartments();

  // Mutations
  const createEmployee = useCreateEmployee();
  const updateEmployee = useUpdateEmployee();
  const updateStatus = useUpdateEmployeeStatus();
  const updateRole = useUpdateEmployeeRole();
  const assignDepartment = useAssignEmployeeDepartment();

  const employees = employeesQuery.data?.data ?? [];
  const pagination = employeesQuery.data?.pagination;
  const departments = departmentsQuery.data ?? [];

  const saving = createEmployee.isPending || updateEmployee.isPending;

  const mutationBusy =
    saving ||
    updateStatus.isPending ||
    updateRole.isPending ||
    assignDepartment.isPending;

  // Modal handlers
  function openCreate() {
    setEditingEmployee(null);
    setModalOpen(true);
  }

  function openEdit(employee: Employee) {
    setEditingEmployee(employee);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingEmployee(null);
  }

  function handleFormSubmit(values: {
    firstName: string;
    lastName: string;
    email: string;
    password?: string;
  }) {
    if (!isHrAdmin) return;

    if (editingEmployee) {
      updateEmployee.mutate(
        {
          id: editingEmployee._id,
          payload: {
            firstName: values.firstName.trim(),
            lastName: values.lastName.trim(),
            email: values.email.trim(),
          },
        },
        {
          onSuccess: closeModal,
        },
      );

      return;
    }

    if (!values.password) return;

    createEmployee.mutate(
      {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        password: values.password,
      },
      {
        onSuccess: closeModal,
      },
    );
  }

  // Status handler
  function handleStatusChange(employee: Employee) {
    if (!isHrAdmin) return;

    if (employee._id === user?.userId) return;

    const nextStatus: UserStatus =
      employee.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    const action = nextStatus === "ACTIVE" ? "activate" : "deactivate";

    if (
      !window.confirm(
        `Are you sure you want to ${action} ${employee.firstName} ${employee.lastName}?`,
      )
    ) {
      return;
    }

    updateStatus.mutate({
      id: employee._id,
      status: nextStatus,
    });
  }

  // Role handler
  function handleRoleChange(employee: Employee, role: UserRole) {
    if (!isHrAdmin) return;

    if (employee._id === user?.userId) return;
    if (role === employee.role) return;

    if (!["EMPLOYEE", "MANAGER"].includes(employee.role)) return;
    if (!["EMPLOYEE", "MANAGER"].includes(role)) return;

    if (
      !window.confirm(
        `Change ${employee.firstName}'s role to ${role.replace("_", " ")}?`,
      )
    ) {
      return;
    }

    updateRole.mutate({
      id: employee._id,
      role,
    });
  }

  // Department assignment handler
  function handleDepartmentChange(
    employee: Employee,
    nextDepartmentId: string,
  ) {
    if (!isHrAdmin) return;

    // HR Admins are not department members.
    if (employee.role === "HR_ADMIN") return;

    // Only Managers and Employees can be assigned.
    if (!["MANAGER", "EMPLOYEE"].includes(employee.role)) return;

    // This endpoint currently supports assigning a department,
    // not clearing an existing assignment.
    if (!nextDepartmentId) return;

    if (nextDepartmentId === getDepartmentId(employee)) return;

    const departmentName =
      departments.find((department) => department._id === nextDepartmentId)
        ?.name ?? "this department";

    if (!window.confirm(`Assign ${employee.firstName} to ${departmentName}?`)) {
      return;
    }

    assignDepartment.mutate({
      id: employee._id,
      departmentId: nextDepartmentId,
    });
  }

  // Sorting
  function changeSort(value: EmployeeQuery["sortBy"]) {
    if (sortBy === value) {
      setSortOrder((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(value);
      setSortOrder("asc");
    }

    setPage(1);
  }

  // Filters
  function resetFilters() {
    setSearchInput("");
    setSearch("");
    setDepartmentId("");
    setStatus("ACTIVE");
    setSortBy(initialSort);
    setSortOrder("desc");
    setPage(1);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Users size={16} />
            Workspace / Employees
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Employees
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {isHrAdmin
              ? "Manage your organization’s people and access."
              : "View and search your direct reports."}
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => employeesQuery.refetch()}
            disabled={employeesQuery.isFetching}
          >
            <RefreshCw
              size={16}
              className={employeesQuery.isFetching ? "animate-spin" : ""}
            />
            Refresh
          </Button>

          {isHrAdmin && (
            <Button onClick={openCreate}>
              <CirclePlus size={17} />
              Add employee
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(220px,1fr)_190px_170px_auto]">
          <div className="relative">
            <Search
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <Input
              aria-label="Search employees"
              placeholder="Search name or email..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              className="pl-9"
            />
          </div>

          <select
            aria-label="Filter by department"
            value={departmentId}
            onChange={(event) => {
              setDepartmentId(event.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="">All departments</option>

            {departments.map((department) => (
              <option key={department._id} value={department._id}>
                {department.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as UserStatus | "");
              setPage(1);
            }}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="">All statuses</option>
          </select>

          <Button variant="ghost" onClick={resetFilters}>
            Reset
          </Button>
        </div>
      </Card>

      {/* Directory */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-900">Team directory</h2>

            <p className="mt-0.5 text-xs text-slate-500">
              {pagination
                ? `${pagination.total} ${pagination.total === 1 ? "employee" : "employees"} found`
                : "Loading employees..."}
            </p>
          </div>

          {employeesQuery.isFetching && (
            <span className="text-xs text-slate-400">Updating…</span>
          )}
        </div>

        {employeesQuery.isPending ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : employeesQuery.isError ? (
          <div className="px-5 py-14 text-center">
            <p className="font-medium text-slate-900">
              Couldn’t load employees
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Check your connection and try again.
            </p>

            <Button
              className="mt-4"
              variant="outline"
              onClick={() => employeesQuery.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : employees.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Users size={22} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              No employees found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filters.
            </p>

            {isHrAdmin && (
              <Button className="mt-4" onClick={openCreate}>
                <CirclePlus size={16} />
                Add employee
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">
                      <button
                        className="inline-flex items-center gap-1"
                        onClick={() => changeSort("firstName")}
                      >
                        Employee
                        <ChevronsUpDown size={14} />
                      </button>
                    </th>

                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Manager</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>

                    {isHrAdmin && (
                      <th className="px-5 py-3 text-right">Actions</th>
                    )}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {employees.map((employee) => {
                    const deptId = getDepartmentId(employee);
                    const deptName = getDepartmentName(employee, departments);

                    const isSelf = employee._id === user?.userId;

                    const canAssignDepartment =
                      isHrAdmin &&
                      ["EMPLOYEE", "MANAGER"].includes(employee.role);

                    const hasCurrentDepartmentInList = departments.some(
                      (department) => department._id === deptId,
                    );

                    return (
                      <tr
                        key={employee._id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        {/* Employee */}
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                              {initials(employee)}
                            </div>

                            <div className="min-w-0">
                              <p className="font-medium text-slate-900">
                                {employee.firstName} {employee.lastName}
                                {isSelf && (
                                  <span className="ml-1.5 text-xs font-normal text-slate-400">
                                    You
                                  </span>
                                )}
                              </p>

                              <p className="truncate text-xs text-slate-500">
                                {employee.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Department */}
                        <td className="px-4 py-3.5">
                          {canAssignDepartment ? (
                            <select
                              aria-label={`Department for ${employee.firstName}`}
                              value={deptId}
                              disabled={
                                mutationBusy ||
                                departmentsQuery.isPending ||
                                departments.length === 0
                              }
                              onChange={(event) =>
                                handleDepartmentChange(
                                  employee,
                                  event.target.value,
                                )
                              }
                              className="max-w-[190px] rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 disabled:bg-slate-50"
                            >
                              {!deptId && (
                                <option value="" disabled>
                                  Not assigned
                                </option>
                              )}

                              {deptId && !hasCurrentDepartmentInList && (
                                <option value={deptId}>{deptName}</option>
                              )}

                              {departments.map((department) => (
                                <option
                                  key={department._id}
                                  value={department._id}
                                >
                                  {department.name}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-slate-600">{deptName}</span>
                          )}
                        </td>

                        {/* Manager */}
                        <td className="px-4 py-3.5 text-slate-600">
                          {employee.role === "HR_ADMIN"
                            ? "—"
                            : getManagerName(employee)}
                        </td>

                        {/* Role */}
                        <td className="px-4 py-3.5">
                          {isHrAdmin &&
                          !isSelf &&
                          ["EMPLOYEE", "MANAGER"].includes(employee.role) ? (
                            <select
                              aria-label={`Role for ${employee.firstName}`}
                              value={employee.role}
                              disabled={mutationBusy}
                              onChange={(event) =>
                                handleRoleChange(
                                  employee,
                                  event.target.value as UserRole,
                                )
                              }
                              className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700"
                            >
                              <option value="EMPLOYEE">Employee</option>
                              <option value="MANAGER">Manager</option>
                            </select>
                          ) : (
                            <span className="text-slate-600">
                              {employee.role.replace("_", " ")}
                            </span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3.5">
                          <Badge variant={statusVariant(employee.status)}>
                            {employee.status}
                          </Badge>
                        </td>

                        {/* Actions */}
                        {isHrAdmin && (
                          <td className="px-5 py-3.5">
                            <div className="flex justify-end gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                disabled={isSelf || mutationBusy}
                                onClick={() => openEdit(employee)}
                                title={
                                  isSelf
                                    ? "You cannot edit your own account here"
                                    : "Edit employee"
                                }
                              >
                                <Pencil size={15} />
                                Edit
                              </Button>

                              <Button
                                size="sm"
                                variant={
                                  employee.status === "ACTIVE"
                                    ? "outline"
                                    : "secondary"
                                }
                                disabled={isSelf || mutationBusy}
                                onClick={() => handleStatusChange(employee)}
                              >
                                {employee.status === "ACTIVE"
                                  ? "Deactivate"
                                  : "Activate"}
                              </Button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                Showing{" "}
                {pagination
                  ? Math.min((page - 1) * PAGE_SIZE + 1, pagination.total)
                  : 0}
                –{pagination ? Math.min(page * PAGE_SIZE, pagination.total) : 0}{" "}
                of {pagination?.total ?? 0}
              </p>

              <div className="flex items-center justify-end gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={
                    !pagination?.hasPreviousPage || employeesQuery.isFetching
                  }
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  <ChevronLeft size={15} />
                  Previous
                </Button>

                <span className="px-2 text-xs text-slate-600">
                  Page {pagination?.page ?? page} of{" "}
                  {Math.max(1, pagination?.totalPages ?? 1)}
                </span>

                <Button
                  size="sm"
                  variant="outline"
                  disabled={
                    !pagination?.hasNextPage || employeesQuery.isFetching
                  }
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                  <ChevronRight size={15} />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {/* Employee modal */}
      <EmployeeFormModal
        open={modalOpen}
        employee={editingEmployee}
        saving={saving}
        onClose={closeModal}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
}

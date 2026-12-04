
import { useEffect, useState } from 'react';
import {
  Building2,
  CirclePlus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  Users,
  X,
} from 'lucide-react';

import { useAuth } from '../auth/AuthContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';

import type { Department } from '../../types/departments.types';
import type { EmployeeQuery } from '../../types/employees.types';

import { useEmployees } from '../employees/useEmployees';

import {
  useDepartments,
  useCreateDepartment,
  useUpdateDepartment,
  useUpdateDepartmentStatus,
  useDeleteDepartment,
} from '../../hooks/useDepartments';

interface DepartmentFormValues {
  name: string;
  code: string;
  description: string;
  headId: string;
}

const initialForm: DepartmentFormValues = {
  name: '',
  code: '',
  description: '',
  headId: '',
};

const managerQuery: EmployeeQuery = {
  page: 1,
  limit: 100,
  status: 'ACTIVE',
  sortBy: 'firstName',
  sortOrder: 'asc',
};

function getHeadId(department: Department): string {
  return department.headId?._id ?? '';
}

function getHeadName(department: Department): string {
  if (!department.headId) return 'Not assigned';

  return `${department.headId.firstName} ${department.headId.lastName}`;
}

export default function DepartmentsPage() {
  const { user } = useAuth();
  const isHrAdmin = user?.role === 'HR_ADMIN';

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] =
    useState<Department | null>(null);
  const [form, setForm] = useState<DepartmentFormValues>(initialForm);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch(searchInput.trim());
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const departmentsQuery = useDepartments({
    search: search || undefined,
    isActive: status || undefined,
  });

  const managersQuery = useEmployees(managerQuery);

  const createDepartment = useCreateDepartment();
  const updateDepartment = useUpdateDepartment();
  const updateStatus = useUpdateDepartmentStatus();
  const deleteDepartment = useDeleteDepartment();

  const departments = departmentsQuery.data ?? [];

  const managers = (managersQuery.data?.data ?? []).filter(
    (employee) => employee.role === 'MANAGER',
  );

  const saving =
    createDepartment.isPending || updateDepartment.isPending;

  const mutationBusy =
    saving ||
    updateStatus.isPending ||
    deleteDepartment.isPending;

  function openCreate() {
    setEditingDepartment(null);
    setForm(initialForm);
    setModalOpen(true);
  }

  function openEdit(department: Department) {
    setEditingDepartment(department);

    setForm({
      name: department.name,
      code: department.code,
      description: department.description ?? '',
      headId: getHeadId(department),
    });

    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingDepartment(null);
    setForm(initialForm);
  }

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
      event.preventDefault();

      const payload = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        description: form.description.trim() || undefined,
        headId: form.headId || null,
      };

      if (editingDepartment) {
        updateDepartment.mutate(
          {
            departmentId: editingDepartment._id,
            payload,
          },
          {
            onSuccess: closeModal,
          },
        );

        return;
      }

      createDepartment.mutate(payload, {
        onSuccess: closeModal,
      });
    }

  function handleStatusChange(department: Department) {
    const nextStatus = !department.isActive;

    const action = nextStatus ? 'activate' : 'deactivate';

    if (
      !window.confirm(
        `Are you sure you want to ${action} ${department.name}?`,
      )
    ) {
      return;
    }

    updateStatus.mutate({
    departmentId: department._id,
    payload: { isActive: nextStatus },
    });
  }

  function handleDelete(department: Department) {
    if (
      !window.confirm(
        `Are you sure you want to delete ${department.name}? This action cannot be undone.`,
      )
    ) {
      return;
    }

    deleteDepartment.mutate(department._id);
  }

  function resetFilters() {
    setSearchInput('');
    setSearch('');
    setStatus('');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Building2 size={16} />
            Workspace / Departments
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Departments
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {isHrAdmin
              ? 'Manage your organization departments and department heads.'
              : 'View your organization departments and department heads.'}
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => departmentsQuery.refetch()}
            disabled={departmentsQuery.isFetching}
          >
            <RefreshCw
              size={16}
              className={
                departmentsQuery.isFetching ? 'animate-spin' : ''
              }
            />
            Refresh
          </Button>

          {isHrAdmin && (
            <Button onClick={openCreate}>
              <CirclePlus size={17} />
              Add department
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(220px,1fr)_190px_auto]">
          <div className="relative">
            <Search
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <Input
              aria-label="Search departments"
              placeholder="Search department name or code..."
              value={searchInput}
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
              className="pl-9"
            />
          </div>

          <select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="">All statuses</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>

          <Button variant="ghost" onClick={resetFilters}>
            Reset
          </Button>
        </div>
      </Card>

      {/* Departments table */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-900">
              Department directory
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              {departmentsQuery.isPending
                ? 'Loading departments...'
                : `${departments.length} departments found`}
            </p>
          </div>

          {departmentsQuery.isFetching && (
            <span className="text-xs text-slate-400">
              Updating...
            </span>
          )}
        </div>

        {departmentsQuery.isPending ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : departmentsQuery.isError ? (
          <div className="px-5 py-14 text-center">
            <p className="font-medium text-slate-900">
              Couldn't load departments
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Check your connection and try again.
            </p>

            <Button
              className="mt-4"
              variant="outline"
              onClick={() => departmentsQuery.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : departments.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Building2 size={22} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              No departments found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try changing your filters.
            </p>

            {isHrAdmin && (
              <Button className="mt-4" onClick={openCreate}>
                <CirclePlus size={16} />
                Add department
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Department Head</th>
                  <th className="px-4 py-3">Employees</th>
                  <th className="px-4 py-3">Status</th>

                  {isHrAdmin && (
                    <th className="px-5 py-3 text-right">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {departments.map((department) => (
                  <tr
                    key={department._id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4">
                      <div>
                        <p className="font-medium text-slate-900">
                          {department.name}
                        </p>

                        <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500">
                          {department.description || 'No description'}
                        </p>
                      </div>
                    </td>

                    <td className="px-4 py-4 font-medium text-slate-600">
                      {department.code}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {getHeadName(department)}
                    </td>

                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1.5 text-slate-600">
                        <Users size={15} />
                        {department.employeeCount ?? 0}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <Badge
                        variant={
                          department.isActive ? 'success' : 'warning'
                        }
                      >
                        {department.isActive ? 'ACTIVE' : 'INACTIVE'}
                      </Badge>
                    </td>

                    {isHrAdmin && (
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={mutationBusy}
                            onClick={() => openEdit(department)}
                          >
                            <Pencil size={15} />
                            Edit
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            disabled={mutationBusy}
                            onClick={() =>
                              handleStatusChange(department)
                            }
                          >
                            {department.isActive
                              ? 'Deactivate'
                              : 'Activate'}
                          </Button>

                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={
                              mutationBusy
                            }
                            onClick={() => handleDelete(department)}
                            title={
                              department.employeeCount > 0
                                ? 'Remove employees from this department before deleting'
                                : 'Delete department'
                            }
                          >
                            <Trash2 size={15} />
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Create / Edit modal */}
      {modalOpen && isHrAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
          <div className="my-auto w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {editingDepartment
                    ? 'Edit department'
                    : 'Create department'}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Enter the department details below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Department name *
                </label>

                <Input
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="e.g. Human Resources"
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Department code *
                </label>

                <Input
                  required
                  minLength={2}
                  maxLength={20}
                  placeholder="e.g. HR"
                  value={form.code}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      code: event.target.value.toUpperCase(),
                    })
                  }
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Description
                </label>

                <textarea
                  maxLength={500}
                  rows={3}
                  placeholder="Describe this department..."
                  value={form.description}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      description: event.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Department head
                </label>

                <select
                  value={form.headId}
                  onChange={(event) =>
                    setForm({ ...form, headId: event.target.value })
                  }
                  disabled={managersQuery.isPending}
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="">No department head</option>

                  {managers.map((manager) => (
                    <option key={manager._id} value={manager._id}>
                      {manager.firstName} {manager.lastName}
                    </option>
                  ))}
                </select>

                {managersQuery.isError && (
                  <p className="mt-1 text-xs text-red-600">
                    Couldn't load Managers. Please refresh and try again.
                  </p>
                )}

                {!managersQuery.isPending &&
                  !managersQuery.isError &&
                  managers.length === 0 && (
                    <p className="mt-1 text-xs text-slate-500">
                      No active Managers available.
                    </p>
                  )}
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </Button>

                <Button type="submit" disabled={saving}>
                  {saving
                    ? 'Saving...'
                    : editingDepartment
                      ? 'Save changes'
                      : 'Create department'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

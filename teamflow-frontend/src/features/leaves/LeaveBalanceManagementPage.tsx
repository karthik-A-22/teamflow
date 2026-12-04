
import { useMemo, useState } from 'react';
import { Users, Wallet } from 'lucide-react';

import { Card, CardContent } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

import { useEmployees } from '../employees/useEmployees';
import { useEmployeeBalances } from '../../hooks/useLeaves';

import AdjustLeaveBalanceModal from './AdjustLeaveBalanceModal';
import LeaveBalanceHistory from './LeaveBalanceHistory';

import type { EmployeeQuery, Employee } from '../../types/employees.types';
import type { LeaveBalance } from '../../types/leaves.types';

function EmployeeBalanceDetails({ employee }: { employee: Employee }) {
  const currentYear = new Date().getFullYear();

  const {
    data: balances = [],
    isLoading,
    isError,
  } = useEmployeeBalances(employee._id, currentYear);

  const [selectedBalance, setSelectedBalance] =
    useState<LeaveBalance | null>(null);

  return (
    <>
      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-900">
                {employee.firstName} {employee.lastName}
              </h3>
              <p className="text-sm text-slate-500">{employee.email}</p>
            </div>

            <Badge variant="info">{currentYear}</Badge>
          </div>

          {isLoading && (
            <p className="text-sm text-slate-500">
              Loading leave balances...
            </p>
          )}

          {isError && (
            <p className="text-sm text-red-600">
              Unable to load this employee's balances.
            </p>
          )}

          {!isLoading && !isError && balances.length === 0 && (
            <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
              No leave balances found for this employee.
            </p>
          )}

          {balances.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {balances.map((balance) => (
                <div
                  key={balance._id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <p className="text-sm font-medium text-slate-600">
                    {balance.leaveType}
                  </p>

                  <p className="mt-2 text-2xl font-semibold text-slate-900">
                    {balance.available}
                    <span className="ml-1 text-sm font-normal text-slate-500">
                      available
                    </span>
                  </p>

                  <div className="mt-3 space-y-1 text-xs text-slate-500">
                    <p>Allocated: {balance.allocated}</p>
                    <p>Carry forward: {balance.carryForward}</p>
                    <p>Adjusted: {balance.adjusted}</p>
                    <p>Used: {balance.used}</p>
                    <p>Pending: {balance.pending}</p>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-4 w-full"
                    onClick={() => setSelectedBalance(balance)}
                  >
                    Adjust Balance
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <LeaveBalanceHistory employeeId={employee._id} />

      {selectedBalance && (
        <AdjustLeaveBalanceModal
          employeeId={employee._id}
          balance={selectedBalance}
          onClose={() => setSelectedBalance(null)}
        />
      )}
    </>
  );
}

export default function LeaveBalanceManagementPage() {
  const [search, setSearch] = useState('');

  const [selectedEmployee, setSelectedEmployee] =
    useState<Employee | null>(null);

  const query = useMemo<EmployeeQuery>(
    () => ({
      page: 1,
      limit: 50,
      search: search.trim() || undefined,
      status: 'ACTIVE',
      sortBy: 'firstName',
      sortOrder: 'asc',
    }),
    [search],
  );

  const {
    data,
    isLoading,
    isError,
  } = useEmployees(query);

  const employees = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Leave Balance Management
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View employee leave balances and manage balance adjustments.
        </p>
      </div>

      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-slate-500" />

            <h2 className="font-semibold text-slate-900">
              Select an employee
            </h2>
          </div>

          <Input
            placeholder="Search employees by name or email..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setSelectedEmployee(null);
            }}
          />

          {isLoading && (
            <p className="text-sm text-slate-500">
              Loading employees...
            </p>
          )}

          {isError && (
            <p className="text-sm text-red-600">
              Unable to load employees.
            </p>
          )}

          {!isLoading && !isError && employees.length === 0 && (
            <p className="text-sm text-slate-500">
              No employees found.
            </p>
          )}

          {employees.length > 0 && (
            <div className="max-h-64 space-y-2 overflow-y-auto">
              {employees.map((employee) => {
                const isSelected =
                  selectedEmployee?._id === employee._id;

                return (
                  <button
                    key={employee._id}
                    type="button"
                    onClick={() => setSelectedEmployee(employee)}
                    className={`flex w-full items-center justify-between rounded-lg border p-3 text-left transition ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {employee.firstName} {employee.lastName}
                      </p>

                      <p className="text-xs text-slate-500">
                        {employee.email}
                      </p>
                    </div>

                    <Badge variant={isSelected ? 'info' : 'neutral'}>
                      {isSelected ? 'Selected' : 'View'}
                    </Badge>
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {selectedEmployee ? (
        <EmployeeBalanceDetails
          employee={selectedEmployee}
        />
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
            <Wallet className="h-10 w-10 text-slate-400" />

            <h2 className="font-semibold text-slate-900">
              No employee selected
            </h2>

            <p className="text-sm text-slate-500">
              Select an employee above to view their leave balances.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

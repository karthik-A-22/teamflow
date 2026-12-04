
import { CalendarDays, RefreshCw, Wallet } from 'lucide-react';

import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useMyBalances } from '../../hooks/useLeaves';
import type { LeaveType } from '../../types/leaves.types';

const leaveLabels: Record<LeaveType, string> = {
  CASUAL: 'Casual Leave',
  SICK: 'Sick Leave',
  EARNED: 'Earned Leave',
  UNPAID: 'Unpaid Leave',
};

function BalanceCard({
  leaveType,
  allocated,
  carryForward,
  used,
  pending,
  adjusted,
  available,
}: {
  leaveType: LeaveType;
  allocated: number;
  carryForward: number;
  used: number;
  pending: number;
  adjusted: number;
  available: number;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-900">
          {leaveLabels[leaveType]}
        </h3>
        <Badge variant="info">Annual balance</Badge>
      </div>

      <p className="mt-5 text-3xl font-bold text-slate-900">
        {available}
        <span className="ml-1 text-sm font-medium text-slate-500">
          days available
        </span>
      </p>

      <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
        <div className="flex justify-between">
          <span className="text-slate-500">Allocated</span>
          <span className="font-medium">{allocated}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Carry forward</span>
          <span className="font-medium">{carryForward}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Adjustments</span>
          <span className="font-medium">{adjusted}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Used</span>
          <span className="font-medium">{used}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Pending</span>
          <span className="font-medium">{pending}</span>
        </div>
      </div>
    </Card>
  );
}

export default function MyLeaveBalancesPage() {
  const currentYear = new Date().getFullYear();
  const balancesQuery = useMyBalances(currentYear);

  const balances = balancesQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Wallet size={16} /> Workspace / Leave Balances
          </div>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            My Leave Balances
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your available, used and pending leave days.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => balancesQuery.refetch()}
          disabled={balancesQuery.isFetching}
        >
          <RefreshCw
            size={16}
            className={balancesQuery.isFetching ? 'animate-spin' : ''}
          />
          Refresh
        </Button>
      </div>

      <Card className="flex items-center gap-3 p-4">
        <CalendarDays className="text-indigo-600" size={20} />
        <div>
          <p className="text-xs text-slate-500">Leave year</p>
          <p className="font-semibold text-slate-900">{currentYear}</p>
        </div>
      </Card>

      {balancesQuery.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-64 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : balancesQuery.isError ? (
        <Card className="p-8 text-center">
          <p className="font-semibold text-slate-900">
            Could not load leave balances
          </p>
          <Button className="mt-4" onClick={() => balancesQuery.refetch()}>
            Try again
          </Button>
        </Card>
      ) : balances.length === 0 ? (
        <Card className="p-10 text-center">
          <Wallet className="mx-auto text-slate-400" size={32} />
          <h3 className="mt-3 font-semibold text-slate-900">
            No leave balances found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Your leave balances have not been initialized for {currentYear}.
            Please contact HR.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {balances.map((balance) => (
            <BalanceCard key={balance._id} {...balance} />
          ))}
        </div>
      )}
    </div>
  );
}

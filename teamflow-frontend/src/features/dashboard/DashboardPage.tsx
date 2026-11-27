
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  FileText,
  RefreshCw,
  ArrowRight,
  Wallet,
} from 'lucide-react';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../../components/ui/Card';

import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

import { useAuth } from '../auth/AuthContext';

import {
  useMyLeaveRequests,
  useMyBalances,
  useHolidays,
} from '../../hooks/useLeaves';

import {
  formatDateRange,
  leaveTypeLabels,
  statusLabels,
  statusVariants,
  todayUtc,
} from '../../utils/leaves.utils';

import type {
  LeaveRequest,
  LeaveBalance,
} from '../../types/leaves.types';

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
  iconColor: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              {title}
            </p>

            <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              {value}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              {description}
            </p>
          </div>

          <div className={`rounded-lg p-3 ${iconColor}`}>
            <Icon size={21} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function LeaveBalanceOverview({
  balances,
}: {
  balances: LeaveBalance[];
}) {
  if (balances.length === 0) {
    return (
      <div className="py-10 text-center">
        <Wallet className="mx-auto h-8 w-8 text-slate-300" />
        <p className="mt-3 text-sm font-medium text-slate-700">
          No leave balances found
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Contact HR if you think your balances are missing.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {balances.map((balance) => {
        const total = Math.max(0, balance.total);
        const available = Math.max(0, balance.available);

        const usedOrReserved = Math.max(0, total - available);

        const percentage =
          total > 0
            ? Math.min(100, (usedOrReserved / total) * 100)
            : 0;

        return (
          <div key={balance._id}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-800">
                  {leaveTypeLabels[balance.leaveType]}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {usedOrReserved} of {total} days used or reserved
                </p>
              </div>

              <div className="text-right">
                <p className="text-sm font-semibold text-slate-900">
                  {balance.available}
                </p>
                <p className="text-xs text-slate-500">
                  Available
                </p>
              </div>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function RecentRequests({
  requests,
}: {
  requests: LeaveRequest[];
}) {
  if (requests.length === 0) {
    return (
      <div className="px-5 py-12 text-center">
        <FileText className="mx-auto h-8 w-8 text-slate-300" />

        <p className="mt-3 text-sm font-medium text-slate-700">
          No leave requests yet
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Your leave applications will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-3 font-medium">Leave type</th>
            <th className="px-5 py-3 font-medium">Dates</th>
            <th className="px-5 py-3 font-medium">Duration</th>
            <th className="px-5 py-3 font-medium">Status</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {requests.map((request) => (
            <tr
              key={request._id}
              className="transition-colors hover:bg-slate-50"
            >
              <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-800">
                {leaveTypeLabels[request.leaveType]}
              </td>

              <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                {formatDateRange(
                  request.startDate,
                  request.endDate,
                )}
              </td>

              <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                {request.totalDays} days
              </td>

              <td className="whitespace-nowrap px-5 py-4">
                <Badge variant={statusVariants[request.status]}>
                  {statusLabels[request.status]}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-12 w-72 rounded-lg bg-slate-200" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 rounded-xl bg-slate-200"
          />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="h-72 rounded-xl bg-slate-200" />
        <div className="h-72 rounded-xl bg-slate-200" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const currentYear = new Date().getUTCFullYear();
  const today = todayUtc();

  const requestsQuery = useMyLeaveRequests();
  const balancesQuery = useMyBalances(currentYear);

  const holidaysQuery = useHolidays(
    `${currentYear}-01-01`,
    `${currentYear + 1}-12-31`,
    true,
  );

  const requests = requestsQuery.data ?? [];
  const balances = balancesQuery.data ?? [];
  const holidays = holidaysQuery.data ?? [];

  const isLoading =
    requestsQuery.isLoading ||
    balancesQuery.isLoading ||
    holidaysQuery.isLoading;

  const hasError =
    requestsQuery.isError ||
    balancesQuery.isError ||
    holidaysQuery.isError;

  const summary = useMemo(() => {
    const pending = requests.filter(
      (request) => request.status === 'PENDING',
    ).length;

    const approvedDays = requests
      .filter((request) => request.status === 'APPROVED')
      .reduce((sum, request) => sum + request.totalDays, 0);

    const availableDays = balances.reduce(
      (sum, balance) => sum + balance.available,
      0,
    );

    return {
      pending,
      approvedDays,
      availableDays,
      totalRequests: requests.length,
    };
  }, [requests, balances]);

  const recentRequests = useMemo(
    () =>
      [...requests]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime(),
        )
        .slice(0, 5),
    [requests],
  );

  const upcomingHolidays = useMemo(
    () =>
      holidays
        .filter((holiday) => holiday.date.slice(0, 10) >= today)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 5),
    [holidays, today],
  );

  const handleRefresh = () => {
    void requestsQuery.refetch();
    void balancesQuery.refetch();
    void holidaysQuery.refetch();
  };

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (hasError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center py-12 text-center">
          <RefreshCw className="h-9 w-9 text-slate-400" />

          <h2 className="mt-4 font-semibold text-slate-900">
            Unable to load dashboard
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            We couldn't retrieve your latest leave information.
          </p>

          <Button
            className="mt-5"
            onClick={handleRefresh}
          >
            <RefreshCw size={16} />
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  const firstName = user?.firstName ?? 'there';

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Good day, {firstName} 👋
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Here's an overview of your leave activity.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={handleRefresh}
          >
            <RefreshCw size={16} />
            Refresh
          </Button>

          {(user?.role === 'EMPLOYEE' ||
            user?.role === 'MANAGER') && (
            <Button onClick={() => navigate('/leaves')}>
              <CalendarDays size={17} />
              Apply for Leave
            </Button>
          )}
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Available Balance"
          value={`${summary.availableDays} days`}
          description="Across all leave types"
          icon={CalendarDays}
          iconColor="bg-indigo-50 text-indigo-600"
        />

        <StatCard
          title="Pending Requests"
          value={summary.pending}
          description="Awaiting approval"
          icon={Clock3}
          iconColor="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Approved Leave"
          value={`${summary.approvedDays} days`}
          description="Total approved days"
          icon={CheckCircle2}
          iconColor="bg-green-50 text-green-600"
        />

        <StatCard
          title="Total Requests"
          value={summary.totalRequests}
          description="All submitted requests"
          icon={FileText}
          iconColor="bg-blue-50 text-blue-600"
        />
      </div>

      {/* Leave balance and holidays */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>My Leave Balance</CardTitle>
            <p className="text-sm text-slate-500">
              Your remaining leave days for {currentYear}
            </p>
          </CardHeader>

          <CardContent>
            <LeaveBalanceOverview balances={balances} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Holidays</CardTitle>
            <p className="text-sm text-slate-500">
              Upcoming holidays in your organization
            </p>
          </CardHeader>

          <CardContent>
            {upcomingHolidays.length === 0 ? (
              <div className="py-10 text-center">
                <CalendarDays className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-3 text-sm text-slate-500">
                  No upcoming holidays found.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {upcomingHolidays.map((holiday) => (
                  <div
                    key={holiday._id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        {holiday.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {holiday.type === 'PUBLIC'
                          ? 'Public holiday'
                          : 'Optional holiday'}
                      </p>
                    </div>

                    <span className="whitespace-nowrap text-sm font-medium text-slate-600">
                      {new Date(holiday.date).toLocaleDateString(
                        'en-IN',
                        {
                          day: '2-digit',
                          month: 'short',
                          timeZone: 'UTC',
                        },
                      )}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent requests */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Leave Requests</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Your latest leave applications
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/leaves')}
          >
            View all
            <ArrowRight size={15} />
          </Button>
        </CardHeader>

        <CardContent className="p-0">
          <RecentRequests requests={recentRequests} />
        </CardContent>
      </Card>
    </div>
  );
}

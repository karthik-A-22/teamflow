
import { useMemo, type ElementType } from "react";
import {
  Building2,
  Users,
  UserRound,
  RefreshCw,
  ShieldAlert,
  Activity,
} from "lucide-react";

import {
  useOrganizations,
  usePlatformStats,
} from "../../hooks/useOrganizations";

import type {
  Organization,
} from "../../types/organizations.types";

interface StatCardProps {
  title: string;
  value: number;
  description: string;
  icon: ElementType;
  iconStyle: string;
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconStyle,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value.toLocaleString("en-IN")}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            {description}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${iconStyle}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function getGrowth(current: number, previous: number) {
  if (previous === 0) {
    return current > 0 ? "New registrations this month" : "No registrations yet";
  }

  const percentage = ((current - previous) / previous) * 100;

  if (percentage > 0) {
    return `↑ ${percentage.toFixed(1)}% compared with last month`;
  }

  if (percentage < 0) {
    return `↓ ${Math.abs(percentage).toFixed(1)}% compared with last month`;
  }

  return "Same as last month";
}

function TrendChart({
  title,
  description,
  data,
}: {
  title: string;
  description: string;
  data: {
    month: string;
    year: number;
    count: number;
  }[];
}) {
  const maxValue = Math.max(...data.map((item) => item.count), 1);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-6">
        <h2 className="font-semibold text-slate-900">
          {title}
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          {description}
        </p>
      </div>

      <div className="flex h-48 items-end gap-3 sm:gap-5">
        {data.map((item, index) => {
          const height =
            item.count === 0
              ? 3
              : Math.max((item.count / maxValue) * 100, 5);

          return (
            <div
              key={`${item.year}-${item.month}`}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
            >
              <span className="mb-2 text-xs font-semibold text-slate-600">
                {item.count}
              </span>

              <div className="flex h-full w-full items-end">
                <div
                  className={`w-full rounded-t-md transition-all ${
                    index === data.length - 1
                      ? "bg-indigo-600"
                      : "bg-indigo-200"
                  }`}
                  style={{ height: `${height}%` }}
                  title={`${item.month} ${item.year}: ${item.count}`}
                />
              </div>

              <span className="mt-3 text-[11px] text-slate-500">
                {item.month}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OrganizationHealth({
  active,
  inactive,
  suspended,
  total,
}: {
  active: number;
  inactive: number;
  suspended: number;
  total: number;
}) {
  const statuses = [
    {
      label: "Active",
      count: active,
      color: "bg-emerald-500",
      text: "text-emerald-700",
    },
    {
      label: "Inactive",
      count: inactive,
      color: "bg-amber-500",
      text: "text-amber-700",
    },
    {
      label: "Suspended",
      count: suspended,
      color: "bg-red-500",
      text: "text-red-700",
    },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-6">
        <h2 className="font-semibold text-slate-900">
          Organization Health
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Distribution by current organization status
        </p>
      </div>

      <div className="mb-6 flex h-3 overflow-hidden rounded-full bg-slate-100">
        {statuses.map((status) => (
          <div
            key={status.label}
            className={status.color}
            style={{
              width: `${total > 0 ? (status.count / total) * 100 : 0}%`,
            }}
          />
        ))}
      </div>

      <div className="space-y-5">
        {statuses.map((status) => (
          <div
            key={status.label}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <span className={`h-2.5 w-2.5 rounded-full ${status.color}`} />

              <span className="text-sm text-slate-600">
                {status.label}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-slate-900">
                {status.count}
              </span>

              <span className={`text-xs ${status.text}`}>
                {total > 0
                  ? `${((status.count / total) * 100).toFixed(1)}%`
                  : "0%"}
              </span>
            </div>
          </div>
        ))}
      </div>

      {total === 0 && (
        <p className="mt-5 text-center text-sm text-slate-400">
          No organizations registered yet.
        </p>
      )}
    </div>
  );
}

function RecentRegistrations({
  organizations,
  isLoading,
}: {
  organizations: Organization[];
  isLoading: boolean;
}) {
  const recentOrganizations = useMemo(
    () =>
      [...organizations]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime(),
        )
        .slice(0, 5),
    [organizations],
  );

  function formatDate(date: string) {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="font-semibold text-slate-900">
          Recent Registrations
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Latest organizations registered on TeamFlow
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4 p-5">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-12 animate-pulse rounded-lg bg-slate-100"
            />
          ))}
        </div>
      ) : recentOrganizations.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <Building2 className="mx-auto h-8 w-8 text-slate-300" />

          <p className="mt-3 text-sm text-slate-500">
            No registrations yet.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {recentOrganizations.map((organization) => (
            <div
              key={organization._id}
              className="flex items-center justify-between gap-3 px-5 py-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <Building2 size={18} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {organization.name}
                  </p>

                  <p className="truncate text-xs text-slate-500">
                    {organization.domain}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                    organization.status === "ACTIVE"
                      ? "bg-emerald-50 text-emerald-700"
                      : organization.status === "SUSPENDED"
                        ? "bg-red-50 text-red-700"
                        : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {organization.status}
                </span>

                <p className="mt-1 text-[11px] text-slate-400">
                  {formatDate(organization.createdAt)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SuperAdminDashboard() {
  const {
    data: organizations = [],
    isLoading: organizationsLoading,
    isError: organizationsError,
    refetch: refetchOrganizations,
  } = useOrganizations();

  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
    refetch: refetchStats,
  } = usePlatformStats();

  const isLoading = statsLoading;
  const isError = statsError;

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 rounded-lg bg-slate-200" />

        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-32 rounded-xl bg-slate-200"
            />
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="h-72 rounded-xl bg-slate-200" />
          <div className="h-72 rounded-xl bg-slate-200" />
        </div>
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
        <ShieldAlert className="mx-auto h-9 w-9 text-red-500" />

        <h2 className="mt-3 font-semibold text-slate-900">
          Unable to load platform analytics
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Please check your connection and try again.
        </p>

        <button
          onClick={() => void refetchStats()}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Platform Overview
            </h1>

            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">
              SUPER ADMIN
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Platform-wide organization and user analytics.
          </p>
        </div>

        <button
          onClick={() => {
            void refetchStats();
            void refetchOrganizations();
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh analytics
        </button>
      </div>

      {/* Platform KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Organizations"
          value={stats.organizations.total}
          description={getGrowth(
            stats.organizations.createdThisMonth,
            stats.organizations.createdPreviousMonth,
          )}
          icon={Building2}
          iconStyle="bg-indigo-50 text-indigo-600"
        />

        <StatCard
          title="Total Users"
          value={stats.users.total}
          description={getGrowth(
            stats.users.createdThisMonth,
            stats.users.createdPreviousMonth,
          )}
          icon={Users}
          iconStyle="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Employees"
          value={stats.users.employees}
          description="Employee accounts across organizations"
          icon={UserRound}
          iconStyle="bg-amber-50 text-amber-600"
        />
      </section>

      {/* Registration Trends */}
      <section className="grid gap-5 xl:grid-cols-2">
        <TrendChart
          title="Organization Growth"
          description="New organization registrations over the last six months"
          data={stats.registrationTrend}
        />

        <TrendChart
          title="User Growth"
          description="New user registrations over the last six months"
          data={stats.userRegistrationTrend}
        />
      </section>

      {/* Organization Health + Recent Registrations */}
      <section className="grid gap-5 xl:grid-cols-2">
        <OrganizationHealth
          total={stats.organizations.total}
          active={stats.organizations.active}
          inactive={stats.organizations.inactive}
          suspended={stats.organizations.suspended}
        />

        {organizationsError ? (
          <div className="rounded-xl border border-red-200 bg-white p-6">
            <Activity className="mb-3 text-red-500" />

            <p className="text-sm font-medium text-slate-800">
              Unable to load recent registrations.
            </p>

            <button
              onClick={() => void refetchOrganizations()}
              className="mt-3 text-sm font-medium text-indigo-600"
            >
              Retry
            </button>
          </div>
        ) : (
          <RecentRegistrations
            organizations={organizations}
            isLoading={organizationsLoading}
          />
        )}
      </section>
    </div>
  );
}

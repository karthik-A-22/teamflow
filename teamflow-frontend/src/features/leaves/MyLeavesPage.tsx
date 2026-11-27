import { lazy, Suspense, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarX2,
  Clock3,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Plus, // ← add
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";

import { useAuth } from "../auth/AuthContext";
import {
  useCancelLeaveRequest,
  useMyLeaveRequests,
} from "../../hooks/useLeaves";
import type { LeaveRequest, LeaveStatus } from "../../types/leaves.types";
import {
  formatDate,
  formatDateRange,
  leaveTypeLabels,
  statusLabels,
  statusVariants,
} from "../../utils/leaves.utils";

type Filter = "ALL" | LeaveStatus;

const filters: Filter[] = [
  "ALL",
  "PENDING",
  "APPROVED",
  "REJECTED",
  "CANCELLED",
];

export default function MyLeavesPage() {
  const { user } = useAuth();
  const { data, isLoading, isError, refetch, isFetching } =
    useMyLeaveRequests();
  const cancelMutation = useCancelLeaveRequest();

  const [filter, setFilter] = useState<Filter>("ALL");
  const [toCancel, setToCancel] = useState<LeaveRequest | null>(null);
  const [applyOpen, setApplyOpen] = useState(false);

  const requests = data ?? [];

  // Backend allows only EMPLOYEE and MANAGER to cancel.
  const canCancel = user?.role === "EMPLOYEE" || user?.role === "MANAGER";

  // Backend allows only EMPLOYEE and MANAGER to apply (same as cancel).
  const canApply = canCancel;

  const counts = useMemo(() => {
    const result: Record<Filter, number> = {
      ALL: requests.length,
      PENDING: 0,
      APPROVED: 0,
      REJECTED: 0,
      CANCELLED: 0,
    };
    for (const r of requests) result[r.status] += 1;
    return result;
  }, [requests]);

  const approvedDays = useMemo(
    () =>
      requests
        .filter((r) => r.status === "APPROVED")
        .reduce((sum, r) => sum + r.totalDays, 0),
    [requests],
  );

  const visible = useMemo(
    () =>
      filter === "ALL" ? requests : requests.filter((r) => r.status === filter),
    [requests, filter],
  );

  function confirmCancel() {
    if (!toCancel) return;
    cancelMutation.mutate(toCancel._id, {
      onSettled: () => setToCancel(null),
    });
  }

  const loadApplyModal = () =>
    import("./ApplyLeaveModal").then((m) => ({ default: m.ApplyLeaveModal }));
  const ApplyLeaveModal = lazy(loadApplyModal);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Leaves
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track the status of your leave requests.
          </p>
        </div>

        {canApply && (
          <Button
            onClick={() => setApplyOpen(true)}
            onPointerEnter={() => void loadApplyModal()}
            onFocus={() => void loadApplyModal()}
          >
            Apply for leave
          </Button>
        )}
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Pending"
          value={counts.PENDING}
          icon={Clock3}
          color="bg-amber-50 text-amber-600"
        />
        <SummaryCard
          title="Approved"
          value={counts.APPROVED}
          icon={CheckCircle2}
          color="bg-green-50 text-green-600"
        />
        <SummaryCard
          title="Rejected"
          value={counts.REJECTED}
          icon={XCircle}
          color="bg-red-50 text-red-600"
        />
        <SummaryCard
          title="Approved days"
          value={approvedDays}
          icon={CheckCircle2}
          color="bg-indigo-50 text-indigo-600"
        />
      </div>

      <Card>
        <CardHeader className="gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Leave history</CardTitle>
            <CardDescription>Most recent requests first.</CardDescription>
          </div>

          <div
            role="tablist"
            aria-label="Filter by status"
            className="flex flex-wrap gap-1.5"
          >
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={[
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                  filter === f
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100",
                ].join(" ")}
              >
                {f === "ALL" ? "All" : statusLabels[f]}
                <span className="ml-1.5 text-slate-400">{counts[f]}</span>
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <TableSkeleton />
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <AlertCircle className="h-8 w-8 text-red-500" />
              <p className="text-sm text-slate-600">
                We couldn't load your leave requests.
              </p>
              <Button
                variant="outline"
                size="sm"
                loading={isFetching}
                onClick={() => refetch()}
              >
                <RefreshCw size={14} />
                Try again
              </Button>
            </div>
          ) : visible.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <CalendarX2 className="h-8 w-8 text-slate-300" />
              <p className="text-sm font-medium text-slate-700">
                {requests.length === 0
                  ? "No leave requests yet"
                  : "No requests match this filter"}
              </p>
              <p className="text-sm text-slate-500">
                {requests.length === 0
                  ? "Requests you submit will appear here."
                  : "Try selecting a different status."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                    <th className="py-3 pr-4 font-medium">Type</th>
                    <th className="py-3 pr-4 font-medium">Dates</th>
                    <th className="py-3 pr-4 font-medium">Days</th>
                    <th className="py-3 pr-4 font-medium">Reason</th>
                    <th className="py-3 pr-4 font-medium">Status</th>
                    <th className="py-3 pr-4 font-medium">Applied</th>
                    {canCancel && (
                      <th className="py-3 text-right font-medium">
                        <span className="sr-only">Actions</span>
                      </th>
                    )}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {visible.map((r) => (
                    <tr key={r._id} className="align-top">
                      <td className="py-4 pr-4">
                        <p className="font-medium text-slate-900">
                          {leaveTypeLabels[r.leaveType]}
                        </p>
                        <p className="text-xs text-slate-400">
                          {r.isPaid ? "Paid" : "Unpaid"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap py-4 pr-4 text-slate-700">
                        {formatDateRange(r.startDate, r.endDate)}
                      </td>

                      <td className="py-4 pr-4 text-slate-700">
                        {r.totalDays}
                      </td>

                      <td className="max-w-[220px] py-4 pr-4">
                        <p className="truncate text-slate-600" title={r.reason}>
                          {r.reason}
                        </p>
                      </td>

                      <td className="py-4 pr-4">
                        <Badge variant={statusVariants[r.status]}>
                          {statusLabels[r.status]}
                        </Badge>
                        {r.actionComment && (
                          <p
                            className="mt-1 max-w-[180px] truncate text-xs text-slate-500"
                            title={r.actionComment}
                          >
                            “{r.actionComment}”
                          </p>
                        )}
                      </td>

                      <td className="whitespace-nowrap py-4 pr-4 text-slate-500">
                        {formatDate(r.createdAt)}
                      </td>

                      {canCancel && (
                        <td className="py-4 text-right">
                          {r.status === "PENDING" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setToCancel(r)}
                            >
                              Cancel
                            </Button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cancel confirmation */}
      <Modal
        open={toCancel !== null}
        onClose={() => {
          if (!cancelMutation.isPending) setToCancel(null);
        }}
        title="Cancel leave request?"
        description="This can't be undone. Your pending days will be released."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              disabled={cancelMutation.isPending}
              onClick={() => setToCancel(null)}
            >
              Keep request
            </Button>
            <Button
              variant="danger"
              loading={cancelMutation.isPending}
              onClick={confirmCancel}
            >
              Cancel request
            </Button>
          </>
        }
      >
        {toCancel && (
          <div className="rounded-lg bg-slate-50 p-3 text-sm">
            <p className="font-medium text-slate-900">
              {leaveTypeLabels[toCancel.leaveType]} · {toCancel.totalDays}{" "}
              {toCancel.totalDays === 1 ? "day" : "days"}
            </p>
            <p className="text-slate-500">
              {formatDateRange(toCancel.startDate, toCancel.endDate)}
            </p>
          </div>
        )}
      </Modal>

      {/* Apply for leave */}
      {canApply && applyOpen && (
        <Suspense fallback={null}>
          <ApplyLeaveModal open onClose={() => setApplyOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}

function SummaryCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: number;
  icon: typeof Clock3;
  color: string;
}) {
  return (
    <Card>
      <div className="flex items-center justify-between p-5">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
        </div>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg ${color}`}
        >
          <Icon size={20} />
        </div>
      </div>
    </Card>
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />
      ))}
    </div>
  );
}

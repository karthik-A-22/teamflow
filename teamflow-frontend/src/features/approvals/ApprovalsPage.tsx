
import { useMemo, useState } from 'react';
import {
  Search,
  ClipboardList,
  CalendarDays,
  Clock3,
  RefreshCw,
  Eye,
  CheckCircle2,
} from 'lucide-react';

import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';

import {
  useApprovals,
  useApproveLeaveRequest,
  useRejectLeaveRequest,
} from '../../hooks/useApprovals';

import { ApprovalDetailsModal } from './ApprovalDetailsModal';
import { RejectLeaveModal } from './RejectLeaveModal';

import type { ApprovalRequest } from '../../types/approvals.types';
import { useAuth } from '../auth/AuthContext';

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));

const getEmployeeName = (request: ApprovalRequest) => {
  if (typeof request.employeeId === 'string') {
    return 'Employee details unavailable';
  }

  return `${request.employeeId.firstName} ${request.employeeId.lastName}`;
};

const getEmployeeEmail = (request: ApprovalRequest) =>
  typeof request.employeeId === 'string'
    ? ''
    : request.employeeId.email;

export default function ApprovalsPage() {
  const { user } = useAuth();
  const isHrAdmin = user?.role === 'HR_ADMIN';
  const [search, setSearch] = useState('');
  const [selectedRequest, setSelectedRequest] =
    useState<ApprovalRequest | null>(null);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [approveConfirmOpen, setApproveConfirmOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);

  const approvalsQuery = useApprovals();
  const approveMutation = useApproveLeaveRequest();
  const rejectMutation = useRejectLeaveRequest();

  const requests = approvalsQuery.data ?? [];

  const filteredRequests = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return requests;

    return requests.filter((request) => {
      const searchableText = [
        getEmployeeName(request),
        getEmployeeEmail(request),
        request.leaveType,
        request.reason,
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(searchValue);
    });
  }, [requests, search]);

  const openDetails = (request: ApprovalRequest) => {
    setSelectedRequest(request);
    setDetailsOpen(true);
  };

  const closeDetails = () => {
    setDetailsOpen(false);
    setSelectedRequest(null);
  };

  const handleApproveClick = (request: ApprovalRequest) => {
    setSelectedRequest(request);
    setDetailsOpen(false);
    setApproveConfirmOpen(true);
  };

  const handleRejectClick = (request: ApprovalRequest) => {
    setSelectedRequest(request);
    setDetailsOpen(false);
    setRejectOpen(true);
  };

  const handleApprove = () => {
    if (!selectedRequest) return;

    approveMutation.mutate(
      { requestId: selectedRequest._id },
      {
        onSuccess: () => {
          setApproveConfirmOpen(false);
          setDetailsOpen(false);
          setSelectedRequest(null);
        },
      },
    );
  };

  const handleReject = (comment: string) => {
    if (!selectedRequest) return;

    rejectMutation.mutate(
      {
        requestId: selectedRequest._id,
        payload: { comment },
      },
      {
        onSuccess: () => {
          setRejectOpen(false);
          setDetailsOpen(false);
          setSelectedRequest(null);
        },
      },
    );
  };

  const closeApproveConfirmation = () => {
    if (approveMutation.isPending) return;

    setApproveConfirmOpen(false);
    setSelectedRequest(null);
  };

  const closeRejectModal = () => {
    if (rejectMutation.isPending) return;

    setRejectOpen(false);
    setSelectedRequest(null);
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Approval Inbox
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {isHrAdmin
              ? 'Review pending leave requests across your organization.'
              : "Review and manage your team's pending leave requests."}
          </p>
        </div>

        <Button
          variant="outline"
          size="md"
          onClick={() => approvalsQuery.refetch()}
          loading={approvalsQuery.isFetching}
        >
          <RefreshCw size={15} />
          Refresh
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardContent>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Pending requests
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
                {approvalsQuery.isLoading ? "—" : requests.length}
              </h2>

              <div className="rounded-lg bg-amber-50 p-3 text-amber-600">
                <ClipboardList size={22} />
              </div>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Requests awaiting your review
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Total days requested
              </p>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
                {approvalsQuery.isLoading
                  ? "—"
                  : requests.reduce(
                      (total, request) => total + request.totalDays,
                      0,
                    )}
              </h2>

              <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
                <CalendarDays size={22} />
              </div>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Days across all pending requests
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Requests */}
      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Pending leave requests
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {isHrAdmin
                ? 'All pending requests in your organization.'
                : 'Requests assigned to you for approval.'}
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search requests..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        <CardContent>
          {approvalsQuery.isLoading ? (
            <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-slate-500">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
              <p className="text-sm">Loading approval requests...</p>
            </div>
          ) : approvalsQuery.isError ? (
            <div className="flex min-h-56 flex-col items-center justify-center text-center">
              <p className="font-medium text-slate-800">
                Unable to load approval requests
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Please check your connection and try again.
              </p>

              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => approvalsQuery.refetch()}
              >
                <RefreshCw size={14} />
                Try again
              </Button>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="flex min-h-56 flex-col items-center justify-center px-4 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                {search ? <Search size={23} /> : <CheckCircle2 size={25} />}
              </div>

              <h3 className="mt-4 font-semibold text-slate-900">
                {search ? "No matching requests" : "All caught up!"}
              </h3>

              <p className="mt-1 max-w-sm text-sm text-slate-500">
                {search
                  ? "Try changing your search term."
                  : isHrAdmin
                    ? 'There are no pending leave requests in your organization right now.'
                    : 'There are no pending leave requests assigned to you right now.'}
              </p>

              {search && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-2"
                  onClick={() => setSearch("")}
                >
                  Clear search
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[760px] text-left">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      <th className="px-3 py-3">Employee</th>
                      <th className="px-3 py-3">Leave type</th>
                      <th className="px-3 py-3">Duration</th>
                      <th className="px-3 py-3">Days</th>
                      <th className="px-3 py-3">Applied on</th>
                      <th className="px-3 py-3 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredRequests.map((request) => (
                      <tr
                        key={request._id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-3 py-4">
                          <p className="font-medium text-slate-900">
                            {getEmployeeName(request)}
                          </p>

                          <p className="mt-0.5 text-xs text-slate-500">
                            {getEmployeeEmail(request)}
                          </p>
                        </td>

                        <td className="px-3 py-4">
                          <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700">
                            {request.leaveType}
                          </span>
                        </td>

                        <td className="px-3 py-4">
                          <p className="text-sm text-slate-700">
                            {formatDate(request.startDate)}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            to {formatDate(request.endDate)}
                          </p>
                        </td>

                        <td className="px-3 py-4 text-sm font-medium text-slate-700">
                          {request.totalDays}
                        </td>

                        <td className="px-3 py-4 text-sm text-slate-500">
                          {formatDate(request.createdAt)}
                        </td>

                        <td className="px-3 py-4 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openDetails(request)}
                          >
                            <Eye size={14} />
                            Review
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="space-y-3 md:hidden">
                {filteredRequests.map((request) => (
                  <div
                    key={request._id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">
                          {getEmployeeName(request)}
                        </p>

                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {getEmployeeEmail(request)}
                        </p>
                      </div>

                      <span className="shrink-0 rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700">
                        {request.leaveType}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-slate-400">Duration</p>
                        <p className="mt-1 text-sm text-slate-700">
                          {formatDate(request.startDate)}
                        </p>
                        <p className="text-xs text-slate-500">
                          to {formatDate(request.endDate)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">Total days</p>
                        <p className="mt-1 text-sm font-medium text-slate-700">
                          {request.totalDays} days
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Clock3 size={13} />
                        {formatDate(request.createdAt)}
                      </span>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openDetails(request)}
                      >
                        <Eye size={14} />
                        Review
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Request details */}
      <ApprovalDetailsModal
        open={detailsOpen}
        request={selectedRequest}
        onClose={closeDetails}
        onApprove={handleApproveClick}
        onReject={handleRejectClick}
        isApproving={approveMutation.isPending}
      />

      {/* Approval confirmation */}
      <Modal
        open={approveConfirmOpen}
        onClose={closeApproveConfirmation}
        title="Approve leave request?"
        description="Please confirm that you want to approve this request."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={closeApproveConfirmation}
              disabled={approveMutation.isPending}
            >
              Cancel
            </Button>

            <Button onClick={handleApprove} loading={approveMutation.isPending}>
              Confirm approval
            </Button>
          </>
        }
      >
        {selectedRequest && (
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="font-medium text-slate-900">
              {getEmployeeName(selectedRequest)}
            </p>

            <p className="mt-1 text-sm text-slate-600">
              {selectedRequest.leaveType} · {selectedRequest.totalDays}{" "}
              {selectedRequest.totalDays === 1 ? "day" : "days"}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {formatDate(selectedRequest.startDate)} –{" "}
              {formatDate(selectedRequest.endDate)}
            </p>
          </div>
        )}
      </Modal>

      {/* Rejection */}
      <RejectLeaveModal
        open={rejectOpen}
        employeeName={selectedRequest ? getEmployeeName(selectedRequest) : ""}
        onClose={closeRejectModal}
        onSubmit={handleReject}
        isSubmitting={rejectMutation.isPending}
      />
    </div>
  );
}

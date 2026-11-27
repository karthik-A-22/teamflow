import type { ReactNode } from 'react';
import { CalendarDays, Clock3, Mail, UserRound } from 'lucide-react';

import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import type { ApprovalRequest } from '../../types/approvals.types';

interface ApprovalDetailsModalProps {
  open: boolean;
  request: ApprovalRequest | null;
  onClose: () => void;
  onApprove: (request: ApprovalRequest) => void;
  onReject: (request: ApprovalRequest) => void;
  isApproving: boolean;
}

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
    ? '—'
    : request.employeeId.email;

export function ApprovalDetailsModal({
  open,
  request,
  onClose,
  onApprove,
  onReject,
  isApproving,
}: ApprovalDetailsModalProps) {
  if (!request) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Leave request details"
      description="Review the request before taking action."
      size="lg"
      footer={
        <>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isApproving}
          >
            Close
          </Button>

          <Button
            variant="danger"
            onClick={() => onReject(request)}
            disabled={isApproving}
          >
            Reject
          </Button>

          <Button
            onClick={() => onApprove(request)}
            loading={isApproving}
          >
            Approve
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Employee */}
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <UserRound size={20} />
          </div>

          <div className="min-w-0">
            <p className="font-semibold text-slate-900">
              {getEmployeeName(request)}
            </p>

            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500">
              <Mail size={14} />
              {getEmployeeEmail(request)}
            </p>
          </div>
        </div>

        {/* Request information */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-900">
            Request information
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DetailItem label="Leave type">
              <span className="font-medium text-slate-900">
                {request.leaveType}
              </span>
            </DetailItem>

            <DetailItem label="Payment">
              <Badge variant={request.isPaid ? 'success' : 'warning'}>
                {request.isPaid ? 'Paid leave' : 'Unpaid leave'}
              </Badge>
            </DetailItem>

            <DetailItem label="Start date">
              <span className="flex items-center gap-2 text-slate-700">
                <CalendarDays size={15} />
                {formatDate(request.startDate)}
              </span>
            </DetailItem>

            <DetailItem label="End date">
              <span className="flex items-center gap-2 text-slate-700">
                <CalendarDays size={15} />
                {formatDate(request.endDate)}
              </span>
            </DetailItem>

            <DetailItem label="Total duration">
              <span className="flex items-center gap-2 font-medium text-slate-900">
                <Clock3 size={15} />
                {request.totalDays} {request.totalDays === 1 ? 'day' : 'days'}
              </span>
            </DetailItem>

            <DetailItem label="Applied on">
              <span className="text-slate-700">
                {formatDate(request.createdAt)}
              </span>
            </DetailItem>
          </div>
        </div>

        {/* Reason */}
        <div>
          <h3 className="mb-2 text-sm font-semibold text-slate-900">
            Reason for leave
          </h3>

          <p className="whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-3 text-sm leading-6 text-slate-600">
            {request.reason}
          </p>
        </div>
      </div>
    </Modal>
  );
}

interface DetailItemProps {
  label: string;
  children: ReactNode;
}

function DetailItem({ label, children }: DetailItemProps) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <div className="text-sm">{children}</div>
    </div>
  );
}

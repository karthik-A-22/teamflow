import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, Info } from 'lucide-react';

import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';

import {
  applyLeaveSchema,
  type ApplyLeaveFormValues,
} from '../../schema/leaves.schema';
import {
  useCreateLeaveRequest,
  useHolidays,
  useMyBalances,
  useMyLeaveRequests,
} from '../../hooks/useLeaves';
import {
  calculateWorkingDays,
  daysBetween,
  isDateKey,
  isValidRange,
  leaveTypeLabels,
  todayUtc,
} from '../../utils/leaves.utils';
import type { LeavePolicy } from '../../types/leaves.types';
import LeaveCalendar from './LeaveCalendar';

interface ApplyLeaveModalProps {
  open: boolean;
  onClose: () => void;
}

const FORM_ID = 'apply-leave-form';

const fieldClass =
  'w-full rounded-lg border bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50';

function formatKey(key: string): string {
  return new Date(`${key}T00:00:00.000Z`).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

export function ApplyLeaveModal({ open, onClose }: ApplyLeaveModalProps) {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    trigger,
    clearErrors,
    formState: { errors },
  } = useForm<ApplyLeaveFormValues>({
    resolver: zodResolver(applyLeaveSchema),
    defaultValues: { startDate: '', endDate: '', reason: '' },
  });

  const createMutation = useCreateLeaveRequest();
  const myRequestsQuery = useMyLeaveRequests();

  const leaveType = watch('leaveType');
  const startDate = watch('startDate');
  const endDate = watch('endDate');

  const hasStart = isDateKey(startDate);
  const hasEnd = isDateKey(endDate);
  const rangeValid = isValidRange(startDate, endDate);

  // Leave year = year of the start date (same rule as the backend).
  const currentYear = new Date().getUTCFullYear();
  const leaveYear = hasStart ? Number(startDate.slice(0, 4)) : currentYear;

  const balancesQuery = useMyBalances(leaveYear);

  // Holidays for this year and next, loaded once for the calendar.
  const holidaysQuery = useHolidays(
    `${currentYear}-01-01`,
    `${currentYear + 1}-12-31`,
    open,
  );

  const holidayKeys = useMemo(
    () => (holidaysQuery.data ?? []).map((h) => h.date.slice(0, 10)),
    [holidaysQuery.data],
  );

  const occupiedKeys = useMemo(() => {
  const occupied = new Set<string>();

  const requests = myRequestsQuery.data ?? [];

  requests
    .filter(
      (request) =>
        request.status === 'PENDING' ||
        request.status === 'APPROVED',
    )
    .forEach((request) => {
      const start = request.startDate.slice(0, 10);
      const end = request.endDate.slice(0, 10);

      const current = new Date(`${start}T00:00:00.000Z`);
      const last = new Date(`${end}T00:00:00.000Z`);

      while (current <= last) {
        occupied.add(current.toISOString().slice(0, 10));
        current.setUTCDate(current.getUTCDate() + 1);
      }
    });

  return Array.from(occupied);
}, [myRequestsQuery.data]);

  const balances = balancesQuery.data ?? [];
  const selectedBalance = balances.find((b) => b.leaveType === leaveType);
  const policy: LeavePolicy | null =
    selectedBalance && typeof selectedBalance.policyId === 'object'
      ? selectedBalance.policyId
      : null;

  const totalDays = useMemo(() => {
    if (!rangeValid || !holidaysQuery.data) return null;
    return calculateWorkingDays(startDate, endDate, holidayKeys);
  }, [rangeValid, holidaysQuery.data, holidayKeys, startDate, endDate]);

  // Non-blocking hints. The server stays the source of truth.
  const warnings: string[] = [];

  if (totalDays !== null && totalDays > 0) {
    if (
      selectedBalance &&
      policy?.isPaid &&
      totalDays > selectedBalance.available
    ) {
      warnings.push(
        `This exceeds your available balance of ${selectedBalance.available} day(s).`,
      );
    }

    if (policy?.maxConsecutiveDays && totalDays > policy.maxConsecutiveDays) {
      warnings.push(
        `${leaveTypeLabels[leaveType]} allows at most ${policy.maxConsecutiveDays} consecutive days.`,
      );
    }
  }

  if (policy && hasStart) {
    const notice = daysBetween(todayUtc(), startDate);
    if (notice >= 0 && notice < policy.minNoticeDays) {
      warnings.push(
        `${leaveTypeLabels[leaveType]} requires at least ${policy.minNoticeDays} day(s) notice.`,
      );
    }
  }

  const noBalances = !balancesQuery.isLoading && balances.length === 0;
  const dateError = errors.startDate?.message ?? errors.endDate?.message;

  function handleDatesChange(start: string, end: string) {
    setValue('startDate', start, { shouldDirty: true });
    setValue('endDate', end, { shouldDirty: true });

    if (start && end) {
      trigger(['startDate', 'endDate']);
    } else {
      clearErrors(['startDate', 'endDate']);
    }
  }

  function handleClose() {
    if (createMutation.isPending) return;
    reset();
    onClose();
  }

  const onSubmit = handleSubmit((values) => {
    createMutation.mutate(values, {
      onSuccess: () => {
        reset();
        onClose();
      },
    });
  });

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Apply for leave"
      description="Your manager will be notified once you submit."
      size="lg"
      footer={
        <>
          <Button
            variant="outline"
            disabled={createMutation.isPending}
            onClick={handleClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            loading={createMutation.isPending}
            disabled={noBalances}
          >
            Submit request
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={onSubmit} noValidate className="space-y-5">
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_auto]">
          {/* LEFT: type + selection summary */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="leaveType"
                className="block text-sm font-medium text-slate-700"
              >
                Leave type <span className="text-red-500">*</span>
              </label>

              <select
                id="leaveType"
                defaultValue=""
                aria-invalid={Boolean(errors.leaveType)}
                className={`${fieldClass} h-10 ${
                  errors.leaveType ? 'border-red-400' : 'border-slate-300'
                }`}
                {...register('leaveType')}
              >
                <option value="" disabled>
                  {balancesQuery.isLoading ? 'Loading…' : 'Select leave type'}
                </option>
                {balances.map((b) => (
                  <option key={b._id} value={b.leaveType}>
                    {leaveTypeLabels[b.leaveType]}
                  </option>
                ))}
              </select>

              {errors.leaveType && (
                <p className="text-xs text-red-600">
                  {errors.leaveType.message}
                </p>
              )}

              {selectedBalance && (
                <p className="text-xs text-slate-500">
                  Available: {selectedBalance.available} of{' '}
                  {selectedBalance.total} days ({selectedBalance.pending}{' '}
                  pending)
                </p>
              )}

              {noBalances && (
                <p className="flex items-start gap-1.5 text-xs text-amber-700">
                  <Info size={14} className="mt-0.5 shrink-0" />
                  No leave balances found for {leaveYear}. Please contact HR.
                </p>
              )}

              {balancesQuery.isError && (
                <p className="text-xs text-red-600">
                  Couldn't load your leave balances.
                </p>
              )}
            </div>

            {/* Selected dates */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-700">
                  Selected dates <span className="text-red-500">*</span>
                </p>
                {(hasStart || hasEnd) && (
                  <button
                    type="button"
                    onClick={() => handleDatesChange('', '')}
                    className="text-xs font-medium text-indigo-600 hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-lg border border-slate-200 px-3 py-2">
                  <p className="text-xs text-slate-400">From</p>
                  <p className="font-medium text-slate-900">
                    {hasStart ? formatKey(startDate) : '—'}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 px-3 py-2">
                  <p className="text-xs text-slate-400">To</p>
                  <p className="font-medium text-slate-900">
                    {hasEnd ? formatKey(endDate) : '—'}
                  </p>
                </div>
              </div>

              {dateError && <p className="text-xs text-red-600">{dateError}</p>}

              {rangeValid && (
                <div className="rounded-lg bg-indigo-50 px-3 py-2.5 text-sm">
                  {totalDays === null ? (
                    <span className="text-slate-500">
                      Calculating working days…
                    </span>
                  ) : (
                    <span className="text-indigo-900">
                      <strong className="font-semibold">
                        {totalDays} working {totalDays === 1 ? 'day' : 'days'}
                      </strong>{' '}
                    </span>
                  )}
                </div>
              )}

              {holidaysQuery.isError && (
                <p className="text-xs text-slate-500">
                  Couldn't load holidays. The final count is calculated on
                  submit.
                </p>
              )}
            </div>
          </div>

          {/* RIGHT: calendar, always visible */}
          <div className="flex flex-col items-center self-start rounded-xl border border-slate-200 p-2">
          <LeaveCalendar
            start={startDate}
            end={endDate}
            holidayKeys={holidayKeys}
            occupiedKeys={occupiedKeys}
            onChange={handleDatesChange}
          />
          </div>
        </div>

        {/* Reason */}
        <div className="space-y-1.5">
          <label
            htmlFor="reason"
            className="block text-sm font-medium text-slate-700"
          >
            Reason <span className="text-red-500">*</span>
          </label>
          <textarea
            id="reason"
            rows={3}
            maxLength={1000}
            placeholder="Briefly describe why you need this leave"
            aria-invalid={Boolean(errors.reason)}
            className={`${fieldClass} py-2.5 ${
              errors.reason ? 'border-red-400' : 'border-slate-300'
            }`}
            {...register('reason')}
          />
          {errors.reason && (
            <p className="text-xs text-red-600">{errors.reason.message}</p>
          )}
        </div>

        {warnings.length > 0 && (
          <div
            role="alert"
            className="flex gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800"
          >
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <ul className="space-y-1">
              {warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        )}
      </form>
    </Modal>
  );
}
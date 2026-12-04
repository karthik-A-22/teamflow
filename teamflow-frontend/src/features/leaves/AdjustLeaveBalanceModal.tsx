
import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';

import { Button } from '../../components/ui/Button';
import { useAdjustLeaveBalance } from '../../hooks/useLeaves';

import type { LeaveBalance } from '../../types/leaves.types';

interface AdjustLeaveBalanceModalProps {
  employeeId: string;
  balance: LeaveBalance;
  onClose: () => void;
}

export default function AdjustLeaveBalanceModal({
  employeeId,
  balance,
  onClose,
}: AdjustLeaveBalanceModalProps) {
  const [adjustment, setAdjustment] = useState('');
  const [reason, setReason] = useState('');

  const adjustMutation = useAdjustLeaveBalance();

  const numericAdjustment = Number(adjustment);
  const isValid =
    adjustment.trim() !== '' &&
    Number.isInteger(numericAdjustment) &&
    numericAdjustment !== 0 &&
    numericAdjustment >= -365 &&
    numericAdjustment <= 365 &&
    reason.trim().length >= 5;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isValid) return;

    try {
      await adjustMutation.mutateAsync({
        employeeId,
        balanceId: balance._id,
        adjustment: numericAdjustment,
        reason: reason.trim(),
      });

      onClose();
    } catch {
      // The mutation hook displays the error notification.
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 p-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Adjust Leave Balance
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {balance.leaveType} · {balance.leaveYear}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Current available balance</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {balance.available} days
            </p>
          </div>

          <div>
            <label
              htmlFor="adjustment"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Adjustment (days)
            </label>

            <input
              id="adjustment"
              type="number"
              step="1"
              min="-365"
              max="365"
              value={adjustment}
              onChange={(event) => setAdjustment(event.target.value)}
              placeholder="Example: 2 or -1"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            />

            <p className="mt-1 text-xs text-slate-500">
              Use a positive number to add days and a negative number to deduct
              days.
            </p>
          </div>

          <div>
            <label
              htmlFor="reason"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Reason
            </label>

            <textarea
              id="reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Explain why this adjustment is required..."
              rows={3}
              maxLength={250}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            />

            <p className="mt-1 text-right text-xs text-slate-400">
              {reason.length}/250
            </p>
          </div>

          {isValid && (
            <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
              New available balance: {balance.available + numericAdjustment}{' '}
              days
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={adjustMutation.isPending}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={!isValid || adjustMutation.isPending}
            >
              {adjustMutation.isPending ? 'Saving...' : 'Save Adjustment'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

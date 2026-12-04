
import { useEffect, useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import type {
  CreateLeavePolicyPayload,
  LeavePolicy,
  LeaveType,
} from '../../types/leaves.types';

interface LeavePolicyModalProps {
  open: boolean;
  policy: LeavePolicy | null;
  isPending: boolean;
  onClose: () => void;
  onSave: (payload: CreateLeavePolicyPayload) => void;
}

const initialValues: CreateLeavePolicyPayload = {
  leaveType: 'CASUAL',
  annualAllowance: 12,
  isPaid: true,
  carryForward: false,
  maxCarryForwardDays: 0,
  maxConsecutiveDays: 0,
  requiresAttachment: false,
  minNoticeDays: 0,
};

const leaveTypes: { value: LeaveType; label: string }[] = [
  { value: 'CASUAL', label: 'Casual Leave' },
  { value: 'SICK', label: 'Sick Leave' },
  { value: 'EARNED', label: 'Earned Leave' },
  { value: 'UNPAID', label: 'Unpaid Leave' },
];

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100';

const labelClass = 'mb-1.5 block text-sm font-medium text-slate-700';

export default function LeavePolicyModal({
  open,
  policy,
  isPending,
  onClose,
  onSave,
}: LeavePolicyModalProps) {
  const [form, setForm] = useState<CreateLeavePolicyPayload>(initialValues);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;

    if (policy) {
      setForm({
        leaveType: policy.leaveType,
        annualAllowance: policy.annualAllowance,
        isPaid: policy.isPaid,
        carryForward: policy.carryForward,
        maxCarryForwardDays: policy.maxCarryForwardDays,
        maxConsecutiveDays: policy.maxConsecutiveDays,
        requiresAttachment: policy.requiresAttachment,
        minNoticeDays: policy.minNoticeDays,
      });
    } else {
      setForm(initialValues);
    }

    setError('');
  }, [open, policy]);

  function update<K extends keyof CreateLeavePolicyPayload>(
    key: K,
    value: CreateLeavePolicyPayload[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (form.annualAllowance < 0) {
      setError('Annual allowance cannot be negative.');
      return;
    }

    if (
      form.maxCarryForwardDays < 0 ||
      form.maxConsecutiveDays < 0 ||
      form.minNoticeDays < 0
    ) {
      setError('Policy limits cannot be negative.');
      return;
    }

    if (!form.carryForward && form.maxCarryForwardDays > 0) {
      setError('Enable carry-forward to configure its limit.');
      return;
    }

    if (form.maxCarryForwardDays > form.annualAllowance) {
      setError('Carry-forward limit cannot exceed annual allowance.');
      return;
    }

    onSave(form);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={policy ? 'Edit leave policy' : 'Create leave policy'}
      description="Configure leave entitlement and application rules for your organization."
      size="lg"
      footer={
        <>
          <Button
            variant="outline"
            disabled={isPending}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="leave-policy-form"
            loading={isPending}
          >
            {policy ? 'Save changes' : 'Create policy'}
          </Button>
        </>
      }
    >
      <form
        id="leave-policy-form"
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div>
          <label className={labelClass}>Leave type</label>
          <select
            className={inputClass}
            value={form.leaveType}
            disabled={Boolean(policy)}
            onChange={(e) =>
              update('leaveType', e.target.value as LeaveType)
            }
          >
            {leaveTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          {policy && (
            <p className="mt-1 text-xs text-slate-500">
              Leave type cannot be changed after creation.
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Annual allowance (days)</label>
            <input
              type="number"
              min="0"
              step="0.5"
              required
              className={inputClass}
              value={form.annualAllowance}
              onChange={(e) =>
                update('annualAllowance', Number(e.target.value))
              }
            />
          </div>

          <div>
            <label className={labelClass}>Minimum notice (days)</label>
            <input
              type="number"
              min="0"
              required
              className={inputClass}
              value={form.minNoticeDays}
              onChange={(e) =>
                update('minNoticeDays', Number(e.target.value))
              }
            />
          </div>

          <div>
            <label className={labelClass}>Maximum consecutive days</label>
            <input
              type="number"
              min="0"
              required
              className={inputClass}
              value={form.maxConsecutiveDays}
              onChange={(e) =>
                update('maxConsecutiveDays', Number(e.target.value))
              }
            />
            <p className="mt-1 text-xs text-slate-500">
              0 means no configured limit.
            </p>
          </div>

          <div>
            <label className={labelClass}>Maximum carry-forward days</label>
            <input
              type="number"
              min="0"
              step="0.5"
              required
              disabled={!form.carryForward}
              className={inputClass}
              value={form.maxCarryForwardDays}
              onChange={(e) =>
                update('maxCarryForwardDays', Number(e.target.value))
              }
            />
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-semibold text-slate-800">
            Policy rules
          </p>

          <label className="flex items-center justify-between gap-3">
            <span>
              <span className="block text-sm font-medium text-slate-700">
                Paid leave
              </span>
              <span className="text-xs text-slate-500">
                Employees receive salary during this leave.
              </span>
            </span>
            <input
              type="checkbox"
              checked={form.isPaid}
              onChange={(e) => update('isPaid', e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
          </label>

          <div className="border-t border-slate-100" />

          <label className="flex items-center justify-between gap-3">
            <span>
              <span className="block text-sm font-medium text-slate-700">
                Allow carry-forward
              </span>
              <span className="text-xs text-slate-500">
                Unused leave can be carried into the next leave year.
              </span>
            </span>
            <input
              type="checkbox"
              checked={form.carryForward}
              onChange={(e) => {
                const enabled = e.target.checked;
                setForm((current) => ({
                  ...current,
                  carryForward: enabled,
                  maxCarryForwardDays: enabled
                    ? current.maxCarryForwardDays
                    : 0,
                }));
              }}
              className="h-4 w-4 accent-indigo-600"
            />
          </label>

          <div className="border-t border-slate-100" />

          <label className="flex items-center justify-between gap-3">
            <span>
              <span className="block text-sm font-medium text-slate-700">
                Require attachment
              </span>
              <span className="text-xs text-slate-500">
                Supporting document is required with the application.
              </span>
            </span>
            <input
              type="checkbox"
              checked={form.requiresAttachment}
              onChange={(e) =>
                update('requiresAttachment', e.target.checked)
              }
              className="h-4 w-4 accent-indigo-600"
            />
          </label>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}

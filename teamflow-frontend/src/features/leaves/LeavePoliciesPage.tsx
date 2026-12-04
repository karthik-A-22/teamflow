import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import {
  AlertCircle,
  FileText,
  Plus,
  RefreshCw,
  Pencil,
  Power,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";

import { useAuth } from "../auth/AuthContext";
import {
  useCreateLeavePolicy,
  useLeavePolicies,
  useUpdateLeavePolicy,
  useUpdateLeavePolicyStatus,
} from "../../hooks/useLeaves";

import type {
  CreateLeavePolicyPayload,
  LeavePolicy,
  LeaveType,
} from "../../types/leaves.types";

import LeavePolicyModal from "./LeavePolicyModal";

const leaveTypeLabels: Record<LeaveType, string> = {
  CASUAL: "Casual Leave",
  SICK: "Sick Leave",
  EARNED: "Earned Leave",
  UNPAID: "Unpaid Leave",
};

export default function LeavePoliciesPage() {
  const { user } = useAuth();
  const isHR = user?.role === "HR_ADMIN";

  const { data, isLoading, isError, refetch, isFetching } = useLeavePolicies(
    user?.role,
  );

  const createMutation = useCreateLeavePolicy();
  const updateMutation = useUpdateLeavePolicy();
  const statusMutation = useUpdateLeavePolicyStatus();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<LeavePolicy | null>(null);

  const policies = useMemo(
    () =>
      [...(data ?? [])].sort((a, b) => a.leaveType.localeCompare(b.leaveType)),
    [data],
  );

  function openCreate() {
    setEditingPolicy(null);
    setModalOpen(true);
  }

  function openEdit(policy: LeavePolicy) {
    setEditingPolicy(policy);
    setModalOpen(true);
  }

  function closeModal() {
    if (createMutation.isPending || updateMutation.isPending) return;
    setModalOpen(false);
    setEditingPolicy(null);
  }

  function savePolicy(payload: CreateLeavePolicyPayload) {
    if (editingPolicy) {
      updateMutation.mutate(
        { policyId: editingPolicy._id, payload },
        {
          onSuccess: () => {
            setModalOpen(false);
            setEditingPolicy(null);
          },
        },
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => setModalOpen(false),
      });
    }
  }

  function toggleStatus(policy: LeavePolicy) {
    statusMutation.mutate({
      policyId: policy._id,
      isActive: !policy.isActive,
    });
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Leave Policies
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isHR
              ? "Configure leave entitlements and rules for your organization."
              : "View your organization’s leave entitlements and rules."}
          </p>
        </div>

        {isHR && (
          <Button onClick={openCreate}>
            <Plus size={16} />
            Create policy
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Total policies"
          value={policies.length}
          icon={<FileText size={20} />}
        />
        <SummaryCard
          label="Active policies"
          value={policies.filter((p) => p.isActive).length}
          icon={<Power size={20} />}
        />
        <SummaryCard
          label="Inactive policies"
          value={policies.filter((p) => !p.isActive).length}
          icon={<FileText size={20} />}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Organization leave rules</CardTitle>
          <CardDescription>
            {isHR
              ? "Manage the leave types available to employees."
              : "These rules determine your leave entitlements and application requirements."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3" aria-busy="true">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-24 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <AlertCircle className="h-8 w-8 text-red-500" />
              <p className="text-sm text-slate-600">
                Couldn't load leave policies.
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
          ) : policies.length === 0 ? (
            <div className="py-12 text-center">
              <FileText className="mx-auto h-9 w-9 text-slate-300" />
              <p className="mt-3 font-medium text-slate-800">
                No leave policies found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {isHR
                  ? "Create your first leave policy to get started."
                  : "Please contact HR for your organization’s leave policies."}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {policies.map((policy) => (
                <div
                  key={policy._id}
                  className="rounded-xl border border-slate-200 p-4 transition-shadow hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {leaveTypeLabels[policy.leaveType]}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {policy.isPaid ? "Paid leave" : "Unpaid leave"}
                      </p>
                    </div>

                    <Badge variant={policy.isActive ? "success" : "neutral"}>
                      {policy.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <PolicyValue
                      label="Annual allowance"
                      value={`${policy.annualAllowance} days`}
                    />
                    <PolicyValue
                      label="Carry-forward"
                      value={
                        policy.carryForward
                          ? `Up to ${policy.maxCarryForwardDays} days`
                          : "Not allowed"
                      }
                    />
                    <PolicyValue
                      label="Max consecutive"
                      value={
                        policy.maxConsecutiveDays
                          ? `${policy.maxConsecutiveDays} days`
                          : "No limit"
                      }
                    />
                    <PolicyValue
                      label="Minimum notice"
                      value={`${policy.minNoticeDays} days`}
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge
                      variant={
                        policy.requiresAttachment ? "warning" : "neutral"
                      }
                    >
                      {policy.requiresAttachment
                        ? "Attachment required"
                        : "No attachment required"}
                    </Badge>
                  </div>

                  {isHR && (
                    <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEdit(policy)}
                      >
                        <Pencil size={14} />
                        Edit
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        disabled={statusMutation.isPending}
                        loading={
                          statusMutation.isPending &&
                          statusMutation.variables?.policyId === policy._id
                        }
                        onClick={() => toggleStatus(policy)}
                      >
                        <Power size={14} />
                        {policy.isActive ? "Deactivate" : "Activate"}
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {isHR && (
        <LeavePolicyModal
          open={modalOpen}
          policy={editingPolicy}
          isPending={isSaving}
          onClose={closeModal}
          onSave={savePolicy}
        />
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: ReactNode;
}) {
  return (
    <Card>
      <div className="flex items-center justify-between p-5">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          {icon}
        </div>
      </div>
    </Card>
  );
}

function PolicyValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-800">{value}</p>
    </div>
  );
}

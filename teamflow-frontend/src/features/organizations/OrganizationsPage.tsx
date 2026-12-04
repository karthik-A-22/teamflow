import { useMemo, useState, useEffect, useRef, type SubmitEvent } from "react";

import { createPortal } from "react-dom";

import {
  Building2,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  MoreHorizontal,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  X,
  Mail,
  RotateCw,
  UserPlus,
} from "lucide-react";

import { toast } from "sonner";

import {
  useOrganizations,
  useCreateOrganization,
  useUpdateOrganization,
  useUpdateOrganizationStatus,
  useInviteHrAdmin,
  useResendHrAdminInvitation,
} from "../../hooks/useOrganizations";

import type {
  Organization,
  OrganizationStatus,
} from "../../types/organizations.types";

type StatusFilter = "ALL" | OrganizationStatus;

interface OrganizationFormProps {
  organization: Organization | null;
  onClose: () => void;
}

const statusStyles: Record<OrganizationStatus, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700",
  INACTIVE: "bg-slate-100 text-slate-600",
  SUSPENDED: "bg-red-50 text-red-700",
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function OrganizationForm({ organization, onClose }: OrganizationFormProps) {
  const [name, setName] = useState(organization?.name ?? "");
  const [domain, setDomain] = useState(organization?.domain ?? "");

  const createMutation = useCreateOrganization();
  const updateMutation = useUpdateOrganization();

  const isEditing = Boolean(organization);
  const isPending = createMutation.isPending || updateMutation.isPending;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedName = name.trim();
    const normalizedDomain = domain.trim().toLowerCase();

    if (!normalizedName || !normalizedDomain) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      if (organization) {
        await updateMutation.mutateAsync({
          id: organization._id,
          payload: {
            name: normalizedName,
            domain: normalizedDomain,
          },
        });
      } else {
        await createMutation.mutateAsync({
          name: normalizedName,
          domain: normalizedDomain,
        });
      }

      onClose();
    } catch {
      // Mutation hook displays the error toast.
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {isEditing ? "Edit organization" : "Create organization"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isEditing
                ? "Update organization information."
                : "Add a new organization to TeamFlow."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label
              htmlFor="organization-name"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Organization name
            </label>
            <input
              id="organization-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="ABC Technologies"
              maxLength={100}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label
              htmlFor="organization-domain"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Organization domain
            </label>
            <input
              id="organization-domain"
              value={domain}
              onChange={(event) => setDomain(event.target.value)}
              placeholder="abc.com"
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <p className="mt-1.5 text-xs text-slate-400">
              Enter the organization's registered email domain.
            </p>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Create organization"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function InviteHrAdminModal({
  organization,
  onClose,
}: {
  organization: Organization;
  onClose: () => void;
}) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const inviteMutation = useInviteHrAdmin();

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await inviteMutation.mutateAsync({
        organizationId: organization._id,
        payload: {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim().toLowerCase(),
        },
      });
      onClose();
    } catch (error) {
      const status = (
        error as {
          response?: { status?: number };
        }
      ).response?.status;

      // Backend saved the invitation but failed to send the email.
      if (status === 503) {
        onClose();
      }
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Invite initial HR Admin
            </h2>
            <p className="mt-1 text-sm text-slate-500">{organization.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={inviteMutation.isPending}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close invitation modal"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="hr-first-name"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                First name
              </label>
              <input
                id="hr-first-name"
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                maxLength={50}
                required
                placeholder="First name"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label
                htmlFor="hr-last-name"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Last name
              </label>
              <input
                id="hr-last-name"
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                maxLength={50}
                required
                placeholder="Last name"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="hr-email"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Work email
            </label>
            <input
              id="hr-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={254}
              required
              placeholder="hr@company.com"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div className="rounded-lg border border-indigo-100 bg-indigo-50/70 p-3 text-xs leading-5 text-indigo-800">
            An invitation link will be emailed to the HR Admin to set their password. The link expires in 24 hours. You can resend it if email delivery fails.
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={inviteMutation.isPending}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={inviteMutation.isPending}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {inviteMutation.isPending ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Mail size={16} />
                  Send invitation
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function OrganizationsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selectedOrganization, setSelectedOrganization] =
    useState<Organization | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [organizationToInvite, setOrganizationToInvite] =
    useState<Organization | null>(null);

  const {
    data: organizations = [],
    isLoading,
    isError,
    refetch,
  } = useOrganizations();

  const statusMutation = useUpdateOrganizationStatus();
  const resendInvitationMutation = useResendHrAdminInvitation();

  const counts = useMemo(
    () => ({
      total: organizations.length,
      active: organizations.filter((item) => item.status === "ACTIVE").length,
      inactive: organizations.filter((item) => item.status === "INACTIVE")
        .length,
      suspended: organizations.filter((item) => item.status === "SUSPENDED")
        .length,
    }),
    [organizations],
  );

  const filteredOrganizations = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return organizations.filter((organization) => {
      const matchesSearch =
        organization.name.toLowerCase().includes(searchValue) ||
        organization.domain.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "ALL" || organization.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [organizations, search, statusFilter]);

  function openCreateForm() {
    setSelectedOrganization(null);
    setShowForm(true);
  }

  function openEditForm(organization: Organization) {
    setSelectedOrganization(organization);
    setShowForm(true);
  }

  async function changeStatus(
    organization: Organization,
    status: OrganizationStatus,
  ) {
    if (organization.status === status) return;

    const confirmed = window.confirm(
      `Change ${organization.name} status to ${status}?`,
    );

    if (!confirmed) return;

    try {
      await statusMutation.mutateAsync({
        id: organization._id,
        payload: { status },
      });
    } catch {
      // Mutation hook displays the error toast.
    }
  }

  async function resendInvitation(organization: Organization) {
    if (organization.status !== "ACTIVE") {
      toast.error(
        "Only active organizations can receive HR Admin invitations.",
      );
      return;
    }

    const confirmed = window.confirm(
      `Resend the pending HR Admin invitation for ${organization.name}? This will invalidate the previous invitation link.`,
    );
    if (!confirmed) return;

    try {
      await resendInvitationMutation.mutateAsync(organization._id);
    } catch {
      // The mutation hook displays the backend's error message.
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Building2 className="text-indigo-600" size={23} />
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Organizations
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Manage organizations registered on the TeamFlow platform.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add organization
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total organizations"
          value={counts.total}
          icon={<Building2 size={20} />}
          color="indigo"
        />
        <SummaryCard
          label="Active"
          value={counts.active}
          icon={<CheckCircle2 size={20} />}
          color="emerald"
        />
        <SummaryCard
          label="Inactive"
          value={counts.inactive}
          icon={<XCircle size={20} />}
          color="slate"
        />
        <SummaryCard
          label="Suspended"
          value={counts.suspended}
          icon={<ShieldAlert size={20} />}
          color="red"
        />
      </div>

      {/* Organization table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">All organizations</h2>
            <p className="mt-1 text-xs text-slate-500">
              {filteredOrganizations.length} organizations found
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search organizations..."
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              <option value="ALL">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="SUSPENDED">Suspended</option>
            </select>

            <button
              type="button"
              onClick={() => void refetch()}
              title="Refresh organizations"
              className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-500">
            <RefreshCw size={17} className="animate-spin" />
            Loading organizations...
          </div>
        ) : isError ? (
          <div className="p-12 text-center">
            <p className="text-sm text-red-600">
              Unable to load organizations.
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-3 text-sm font-medium text-indigo-600 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : filteredOrganizations.length === 0 ? (
          <div className="p-12 text-center">
            <Building2 className="mx-auto text-slate-300" size={32} />
            <p className="mt-3 font-medium text-slate-700">
              No organizations found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">Organization</th>
                  <th className="px-5 py-3">Domain</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Created</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredOrganizations.map((organization) => (
                  <tr
                    key={organization._id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                          <Building2 size={18} />
                        </div>
                        <span className="font-medium text-slate-800">
                          {organization.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {organization.domain}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[organization.status]}`}
                      >
                        {organization.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-500">
                      {formatDate(organization.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">

                        {/* HR Admin invitation lifecycle */}
                        {organization.status === 'ACTIVE' && (
                          <>
                            {!organization.hrAdmin && (
                              <button
                                type="button"
                                onClick={() => setOrganizationToInvite(organization)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-100 px-3 py-2 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                              >
                                <UserPlus size={15} />
                                Invite HR Admin
                              </button>
                            )}

                            {organization.hrAdmin?.status === 'INVITED' && (
                              <button
                                type="button"
                                onClick={() => void resendInvitation(organization)}
                                disabled={resendInvitationMutation.isPending}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700 hover:bg-amber-100 disabled:opacity-50"
                              >
                                <RotateCw size={15} />
                                Resend Invitation
                              </button>
                            )}

                            {organization.hrAdmin?.status === 'ACTIVE' && (
                              <div className="max-w-[190px] text-right">
                                <p className="text-xs font-semibold text-emerald-700">
                                  <CheckCircle2 size={13} className="mr-1 inline" />
                                  HR Admin Active
                                </p>
                                <p className="mt-1 truncate text-xs text-slate-600">
                                  {organization.hrAdmin.firstName}{' '}
                                  {organization.hrAdmin.lastName}
                                </p>
                                <p className="truncate text-xs text-slate-400">
                                  {organization.hrAdmin.email}
                                </p>
                              </div>
                            )}
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => openEditForm(organization)}
                          title="Edit organization"
                          className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Pencil size={17} />
                        </button>

                        <OrganizationStatusMenu
                          organization={organization}
                          onChange={changeStatus}
                          disabled={statusMutation.isPending}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <OrganizationForm
          organization={selectedOrganization}
          onClose={() => {
            setShowForm(false);
            setSelectedOrganization(null);
          }}
        />
      )}

      {organizationToInvite && (
        <InviteHrAdminModal
          organization={organizationToInvite}
          onClose={() => setOrganizationToInvite(null)}
        />
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: "indigo" | "emerald" | "slate" | "red";
}) {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    slate: "bg-slate-100 text-slate-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        <div className={`rounded-lg p-2 ${colors[color]}`}>{icon}</div>
      </div>
      <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">
        {value}
      </p>
    </div>
  );
}

function OrganizationStatusMenu({
  organization,
  onChange,
  disabled,
}: {
  organization: Organization;
  onChange: (organization: Organization, status: OrganizationStatus) => void;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const options: OrganizationStatus[] = ["ACTIVE", "INACTIVE", "SUSPENDED"];

  function toggleMenu() {
    if (open) {
      setOpen(false);
      return;
    }

    const rect = buttonRef.current?.getBoundingClientRect();

    if (!rect) return;

    const menuHeight = 140;
    const menuWidth = 176;

    const spaceBelow = window.innerHeight - rect.bottom;

    const top =
      spaceBelow >= menuHeight + 8
        ? rect.bottom + 6
        : Math.max(8, rect.top - menuHeight - 6);

    const left = Math.min(
      window.innerWidth - menuWidth - 8,
      Math.max(8, rect.right - menuWidth),
    );

    setPosition({ top, left });
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;

      if (
        !buttonRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        title="Change organization status"
        aria-label={`Change status for ${organization.name}`}
        aria-expanded={open}
        onClick={toggleMenu}
        disabled={disabled}
        className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
      >
        <MoreHorizontal size={19} />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              width: 176,
              zIndex: 9999,
            }}
            className="rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
          >
            <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Change status
            </p>

            {options.map((status) => {
              const isCurrent = status === organization.status;

              return (
                <button
                  key={status}
                  type="button"
                  disabled={isCurrent}
                  onClick={() => {
                    setOpen(false);
                    onChange(organization, status);
                  }}
                  className={[
                    "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs font-medium transition-colors",
                    isCurrent
                      ? "cursor-not-allowed bg-slate-50 text-slate-400"
                      : "text-slate-700 hover:bg-indigo-50 hover:text-indigo-700",
                  ].join(" ")}
                >
                  <span>
                    {status.charAt(0) + status.slice(1).toLowerCase()}
                  </span>

                  {isCurrent && (
                    <CheckCircle2 size={15} className="text-emerald-600" />
                  )}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}

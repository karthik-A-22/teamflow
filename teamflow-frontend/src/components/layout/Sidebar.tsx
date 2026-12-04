
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  NotebookPen,
  CalendarDays,
  CalendarPlus,
  ClipboardCheck,
  Users,
  Building2,
  FileText,
  BarChart3,
  Bell,
  X,
  Wallet,
  SlidersHorizontal,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import type { UserRole } from "../../types/auth.types";

interface SidebarProps {
  role: UserRole;
  open: boolean;
  onClose: () => void;
}

interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;
  roles: UserRole[];
}

const navigation: NavigationItem[] = [
  {
    label: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
    roles: ["SUPER_ADMIN", "HR_ADMIN", "MANAGER", "EMPLOYEE"],
  },
  {
    label: "Organizations",
    path: "/organizations",
    icon: Building2,
    roles: ["SUPER_ADMIN"],
  },
  {
    label: "My Leaves",
    path: "/leaves",
    icon: NotebookPen,
    roles: ["MANAGER", "EMPLOYEE"],
  },
  {
    label: "My Leave Balances",
    path: "/balances",
    icon: Wallet,
    roles: ["MANAGER", "EMPLOYEE"],
  },
  {
    label: "Team Calendar",
    path: "/calendar",
    icon: CalendarDays,
    roles: ["HR_ADMIN", "MANAGER", "EMPLOYEE"],
  },
  {
    label: "Approvals",
    path: "/approvals",
    icon: ClipboardCheck,
    roles: ["HR_ADMIN", "MANAGER"],
  },
  {
    label: "Employees",
    path: "/employees",
    icon: Users,
    roles: ["HR_ADMIN", "MANAGER"],
  },
  {
    label: "Departments",
    path: "/departments",
    icon: Building2,
    roles: ["HR_ADMIN", "MANAGER"],
  },
  {
    label: "Leave Policies",
    path: "/policies",
    icon: FileText,
    roles: ["HR_ADMIN", "MANAGER", "EMPLOYEE"],
  },
  {
    label: "Holidays",
    path: "/holiday-management",
    icon: CalendarPlus,
    roles: ["HR_ADMIN"],
  },
  {
    label: "Balance Management",
    path: "/balance-management",
    icon: SlidersHorizontal,
    roles: ["HR_ADMIN"],
  },
  {
    label: "Reports & Analytics",
    path: "/reports",
    icon: BarChart3,
    roles: ["HR_ADMIN"],
  },
  {
    label: "Notifications",
    path: "/notifications",
    icon: Bell,
    roles: ["SUPER_ADMIN", "HR_ADMIN", "MANAGER", "EMPLOYEE"],
  },
];

export function Sidebar({ role, open, onClose }: SidebarProps) {
  const visibleItems = navigation.filter((item) =>
    item.roles.includes(role),
  );

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col",
          "border-r border-slate-200/80 bg-white",
          "transition-transform duration-200 ease-in-out",
          "lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        {/* Brand */}
        <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold tracking-tight text-white shadow-sm shadow-indigo-200">
              TF
            </div>

            <div>
              <p className="text-[17px] font-bold tracking-tight text-slate-900">
                TeamFlow
              </p>
              <p className="text-[10px] font-medium tracking-[0.12em] text-slate-400">
                WORKFORCE MANAGEMENT
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Main navigation"
          className="flex-1 space-y-1 overflow-y-auto px-3 py-6"
        >
          {visibleItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={onClose}
                className={({ isActive }) =>
                  [
                    "group relative flex items-center gap-3",
                    "rounded-lg px-3 py-2.5",
                    "text-[13px] font-medium transition-all duration-150",
                    isActive
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                  ].join(" ")
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-indigo-600" />
                    )}

                    <Icon
                      size={18}
                      strokeWidth={isActive ? 2.3 : 1.8}
                      className={
                        isActive
                          ? "text-indigo-600"
                          : "text-slate-400 transition-colors group-hover:text-slate-600"
                      }
                    />

                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
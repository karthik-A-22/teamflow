import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  NotebookPen,
  CalendarDays,
  ClipboardCheck,
  Users,
  Building2,
  FileText,
  BarChart3,
  Bell,
  X,
} from "lucide-react";

import type { UserRole } from "../../types/auth.types";

interface SidebarProps {
  role: UserRole;
  open: boolean;
  onClose: () => void;
}

const navigation = [
  {
    label: "OVERVIEW",
    items: [
      {
        label: "Dashboard",
        path: "/",
        icon: LayoutDashboard,
        roles: ["SUPER_ADMIN", "HR_ADMIN", "MANAGER", "EMPLOYEE"],
      },
    ],
  },
  {
    label: "WORKSPACE",
    items: [
      {
        label: "My Leaves",
        path: "/leaves",
        icon: NotebookPen,
        roles: ["HR_ADMIN", "MANAGER", "EMPLOYEE"],
      },
      {
        label: "Team Calendar",
        path: "/calendar",
        icon: CalendarDays,
        roles: ["EMPLOYEE", "MANAGER", "HR_ADMIN"],
      },
      {
        label: "Approvals",
        path: "/approvals",
        icon: ClipboardCheck,
        roles: ["MANAGER"],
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
        roles: ["HR_ADMIN"],
      },
      {
        label: "Leave Policies",
        path: "/policies",
        icon: FileText,
        roles: ["HR_ADMIN", "MANAGER", "EMPLOYEE"],
      },
      {
        label: "Reports",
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
    ],
  },
];

export function Sidebar({ role, open, onClose }: SidebarProps) {
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
        />
      )}

      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col",
          "border-r border-slate-200 bg-white",
          "h-screen transition-transform duration-200 lg:fixed lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
              TF
            </div>

            <span className="text-lg font-bold tracking-tight text-slate-900">
              TeamFlow
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav
          aria-label="Main navigation"
          className="flex-1 space-y-7 overflow-y-auto px-3 py-6"
        >
          {navigation.map((section) => {
            const visibleItems = section.items.filter((item) =>
              item.roles.includes(role),
            );

            if (!visibleItems.length) return null;

            return (
              <div key={section.label}>
                <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400">
                  {section.label}
                </p>

                <div className="space-y-1">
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
                            "flex items-center gap-3 rounded-lg px-3 py-2.5",
                            "text-sm font-medium transition-colors",
                            isActive
                              ? "bg-indigo-50 text-indigo-700"
                              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                          ].join(" ")
                        }
                      >
                        <Icon size={18} />
                        {item.label}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <p className="text-xs text-slate-400">TeamFlow v1.0</p>
        </div>
      </aside>
    </>
  );
}

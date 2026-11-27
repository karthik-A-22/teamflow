
import { Bell, Menu, Search, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import type { AuthUser } from '../../types/auth.types';
import { useNotifications } from '../../hooks/useNotifications';

interface HeaderProps {
  user: AuthUser;
  onMenuClick: () => void;
  onLogout: () => void;
}

export function Header({
  user,
  onMenuClick,
  onLogout,
}: HeaderProps) {
  const navigate = useNavigate();

  const initials = `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase();

  const { unreadCount } = useNotifications({ page: 1, limit: 1 });

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 md:flex">
          <Search size={16} className="text-slate-400" />
          <input
            type="search"
            placeholder="Search..."
            aria-label="Search"
            className="w-40 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
          <span className="text-xs text-slate-400">⌘ K</span>
        </div>

        <span className="text-sm font-medium text-slate-700 md:hidden">
          TeamFlow
        </span>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate("/notifications")}
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
          className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          <Bell size={19} />

          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        <div className="hidden h-8 w-px bg-slate-200 sm:block" />

        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
            {initials || "U"}
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-xs text-slate-500">
              {user.role.replace("_", " ")}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          aria-label="Log out"
          title="Log out"
          className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}

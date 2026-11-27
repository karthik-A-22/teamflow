import { Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "../features/auth/AuthContext";

import LoginPage from "../features/auth/LoginPage";
import DashboardPage from "../features/dashboard/DashboardPage";
import MyLeavesPage from "../features/leaves/MyLeavesPage";
import EmployeesPage from "../features/employees/EmployeesPage";
import ApprovalsPage from "../features/approvals/ApprovalsPage";
import TeamCalendarPage from '../features/calendar/TeamCalendarPage';
import NotificationsPage from '../features/notifications/NotificationsPage';

import { AppLayout } from "../components/layout/AppLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { PublicRoute } from "./PublicRoute";
import { RoleRoute } from "./RoleRoute";

import type { UserRole } from "../types/auth.types";

function AuthenticatedLayout() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  return <AppLayout user={user} />;
}

function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <h1 className="text-3xl font-bold text-slate-900">Access Denied</h1>
      <p className="mt-2 text-slate-500">
        You don't have permission to access this page.
      </p>
      <a href="/" className="mt-5 text-indigo-600 hover:underline">
        Return to Dashboard
      </a>
    </div>
  );
}

const employeeViewRoles: UserRole[] = ["HR_ADMIN", "MANAGER"];

const approvalRoles: UserRole[] = ["MANAGER"];
const leaveRoles: UserRole[] = ["HR_ADMIN", "MANAGER", "EMPLOYEE"];
export function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AuthenticatedLayout />}>
          <Route path="/" element={<DashboardPage />} />

          <Route element={<RoleRoute allowedRoles={leaveRoles} />}>
            <Route path="/leaves" element={<MyLeavesPage />} />
          </Route>

          {/* Approval routes: managers only */}
          <Route element={<RoleRoute allowedRoles={approvalRoles} />}>
            <Route path="/approvals" element={<ApprovalsPage />} />
          </Route>

          {/* Employee directory: managers see only their direct reports */}
          <Route element={<RoleRoute allowedRoles={employeeViewRoles} />}>
            <Route path="/employees" element={<EmployeesPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={leaveRoles} />}>
            <Route path="/calendar" element={<TeamCalendarPage />} />
          </Route>

          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>
      </Route>

      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

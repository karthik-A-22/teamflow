import { Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "../features/auth/AuthContext";

import LoginPage from "../features/auth/LoginPage";
import AcceptInvitationPage from "../features/auth/AcceptInvitationPage";
import DashboardPage from "../features/dashboard/DashboardPage";
import MyLeavesPage from "../features/leaves/MyLeavesPage";
import EmployeesPage from "../features/employees/EmployeesPage";
import ApprovalsPage from "../features/approvals/ApprovalsPage";
import TeamCalendarPage from '../features/calendar/TeamCalendarPage';
import NotificationsPage from '../features/notifications/NotificationsPage';
import LeavePoliciesPage from '../features/leaves/LeavePoliciesPage';
import MyLeaveBalancesPage from '../features/leaves/MyLeaveBalancesPage';
import LeaveBalanceManagementPage from '../features/leaves/LeaveBalanceManagementPage';
import HolidayManagementPage from '../features/holidays/HolidayManagementPage';
import OrganizationsPage from '../features/organizations/OrganizationsPage';
import DepartmentsPage from "../features/departments/DepartmentsPage";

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

const approvalRoles: UserRole[] = ["MANAGER", "HR_ADMIN"];
const leaveRoles: UserRole[] = ["HR_ADMIN", "MANAGER", "EMPLOYEE"];
const policyRoles: UserRole[] = [
  'HR_ADMIN',
  'MANAGER',
  'EMPLOYEE',
];
const hrAdminRoles: UserRole[] = ['HR_ADMIN'];
const superAdminRoles: UserRole[] = ['SUPER_ADMIN'];
export function AppRoutes() {
  return (
    <Routes>
      {/* Invitation acceptance is public and must also work for signed-in visitors. */}
      <Route path="/accept-invitation" element={<AcceptInvitationPage />} />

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

          {/* Approval routes: managers and HR admins */}
          <Route element={<RoleRoute allowedRoles={approvalRoles} />}>
            <Route path="/approvals" element={<ApprovalsPage />} />
          </Route>

          {/* Employee directory: managers see only their direct reports */}
          <Route element={<RoleRoute allowedRoles={employeeViewRoles} />}>
            <Route path="/employees" element={<EmployeesPage />} />
          </Route>

          {/* Departments: HR Admin manages, Manager views */}
          <Route element={<RoleRoute allowedRoles={employeeViewRoles} />}>
            <Route path="/departments" element={<DepartmentsPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={leaveRoles} />}>
            <Route path="/calendar" element={<TeamCalendarPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={policyRoles} />}>
            <Route path="/policies" element={<LeavePoliciesPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={leaveRoles} />}>
            <Route path="/balances" element={<MyLeaveBalancesPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={hrAdminRoles} />}>
            <Route
              path="/balance-management"
              element={<LeaveBalanceManagementPage />}
            />
          </Route>

          <Route element={<RoleRoute allowedRoles={hrAdminRoles} />}>
            <Route
              path="/holiday-management"
              element={<HolidayManagementPage />}
            />
          </Route>

          <Route element={<RoleRoute allowedRoles={superAdminRoles} />}>
            <Route path="/organizations" element={<OrganizationsPage />} />
          </Route>

          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>
      </Route>

      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}


import { useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { useAuthStore } from "./lib/authStore";
import AgentChangePassword from "./pages/Agents/AgentChangePassword";
import { CustomLoader } from "./components/CustomLoader";

// USER MANAGEMENT
import { PlatformAdmins } from "./pages/Users/platformadmins";
import { PlatformUsers } from "./pages/Users/platformusers";
import { RolesAndPermissions } from "./pages/Users/rolesandpermissions";

// SUBSCRIPTIONS
import { Plans } from "./pages/Subscriptions/plans";
import { Billing } from "./pages/Subscriptions/billing";
import { ActiveSubscriptions } from "./pages/Subscriptions/activesubscriptions";

// AUTHENTICATION
import { AdminLogin } from "./pages/Login";
import { AdminDashboard } from "./pages/dashboard";

// LAYOUT
import RootLayout from "./layouts/RootLayout";

// BUSINESSES
import AllBusinesses from "./pages/businesses/allbusinesses";

// SUPPORT
import SupportTickets from "./pages/Support/SupportTickets";
import LiveChat from "./pages/Support/LiveChat";

// GUARDS
import PlatformAdminGuard from "./components/PlatformAdminGuard";
import AgentGuard from "./components/AgentGuard";

// ADMIN AGENT MANAGEMENT
import AgentsPage from "./pages/Agents/AgentsPage";
import AdminReferralsPage from "./pages/Agents/AdminReferralsPage";
import AdminCommissionsPage from "./pages/Agents/AdminCommissionsPage";
import AdminPayoutsPage from "./pages/Agents/AdminPayoutsPage";

// AGENT PORTAL

import AgentDashboard from "./pages/Agent/AgentDashboard";
import AgentBusinesses from "./pages/Agent/AgentBusinesses";
import AgentReferrals from "./pages/Agent/AgentReferrals";
import AgentCommissions from "./pages/Agent/AgentCommissions";
import AgentPayouts from "./pages/Agent/AgentPayouts";
import AgentReferralCode from "./pages/Agent/AgentReferralCode";
import AgentProfile from "./pages/Agent/AgentProfile";

export default function App() {
  const {
    session,
    profile,
    loading,
    initialize,
  } = useAuthStore();

  useEffect(() => {
    void initialize();
  }, [initialize]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#07110F]">
        <CustomLoader message="Verifying Account..." />
      </div>
    );
  }

  const isAgent =
    profile?.platform_role === "agent" ||
    profile?.is_agent === true;

  const authenticatedHome = isAgent
    ? "/agent/dashboard"
    : "/dashboard";

  return (
    <Routes>
      {/* AUTHENTICATION */}

      <Route
        path="/login"
        element={
          session
            ? <Navigate to={authenticatedHome} replace />
            : <AdminLogin />
        }
      />

      {/* SUPER ADMIN ROUTES */}

      <Route
        element={
          <PlatformAdminGuard>
            <RootLayout />
          </PlatformAdminGuard>
        }
      >
        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        {/* DASHBOARD */}

        <Route
          path="/dashboard"
          element={<AdminDashboard />}
        />

        {/* BUSINESSES */}

        <Route
          path="/businesses/all"
          element={<AllBusinesses />}
        />

        {/* USERS */}

        <Route
          path="/users/platform"
          element={<PlatformUsers />}
        />

        <Route
          path="/users/admins"
          element={<PlatformAdmins />}
        />

        <Route
          path="/users/roles"
          element={<RolesAndPermissions />}
        />

        {/* SUBSCRIPTIONS */}

        <Route
          path="/subscriptions/plans"
          element={<Plans />}
        />

        <Route
          path="/subscriptions/active"
          element={<ActiveSubscriptions />}
        />

        <Route
          path="/subscriptions/billing"
          element={<Billing />}
        />

        {/* ADMIN AGENTS */}

        <Route
          path="/agents"
          element={<AgentsPage />}
        />

        <Route
          path="/agents/referrals"
          element={<AdminReferralsPage />}
        />

        <Route
          path="/agents/commissions"
          element={<AdminCommissionsPage />}
        />

        <Route
          path="/agents/payouts"
          element={<AdminPayoutsPage />}
        />

        {/* SUPPORT */}

        <Route
          path="/support/tickets"
          element={<SupportTickets />}
        />

        <Route
          path="/support/chat"
          element={<LiveChat />}
        />
      </Route>

      {/* AGENT CHANGE PASSWORD */}

      <Route
        path="/agent/change-password"
        element={<AgentChangePassword />}
      />

      {/* AGENT PORTAL */}

      <Route
        element={
          <AgentGuard>
            <RootLayout />
          </AgentGuard>
        }
      >
        <Route
          path="/agent"
          element={<Navigate to="/agent/dashboard" replace />}
        />

        <Route
          path="/agent/dashboard"
          element={<AgentDashboard />}
        />

        <Route
          path="/agent/businesses"
          element={<AgentBusinesses />}
        />

        <Route
          path="/agent/referrals"
          element={<AgentReferrals />}
        />

        <Route
          path="/agent/commissions"
          element={<AgentCommissions />}
        />

        <Route
          path="/agent/payouts"
          element={<AgentPayouts />}
        />

        <Route
          path="/agent/referral-code"
          element={<AgentReferralCode />}
        />

        <Route
          path="/agent/profile"
          element={<AgentProfile />}
        />
      </Route>

      {/* FALLBACK */}

      <Route
        path="*"
        element={
          session
            ? <Navigate to={authenticatedHome} replace />
            : <Navigate to="/login" replace />
        }
      />
    </Routes>
  );
}

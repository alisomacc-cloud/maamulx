import React, { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { useAuthStore } from "./lib/authStore";
import {PlatformAdmins} from "./pages/Users/platformadmins"; // <--- Hubi inuu sidaan yahay (Capital P)
import { PlatformUsers } from "./pages/Users/platformusers"; // <--- Hubi inuu sidaan yahay (Capital P)
import {RolesAndPermissions} from "./pages/Users/rolesandpermissions"; // <--- Hubi inuu sidaan yahay (Capital P)
import { Plans } from "./pages/Subscriptions/plans"; // <--- Hubi inuu sidaan yahay (Capital P)
import { Billing } from "./pages/Subscriptions/billing"; // <--- Hubi inuu sidaan yahay (Capital P)
import { ActiveSubscriptions } from "./pages/Subscriptions/activesubscriptions"; // <--- Hubi inuu sidaan yahay (Capital P)
import { AdminLogin } from "./pages/Login";
import { AdminDashboard } from "./pages/dashboard";
import RootLayout from "./layouts/RootLayout";
import AllBusinesses from "./pages/businesses/allbusinesses";

import PlatformAdminGuard from "./components/PlatformAdminGuard";

export default function App() {
  const { session, loading, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>

        <Route
          path="/login"
          element={
            session
              ? <Navigate to="/" replace />
              : <AdminLogin />
          }
        />

        <Route
          element={
            <PlatformAdminGuard>
              <RootLayout />
            </PlatformAdminGuard>
          }
        >
          <Route path="/" element={<AdminDashboard />} />

          <Route
            path="/dashboard"
            element={<AdminDashboard />}
          />

          <Route
            path="/businesses/all"
            element={<AllBusinesses />}
          />

          {/* Halkan ku sax adigoo isticmaalaya magaca saxda ah */}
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
        </Route>

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}
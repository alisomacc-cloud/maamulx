import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../lib/authStore";

interface ProtectedRouteProps {
  requiredPermission?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  requiredPermission,
}) => {
  const {
    session,
    profile,
    loading,
  } = useAuthStore();

  /* AUTH LOADING */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-500/20 border-t-blue-500" />

          <p className="text-sm text-slate-400">
            Verifying your MaamulX account...
          </p>
        </div>
      </div>
    );
  }

  /* NO SESSION */

  if (!session?.user) {
    return <Navigate to="/login" replace />;
  }

  /* NO PROFILE */

  if (!profile) {
    return <Navigate to="/login" replace />;
  }

  /* PERMISSION CHECK */

  if (requiredPermission) {
    const permissions = profile.roles?.permissions || [];

    const isSuperAdmin =
      profile.is_super_admin === true ||
      String(profile.platform_role || "").toLowerCase() ===
        "super_admin";

    const hasPermission =
      isSuperAdmin ||
      permissions.includes("*") ||
      permissions.includes(requiredPermission);

    if (!hasPermission) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
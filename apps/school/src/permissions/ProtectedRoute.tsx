import React from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../lib/authStore"; // Habee path-ka haddii uu duwan yahay
import { useApp } from "../contexts/appContext";

interface ProtectedRouteProps {
  children: React.ReactNode;

  // One required permission
  permission?: string;

  // ALL permissions required
  permissions?: string[];

  // ANY one of these permissions is enough
  anyPermission?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  permission,
  permissions,
  anyPermission,
}) => {
  const { session, profile, loading } = useAuthStore();

  const appContext = useApp() as {
    hasPermission?: (permission: string) => boolean;
  };

  // ---------------------------------------------------------
  // 1. LOADING STATE (Offline/Online Auth Check in Progress)
  // ---------------------------------------------------------
  // Halkan ha ku samayn Redirect marka uu Dexie DB ka soo akhrinayo Auth State-ka.
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-400">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span>Hubinta rukhsadda...</span>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------
  // 2. NO SESSION (Marka uusan jirin Session Online ama Offline)
  // ---------------------------------------------------------
  if (!session) {
    return <Navigate to="/login" replace />;
  }

  // ---------------------------------------------------------
  // 3. SUPER ADMIN / OWNER CHECK
  // ---------------------------------------------------------
  const roleName = (profile?.roles as any)?.name || profile?.role;
  if (profile?.is_super_admin || roleName === "owner") {
    return <>{children}</>;
  }

  // Safety check haddii `hasPermission` la waayo ama offline uu yahay context-ku
  const checkPermission = (perm: string): boolean => {
    if (appContext?.hasPermission) {
      return appContext.hasPermission(perm);
    }
    // Fallback Check haddii app context-ku uusan diyaar ahayn
    return profile?.permissions?.includes(perm) ?? false;
  };

  // ---------------------------------------------------------
  // 4. SINGLE PERMISSION
  // ---------------------------------------------------------
  if (permission) {
    if (checkPermission(permission)) {
      return <>{children}</>;
    }
    return <Navigate to="/unauthorized" replace />;
  }

  // ---------------------------------------------------------
  // 5. ALL PERMISSIONS
  // ---------------------------------------------------------
  if (permissions && permissions.length > 0) {
    const hasAllPermissions = permissions.every((p) => checkPermission(p));

    if (hasAllPermissions) {
      return <>{children}</>;
    }

    return <Navigate to="/unauthorized" replace />;
  }

  // ---------------------------------------------------------
  // 6. ANY PERMISSION
  // ---------------------------------------------------------
  if (anyPermission && anyPermission.length > 0) {
    const hasAnyPermission = anyPermission.some((p) => checkPermission(p));

    if (hasAnyPermission) {
      return <>{children}</>;
    }

    return <Navigate to="/unauthorized" replace />;
  }

  // ---------------------------------------------------------
  // 7. NO PERMISSION SPECIFIED (Kaliya Session ayaa looga baahanyahay)
  // ---------------------------------------------------------
  // Waxaa loo beddelay in loo fasaxo route-ka haddii aan wax permission ah la weydiisan.
  return <>{children}</>;
};

export default ProtectedRoute;
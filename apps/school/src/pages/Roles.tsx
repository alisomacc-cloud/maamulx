"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ShieldCheck,
  Plus,
  Edit3,
  Trash2,
  Users,
  Check,
  X,
  Search,
  Lock,
  Loader2,
  AlertCircle,
  RefreshCw,
  KeyRound,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { db } from "../offline/db";

type Permission = {
  id: string;
  label: string;
  group: string;
};

type RoleRecord = {
  id: string;
  name: string;
  role: string | null;
  description: string | null;
  permissions: string[];
  user_count: number;
  created_at?: string | null;
};

type RoleForm = {
  name: string;
  role: string;
  description: string;
  permissions: string[];
};

const AVAILABLE_PERMISSIONS: Permission[] = [
  { id: "manage_users", label: "Maamulka Isticmaalayaasha", group: "User Management" },
  { id: "manage_roles", label: "Maamulka Doorka & Awoodaha", group: "User Management" },
  { id: "view_students", label: "Eegidda Ardayda", group: "Academic" },
  { id: "manage_students", label: "Maamulka Ardayda", group: "Academic" },
  { id: "manage_teachers", label: "Maamulka Macallimiinta", group: "Academic" },
  { id: "manage_exams", label: "Maamulka Imtixaannada & Natiijooyinka", group: "Academic" },
  { id: "view_finance", label: "Eegidda Warbixinnada Maaliyadda", group: "Finance" },
  { id: "manage_payments", label: "Maamulka Lacagaha & Bixinta", group: "Finance" },
  { id: "manage_settings", label: "Maamulka Settings-ka System-ka", group: "System" },
];

const EMPTY_FORM: RoleForm = {
  name: "",
  role: "",
  description: "",
  permissions: [],
};

const ROLE_CACHE_PREFIX = "maamulx_roles_offline_v1";
const CURRENT_PROFILE_CACHE_KEY = "current_user";

const getProfileRole = (profile: any): string => {
  const raw =
    profile?.role_name ??
    (typeof profile?.role === "object" ? profile.role?.name : profile?.role) ??
    profile?.user_role ??
    profile?.role_key ??
    profile?.role_code ??
    "";
  return String(raw).trim().toLowerCase().replace(/[\s-]+/g, "_");
};

const getRoleCacheKey = (profile: any) => {
  const scope = profile?.school_id || profile?.business_id || "no_scope";
  const userId = profile?.id || "no_user";
  return `${ROLE_CACHE_PREFIX}:${scope}:${userId}`;
};

const normalizeCode = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

export default function RolesPage() {
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isOnline, setIsOnline] = useState(
    () => typeof navigator === "undefined" ? true : navigator.onLine
  );
  const offlineProfileRef = useRef<any>(null);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [darkMode, setDarkMode] = useState(
    () =>
      typeof window === "undefined"
        ? true
        : (window.localStorage.getItem("app_theme") || "dark") !== "light"
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleRecord | null>(null);
  const [permissionSearch, setPermissionSearch] = useState("");
  const [formData, setFormData] = useState<RoleForm>(EMPTY_FORM);

  const mutedClass = darkMode ? "text-slate-400" : "text-slate-500";
  const panelClass = darkMode
    ? "border-slate-700/80 bg-slate-900/70"
    : "border-slate-200 bg-white";
  const inputClass = darkMode
    ? "border-slate-700 bg-slate-950/70 text-slate-100 placeholder:text-slate-500 focus:border-blue-500"
    : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-blue-500";

  useEffect(() => {
    const syncTheme = () => {
      setDarkMode((window.localStorage.getItem("app_theme") || "dark") !== "light");
    };

    window.addEventListener("storage", syncTheme);
    return () => window.removeEventListener("storage", syncTheme);
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const writeAuditLog = useCallback(
    async (
      action: "INSERT" | "UPDATE" | "DELETE",
      recordId: string | null,
      oldData: Record<string, unknown> | null,
      newData: Record<string, unknown> | null
    ): Promise<boolean> => {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;
        if (!user) throw new Error("Current user lama helin; audit log lama qorin karo.");

        const { data: profile, error: profileError } = await supabase
          .from("users")
          .select("school_id, school_branch_id, business_id, branch_id")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) throw profileError;

        const { error: auditError } = await supabase.from("audit_logs").insert({
          user_id: user.id,
          school_id: profile?.school_id ?? null,
          school_branch_id: profile?.school_branch_id ?? null,
          business_id: profile?.business_id ?? null,
          branch_id: profile?.branch_id ?? null,
          action,
          table_name: "roles",
          record_id: recordId,
          old_data: oldData,
          new_data: newData,
          metadata: { source: "roles_page" },
        });

        if (auditError) throw auditError;
        return true;
      } catch (error) {
        console.error("Roles audit log error:", error);
        return false;
      }
    },
    []
  );

  const fetchRoles = useCallback(async (showRefresh = false) => {
    let cachedProfile: any = null;
    let cachedRoles: RoleRecord[] | null = null;

    try {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);
      setErrorMessage(null);

      const authCacheRow = await db.authCache.get(CURRENT_PROFILE_CACHE_KEY);
      cachedProfile = authCacheRow?.user ?? null;
      if (cachedProfile?.id) offlineProfileRef.current = cachedProfile;

      if (typeof navigator !== "undefined" && !navigator.onLine) {
        if (!cachedProfile?.id) {
          throw new Error("Profile-ka user-ka lagama helin offline cache. Fadlan internetka ku gal hal mar.");
        }

        const cachedRoleRow = await db.authCache.get(getRoleCacheKey(cachedProfile));
        cachedRoles = Array.isArray((cachedRoleRow as any)?.roles)
          ? (cachedRoleRow as any).roles as RoleRecord[]
          : null;

        if (!cachedRoles) {
          throw new Error("Roles cache lama helin. Fadlan internetka ku xir si Roles loo kaydiyo.");
        }

        setRoles(cachedRoles);
        setErrorMessage(null);
        return;
      }

      const {
        data: { user: currentUser },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!currentUser) throw new Error("Fadlan dib u gal system-ka.");

      const { data: currentProfile, error: currentProfileError } = await supabase
        .from("users")
        .select("*")
        .eq("id", currentUser.id)
        .maybeSingle();

      if (currentProfileError) throw currentProfileError;
      if (!currentProfile?.id) throw new Error("Profile-ka user-ka lama helin.");

      offlineProfileRef.current = currentProfile;

      const rolesQuery = supabase
        .from("roles")
        .select("*")
        .order("created_at", { ascending: true });

      let usersQuery = supabase.from("users").select("role_id");
      if (currentProfile.school_id) {
        usersQuery = usersQuery.eq("school_id", currentProfile.school_id);
      } else if (currentProfile.business_id) {
        usersQuery = usersQuery.eq("business_id", currentProfile.business_id);
      }

      const [
        { data: rolesData, error: rolesError },
        { data: usersData, error: usersError },
      ] = await Promise.all([rolesQuery, usersQuery]);

      if (rolesError) throw rolesError;
      if (usersError) throw usersError;

      const userCounts: Record<string, number> = {};
      (usersData || []).forEach((userRow: { role_id: string | null }) => {
        if (userRow.role_id) {
          userCounts[userRow.role_id] = (userCounts[userRow.role_id] || 0) + 1;
        }
      });

      const formattedRoles: RoleRecord[] = (rolesData || [])
        .filter((row: any) => {
          const roleCode = String(row.role || "").toLowerCase();
          const roleName = String(row.name || "").toLowerCase();
          return roleCode !== "super_admin" && roleName !== "super admin";
        })
        .map((row: any) => ({
          id: row.id,
          name: row.name || "",
          role: row.role || null,
          description: row.description || null,
          permissions: Array.isArray(row.permissions) ? row.permissions : [],
          user_count: userCounts[row.id] || 0,
          created_at: row.created_at || null,
        }));

      setRoles(formattedRoles);

      const previousAuthCache = await db.authCache.get(CURRENT_PROFILE_CACHE_KEY);
      await db.authCache.put({
        ...(previousAuthCache as any),
        key: CURRENT_PROFILE_CACHE_KEY,
        user: {
          ...((previousAuthCache?.user as any) || {}),
          ...currentProfile,
        },
        role: getProfileRole(currentProfile) || previousAuthCache?.role || null,
        permissions: previousAuthCache?.permissions ?? [],
        updated_at: new Date().toISOString(),
      } as any);

      await db.authCache.put({
        key: getRoleCacheKey(currentProfile),
        user: currentProfile,
        role: getProfileRole(currentProfile) || null,
        permissions: [],
        roles: formattedRoles,
        updated_at: new Date().toISOString(),
      } as any);
    } catch (error: any) {
      console.error("Error fetching roles:", error);

      try {
        const profile = cachedProfile || offlineProfileRef.current;
        if (profile?.id) {
          const cachedRoleRow = await db.authCache.get(getRoleCacheKey(profile));
          const fallbackRoles = (cachedRoleRow as any)?.roles;
          if (Array.isArray(fallbackRoles)) {
            setRoles(fallbackRoles as RoleRecord[]);
            setErrorMessage(null);
            return;
          }
        }
      } catch (cacheError) {
        console.error("Roles offline fallback failed:", cacheError);
      }

      setErrorMessage(error?.message || "Waa la awoodi waayey in roles laga soo akhriyo database-ka.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchRoles();
  }, [fetchRoles]);

  const groupedPermissions = useMemo(() => {
    const filtered = AVAILABLE_PERMISSIONS.filter((permission) => {
      const term = permissionSearch.trim().toLowerCase();
      return (
        !term ||
        permission.label.toLowerCase().includes(term) ||
        permission.id.toLowerCase().includes(term) ||
        permission.group.toLowerCase().includes(term)
      );
    });

    return filtered.reduce<Record<string, Permission[]>>((groups, permission) => {
      if (!groups[permission.group]) groups[permission.group] = [];
      groups[permission.group].push(permission);
      return groups;
    }, {});
  }, [permissionSearch]);

  const filteredRoles = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return roles;

    return roles.filter(
      (role) =>
        role.name.toLowerCase().includes(term) ||
        (role.role || "").toLowerCase().includes(term) ||
        (role.description || "").toLowerCase().includes(term)
    );
  }, [roles, searchTerm]);

  const totalAssignedUsers = useMemo(
    () => roles.reduce((total, role) => total + role.user_count, 0),
    [roles]
  );

  const openModal = (role: RoleRecord) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setPermissionSearch("");
    setEditingRole(role);

    setFormData({
      name: role.name,
      role: role.role || "",
      description: role.description || "",
      permissions: [...role.permissions],
    });

    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setIsModalOpen(false);
    setEditingRole(null);
    setFormData({ ...EMPTY_FORM });
    setPermissionSearch("");
  };

  const togglePermission = (permissionId: string) => {
    setFormData((previous) => ({
      ...previous,
      permissions: previous.permissions.includes(permissionId)
        ? previous.permissions.filter((id) => id !== permissionId)
        : [...previous.permissions, permissionId],
    }));
  };

  const toggleGroup = (groupPermissions: Permission[]) => {
    const ids = groupPermissions.map((permission) => permission.id);
    const allSelected = ids.every((id) => formData.permissions.includes(id));

    setFormData((previous) => ({
      ...previous,
      permissions: allSelected
        ? previous.permissions.filter((id) => !ids.includes(id))
        : Array.from(new Set([...previous.permissions, ...ids])),
    }));
  };

  const handleSaveRole = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!editingRole) return;

    if (!navigator.onLine) {
      setErrorMessage(
        "Role lama beddeli karo marka offline la yahay. Internetka ku xir kadib isku day."
      );
      return;
    }

    const name = formData.name.trim();
    const roleCode = normalizeCode(formData.role || name);

    if (!name || !roleCode) {
      setErrorMessage("Fadlan hubi magaca iyo koodhka Role-ka.");
      return;
    }

    const duplicate = roles.find(
      (role) =>
        role.id !== editingRole.id &&
        (
          (role.role || "").toLowerCase() === roleCode ||
          role.name.trim().toLowerCase() === name.toLowerCase()
        )
    );

    if (duplicate) {
      setErrorMessage("Role magacan ama koodhkan wata ayaa hore u jira.");
      return;
    }

    const payload = {
      name,
      role: roleCode,
      description: formData.description.trim() || null,
      permissions: Array.from(new Set(formData.permissions)),
    };

    try {
      setSaving(true);
      setErrorMessage(null);
      setSuccessMessage(null);

      const { error } = await supabase
        .from("roles")
        .update(payload)
        .eq("id", editingRole.id);

      if (error) throw error;

      const auditSaved = await writeAuditLog(
        "UPDATE",
        editingRole.id,
        {
          name: editingRole.name,
          role: editingRole.role,
          description: editingRole.description,
          permissions: editingRole.permissions,
        },
        payload
      );

      await fetchRoles(true);

      setSuccessMessage("Role-ka si guul leh ayaa loo cusboonaysiiyey.");

      if (!auditSaved) {
        setErrorMessage(
          "Role-ka waa la kaydiyey, balse Audit Log lama qorin. Hubi RLS-ka iyo schema-da audit_logs."
        );
      }

      setIsModalOpen(false);
      setEditingRole(null);
      setFormData({ ...EMPTY_FORM });
    } catch (error: any) {
      console.error("Error updating role:", error);
      setErrorMessage(error?.message || "Role-ka lama cusboonaysiin karin.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRole = async (role: RoleRecord) => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setErrorMessage("Role lama tirtiri karo marka offline la yahay. Internetka ku xir kadib isku day.");
      return;
    }
    if (role.user_count > 0) {
      setErrorMessage(
        `Role-kan waxaa isticmaala ${role.user_count} qof. Marka hore users-ka u wareeji role kale.`
      );
      return;
    }

    const confirmed = window.confirm(
      `Ma hubtaa inaad tirtirayso "${role.name}"? Tallaabadan dib looma celin karo.`
    );
    if (!confirmed) return;

    try {
      setDeletingId(role.id);
      setErrorMessage(null);
      setSuccessMessage(null);

      const { error } = await supabase.from("roles").delete().eq("id", role.id);
      if (error) throw error;

      const auditSaved = await writeAuditLog(
        "DELETE",
        role.id,
        {
          name: role.name,
          role: role.role,
          description: role.description,
          permissions: role.permissions,
        },
        null
      );

      setRoles((previous) => previous.filter((item) => item.id !== role.id));
      setSuccessMessage(`Role-ka "${role.name}" waa la tirtiray.`);
      if (!auditSaved) {
        setErrorMessage("Role-ka waa la tirtiray, balse Audit Log lama qorin. Hubi RLS-ka iyo schema-da audit_logs.");
      }
    } catch (error: any) {
      console.error("Error deleting role:", error);
      setErrorMessage(error?.message || "Role-kan lama tirtiri karin.");
    } finally {
      setDeletingId(null);
    }
  };

  const cardClass = darkMode
    ? "border-slate-700/80 bg-slate-900/65 text-slate-100"
    : "border-slate-200 bg-white text-slate-900";

  return (
     <div
      className={`relative w-full min-w-0 min-h-screen p-1.5 sm:p-2 lg:p-3 space-y-5 transition-colors duration-300 overflow-x-hidden font-sans ${
        darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
      }`}
    >
      {/* Background Ambient Layers with Blue Glowing Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && (
          <>
            <div
              className="absolute rounded-full filter blur-[24px] animate-pulse"
              style={{
                bottom: '-720px',
                left: '-150px',
                width: '750px',
                height: '750px',
                background: 'radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)',
                boxShadow: 'inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)'
              }}
            />
            <div
              className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40"
              style={{
                background: 'radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)',
                boxShadow: '0 0 100px rgba(59, 130, 246, 0.4)'
              }}
            />
          </>
        )}

        {!darkMode && (
          <>
            <div className="absolute top-[15%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
            <div className="absolute top-[18%] -right-[80px] w-[220px] h-[220px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
          </>
        )}

        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59, 130, 246, ${darkMode ? '0.22' : '0.08'}), transparent)`
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${darkMode ? 'rgba(255, 255, 255, 0.07)' : 'rgba(15, 23, 42, 0.035)'} 1.4px, transparent 1.4px)`,
            backgroundSize: '28px 28px'
          }}
        />

        <svg className="w-full h-full" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
          <defs>
            <linearGradient id="waveRibbonGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2" />
              <stop offset="35%" stopColor="#60A5FA" stopOpacity="1" />
              <stop offset="70%" stopColor="#3B82F6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.2" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={darkMode ? "6" : "2"} result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <g filter="url(#glow)" style={{ stroke: 'url(#waveRibbonGrad)', strokeWidth: darkMode ? '2px' : '1.2px', fill: 'none', opacity: darkMode ? 0.95 : 0.65 }}>
            <path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" />
            <path d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365" opacity="0.7" />
            <path d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350" opacity="0.4" />
          </g>
        </svg>
      </div>

      <div className={`w-full max-w-none p-3 sm:p-4 lg:p-5 space-y-6 lg:space-y-7 rounded-2xl border shadow-sm relative overflow-hidden ${
        darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
      }`}>
        {/* Page header */}
        <div className="mx-auto mb-6 max-w-7xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border sm:h-12 sm:w-12 ${
                  darkMode
                    ? "border-blue-400/20 bg-blue-500/15 text-blue-300"
                    : "border-blue-200 bg-blue-100 text-blue-700"
                }`}
              >
                <ShieldCheck size={24} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg font-extrabold tracking-tight sm:text-2xl">
                    Roles & Permissions
                  </h1>
                  <span
                    className={`rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider sm:text-[10px] ${
                      darkMode
                        ? "border-blue-400/25 bg-blue-500/10 text-blue-300"
                        : "border-blue-200 bg-blue-50 text-blue-700"
                    }`}
                  >
                    <Lock className="mr-1 inline" size={11} />
                    Access control
                  </span>
                  <span className={`rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${
                    isOnline
                      ? darkMode ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-400" : "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : darkMode ? "border-amber-500/25 bg-amber-500/10 text-amber-300" : "border-amber-200 bg-amber-50 text-amber-700"
                  }`}>
                    {isOnline ? "Online" : "Offline · Cached"}
                  </span>
                </div>
                <p className={`mt-1 text-xs leading-relaxed sm:text-sm ${mutedClass}`}>
                  Maamul doorarka shaqaalaha iyo awoodaha ay ku isticmaali karaan system-ka.
                </p>
              </div>
            </div>

            {/* Controls Right Header */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold border ${
                  isOnline
                    ? darkMode
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : darkMode
                      ? "border-amber-500/30 bg-amber-500/10 text-amber-400"
                      : "border-amber-200 bg-amber-50 text-amber-700"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isOnline ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                  }`}
                />
                {isOnline ? "Online" : "Offline"}
              </div>

              <button
                type="button"
                onClick={() => void fetchRoles(true)}
                disabled={refreshing || loading}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold border cursor-pointer transition disabled:opacity-50 ${
                  darkMode
                    ? "border-slate-700 bg-[#1E293B] text-slate-200 hover:bg-slate-700"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "animate-spin text-blue-400" : ""}
                />
                <span>{refreshing ? "Waa la cusboonaysiinayaa..." : "Cusboonaysii"}</span>
              </button>
            </div>
          </div>

          {/* Summary cards */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className={`rounded-2xl border p-4 ${cardClass}`}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className={`text-xs font-medium ${mutedClass}`}>Wadarta Roles</p>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums">{roles.length}</p>
                </div>
                <div className="rounded-xl bg-blue-500/10 p-2.5 text-blue-400">
                  <ShieldCheck size={21} />
                </div>
              </div>
            </div>

            <div className={`rounded-2xl border p-4 ${cardClass}`}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className={`text-xs font-medium ${mutedClass}`}>Users ku xiran Roles</p>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums">{totalAssignedUsers}</p>
                </div>
                <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400">
                  <Users size={21} />
                </div>
              </div>
            </div>

            <div className={`rounded-2xl border p-4 ${cardClass}`}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className={`text-xs font-medium ${mutedClass}`}>Permissions la heli karo</p>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums">
                    {AVAILABLE_PERMISSIONS.length}
                  </p>
                </div>
                <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-400">
                  <KeyRound size={21} />
                </div>
              </div>
            </div>
          </div>

          {/* Search and refresh */}
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Raadi magaca, koodhka ama faahfaahinta role-ka..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className={`min-h-[42px] w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm outline-none transition focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
              />
            </div>
          </div>
        </div>

        {/* Alerts */}
        {errorMessage && (
          <div className="mx-auto mb-4 flex max-w-7xl items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-400">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="ml-auto shrink-0 rounded-lg p-1 hover:bg-rose-500/10"
              aria-label="Close error"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {successMessage && (
          <div className="mx-auto mb-4 flex max-w-7xl items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-400">
            <Check size={18} className="mt-0.5 shrink-0" />
            <span>{successMessage}</span>
            <button
              type="button"
              onClick={() => setSuccessMessage(null)}
              className="ml-auto shrink-0 rounded-lg p-1 hover:bg-emerald-500/10"
              aria-label="Close success message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Roles grid */}
        {loading ? (
          <div className={`mx-auto flex max-w-7xl flex-col items-center justify-center py-20 ${mutedClass}`}>
            <Loader2 size={32} className="mb-3 animate-spin text-blue-400" />
            <p className="text-sm">Waxaa la soo akhrinayaa Roles...</p>
          </div>
        ) : filteredRoles.length === 0 ? (
          <div className={`mx-auto flex max-w-7xl flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-16 text-center ${panelClass}`}>
            <div className="mb-3 rounded-2xl bg-blue-500/10 p-4 text-blue-400">
              <ShieldCheck size={28} />
            </div>

            <h3 className="font-bold">
              {searchTerm ? "Role lama helin" : "Role lama helin"}
            </h3>

            <p className={`mt-1 max-w-md text-sm ${mutedClass}`}>
              {searchTerm
                ? "Isku day magac ama koodh kale."
                : "Ma jiraan roles la heli karo."}
            </p>
          </div>
        ) : (
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredRoles.map((role) => {
              const code = String(role.role || "").toLowerCase();
              const accent = code.includes("owner")
                ? darkMode ? "border-violet-500/40 bg-violet-500/[0.07]" : "border-violet-200 bg-violet-50/70"
                : code.includes("manager")
                  ? darkMode ? "border-blue-500/40 bg-blue-500/[0.07]" : "border-blue-200 bg-blue-50/70"
                  : code.includes("registrar")
                    ? darkMode ? "border-emerald-500/40 bg-emerald-500/[0.07]" : "border-emerald-200 bg-emerald-50/70"
                    : code.includes("cashier")
                      ? darkMode ? "border-amber-500/40 bg-amber-500/[0.07]" : "border-amber-200 bg-amber-50/70"
                      : code.includes("teacher")
                        ? darkMode ? "border-cyan-500/40 bg-cyan-500/[0.07]" : "border-cyan-200 bg-cyan-50/70"
                        : darkMode ? "border-slate-700/80 bg-slate-800/60" : "border-slate-200 bg-white";
              return (
                <article
                  key={role.id}
                  className={`flex min-w-0 flex-col justify-between rounded-2xl border p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg sm:p-5 ${accent} ${darkMode ? "hover:border-blue-500/50" : "hover:border-blue-300"}`}
                >
                  <div>
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="break-words text-base font-bold sm:text-lg">{role.name}</h3>
                        <span
                          className={`mt-1 inline-flex max-w-full break-all rounded-full border px-2.5 py-1 font-mono text-[10px] ${
                            darkMode
                              ? "border-slate-600 bg-slate-700/70 text-slate-300"
                              : "border-slate-200 bg-slate-100 text-slate-600"
                          }`}
                        >
                          {role.role || "custom_role"}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openModal(role)}
                          disabled={!isOnline}
                          title={!isOnline ? "Internet ayaa loo baahan yahay" : "Wax ka beddel Role"}
                          className={`rounded-lg p-2 transition ${
                            darkMode
                              ? "text-slate-400 hover:bg-blue-500/10 hover:text-blue-400"
                              : "text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                          }`}
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteRole(role)}
                          disabled={!isOnline || deletingId === role.id || role.user_count > 0}
                          title={
                            role.user_count > 0
                              ? "Role-kan users ayaa isticmaalaya"
                              : "Tirtir Role"
                          }
                          className={`rounded-lg p-2 transition disabled:cursor-not-allowed disabled:opacity-30 ${
                            darkMode
                              ? "text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                              : "text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          }`}
                        >
                          {deletingId === role.id ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      </div>
                    </div>

                    <p className={`mt-3 min-h-[40px] text-sm leading-relaxed ${mutedClass}`}>
                      {role.description || "Faahfaahin dheeraad ah lagama qorin role-kan."}
                    </p>

                    <div className="mt-4">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <p className={`text-[11px] font-bold uppercase tracking-wider ${mutedClass}`}>
                          Permissions
                        </p>
                        <span className="rounded-full bg-blue-500/10 px-2 py-1 text-[10px] font-bold text-blue-400">
                          {role.permissions.length} awoodood
                        </span>
                      </div>

                      {role.permissions.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {role.permissions.slice(0, 4).map((permissionId) => {
                            const permission = AVAILABLE_PERMISSIONS.find(
                              (item) => item.id === permissionId
                            );
                            return (
                              <span
                                key={permissionId}
                                className={`max-w-full break-words rounded-lg border px-2 py-1 text-[10px] font-medium ${
                                  darkMode
                                    ? "border-blue-500/20 bg-blue-500/10 text-blue-300"
                                    : "border-blue-200 bg-blue-50 text-blue-700"
                                }`}
                              >
                                {permission?.label || permissionId}
                              </span>
                            );
                          })}
                          {role.permissions.length > 4 && (
                            <span
                              className={`rounded-lg px-2 py-1 text-[10px] font-semibold ${
                                darkMode
                                  ? "bg-slate-700 text-slate-300"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              +{role.permissions.length - 4} kale
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className={`text-xs italic ${mutedClass}`}>
                          Role-kan wali permissions looma qoondeyn.
                        </p>
                      )}
                    </div>
                  </div>

                  <div
                    className={`mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-xs ${
                      darkMode ? "border-slate-700" : "border-slate-200"
                    }`}
                  >
                    <span className={`inline-flex items-center gap-1.5 font-medium ${mutedClass}`}>
                      <Users size={15} />
                      {role.user_count} Isticmaale
                    </span>
                    <span className={`font-mono text-[10px] ${mutedClass}`}>
                      ID: {role.id.slice(0, 8)}...
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/70 p-2 backdrop-blur-sm sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            className={`my-auto flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border shadow-2xl sm:rounded-3xl ${
              darkMode
                ? "border-slate-700 bg-[#111827] text-slate-100"
                : "border-slate-200 bg-white text-slate-900"
            }`}
          >
            {/* Modal header */}
            <div
              className={`flex items-center justify-between gap-3 border-b p-4 sm:p-6 ${
                darkMode ? "border-slate-700" : "border-slate-200"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-xl bg-blue-500/10 p-2.5 text-blue-400">
                  <ShieldCheck size={21} />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-extrabold sm:text-xl">
                    Wax ka beddel Role
                  </h2>
                  <p className={`mt-0.5 text-xs ${mutedClass}`}>
                    Deji magaca, koodhka iyo permissions-ka role-kan.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className={`shrink-0 rounded-xl p-2 transition ${
                  darkMode
                    ? "text-slate-400 hover:bg-slate-700 hover:text-white"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                }`}
                aria-label="Xir"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal form */}
            <form onSubmit={handleSaveRole} className="flex min-h-0 flex-1 flex-col">
              <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold">
                      Magaca Role-ka <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      placeholder="Tusaale: Maamulaha Laanta"
                      value={formData.name}
                      onChange={(event) =>
                        setFormData((previous) => ({ ...previous, name: event.target.value }))
                      }
                      className={`min-h-[42px] w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold">
                      Koodhka Role-ka
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      placeholder="Tusaale: branch_manager"
                      value={formData.role}
                      onChange={(event) =>
                        setFormData((previous) => ({ ...previous, role: event.target.value }))
                      }
                      className={`min-h-[42px] w-full rounded-xl border px-3.5 py-2.5 font-mono text-sm outline-none transition focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                    />
                    <p className={`mt-1 text-[10px] ${mutedClass}`}>
                      Haddii madhan laga tago, koodhka waxaa laga samaynayaa magaca Role-ka.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold">Faahfaahin</label>
                  <textarea
                    rows={3}
                    maxLength={300}
                    placeholder="Sharax shaqada iyo masuuliyadda role-kan..."
                    value={formData.description}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        description: event.target.value,
                      }))
                    }
                    className={`w-full resize-y rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                  />
                </div>

                {/* Permissions section */}
                <div>
                  <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="flex items-center gap-2 text-sm font-bold">
                        <Lock size={16} className="text-blue-400" />
                        Dooro Permissions
                      </h3>
                      <p className={`mt-1 text-xs ${mutedClass}`}>
                        Calaamadee awoodaha uu role-kani yeelanayo.
                      </p>
                    </div>
                    <span className="w-fit rounded-full bg-blue-500/10 px-3 py-1.5 text-xs font-bold text-blue-400">
                      {formData.permissions.length} / {AVAILABLE_PERMISSIONS.length} la doortay
                    </span>
                  </div>

                  <div className="relative mb-3">
                    <Search
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={permissionSearch}
                      onChange={(event) => setPermissionSearch(event.target.value)}
                      placeholder="Raadi permission..."
                      className={`min-h-[40px] w-full rounded-xl border py-2 pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                    />
                  </div>

                  <div className="space-y-3">
                    {Object.entries(groupedPermissions).map(([group, permissions]) => {
                      const allSelected = permissions.every((permission) =>
                        formData.permissions.includes(permission.id)
                      );

                      return (
                        <section
                          key={group}
                          className={`overflow-hidden rounded-xl border ${
                            darkMode ? "border-slate-700" : "border-slate-200"
                          }`}
                        >
                          <div
                            className={`flex items-center justify-between gap-3 px-3 py-2.5 ${
                              darkMode ? "bg-slate-800/80" : "bg-slate-50"
                            }`}
                          >
                            <span className="text-xs font-bold">{group}</span>
                            <button
                              type="button"
                              onClick={() => toggleGroup(permissions)}
                              className="text-[11px] font-semibold text-blue-400 hover:text-blue-300"
                            >
                              {allSelected ? "Ka saar dhammaan" : "Dooro dhammaan"}
                            </button>
                          </div>

                          <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">
                            {permissions.map((permission) => {
                              const checked = formData.permissions.includes(permission.id);

                              return (
                                <label
                                  key={permission.id}
                                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                                    checked
                                      ? darkMode
                                        ? "border-blue-500/50 bg-blue-500/10"
                                        : "border-blue-300 bg-blue-50"
                                      : darkMode
                                        ? "border-slate-700 bg-slate-900/60 hover:border-slate-600"
                                        : "border-slate-200 bg-white hover:border-slate-300"
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => togglePermission(permission.id)}
                                    className="sr-only"
                                  />
                                  <span
                                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                                      checked
                                        ? "border-blue-500 bg-blue-600 text-white"
                                        : darkMode
                                          ? "border-slate-600 bg-slate-800"
                                          : "border-slate-300 bg-white"
                                    }`}
                                  >
                                    {checked && <Check size={11} strokeWidth={3} />}
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block text-xs font-semibold leading-relaxed">
                                      {permission.label}
                                    </span>
                                    <span className={`mt-1 block break-all font-mono text-[9px] ${mutedClass}`}>
                                      {permission.id}
                                    </span>
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </section>
                      );
                    })}

                    {Object.keys(groupedPermissions).length === 0 && (
                      <p className={`rounded-xl border border-dashed p-5 text-center text-xs ${mutedClass}`}>
                        Permission ku habboon raadinta lama helin.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Modal footer */}
              <div
                className={`flex flex-col-reverse gap-2 border-t p-4 sm:flex-row sm:justify-end sm:p-5 ${
                  darkMode ? "border-slate-700 bg-slate-900/70" : "border-slate-200 bg-slate-50"
                }`}
              >
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className={`min-h-[42px] rounded-xl border px-5 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${
                    darkMode
                      ? "border-slate-700 text-slate-300 hover:bg-slate-800"
                      : "border-slate-200 text-slate-700 hover:bg-white"
                  }`}
                >
                  Kansal
                </button>
                <button
                  type="submit"
                  disabled={saving || !formData.name.trim()}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Kaydinaya...
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      Kaydi Isbeddelka
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
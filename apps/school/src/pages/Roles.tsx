"use client";

import React, { useEffect, useState } from "react";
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
  AlertCircle
} from "lucide-react";
import { supabase } from "../lib/supabase";

// Shaxda awoodaha (Permissions) ee nidaamka
const AVAILABLE_PERMISSIONS = [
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

interface Role {
  id: string;
  name: string;
  role: string | null;
  description: string | null;
  permissions: string[];
  user_count?: number;
}

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [darkMode, setDarkMode] = useState(true); // Waxaad ku xiri kartaa Global Theme context-kaaga
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    role: "",
    description: "",
    permissions: [] as string[],
  });

  // Fetch Roles and user counts directly from Supabase DB
  const fetchRoles = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      // 1. Soo qaad liiska roles
      const { data: rolesData, error: rolesError } = await supabase
        .from("roles")
        .select("*")
        .order("created_at", { ascending: true });

      if (rolesError) throw rolesError;

      // 2. Soo qaad tirada isticmaalayaasha (users) mid kasta oo role ah
      const { data: usersData, error: usersError } = await supabase
        .from("users")
        .select("role_id");

      if (usersError) throw usersError;

      // Xisaabi isticmaalayaasha ku xidhan role kasta
      const userCounts: Record<string, number> = {};
      usersData?.forEach((u) => {
        if (u.role_id) {
          userCounts[u.role_id] = (userCounts[u.role_id] || 0) + 1;
        }
      });

      // Ka reeb Super Admin (sida role === 'super_admin' ama name-ka Super Admin)
      const formattedRoles: Role[] = (rolesData || [])
        .filter((r) => {
          const roleCode = (r.role || "").toLowerCase();
          const roleName = (r.name || "").toLowerCase();
          return roleCode !== "super_admin" && roleName !== "super admin";
        })
        .map((r) => ({
          id: r.id,
          name: r.name,
          role: r.role,
          description: r.description,
          permissions: Array.isArray(r.permissions) ? r.permissions : [],
          user_count: userCounts[r.id] || 0,
        }));

      setRoles(formattedRoles);
    } catch (err: any) {
      console.error("Error fetching roles:", err);
      setErrorMessage(err.message || "Waa la awoodi waayay in lagu soo jiido doorarka DB.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleOpenModal = (role?: Role) => {
    if (role) {
      setEditingRole(role);
      setFormData({
        name: role.name,
        role: role.role || "",
        description: role.description || "",
        permissions: role.permissions || [],
      });
    } else {
      setEditingRole(null);
      setFormData({
        name: "",
        role: "",
        description: "",
        permissions: [],
      });
    }
    setIsModalOpen(true);
  };

  const handlePermissionToggle = (permissionId: string) => {
    setFormData((prev) => {
      const exists = prev.permissions.includes(permissionId);
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter((p) => p !== permissionId)
          : [...prev.permissions, permissionId],
      };
    });
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage(null);

    try {
      if (editingRole) {
        // UPDATE DB
        const { error } = await supabase
          .from("roles")
          .update({
            name: formData.name,
            role: formData.role || null,
            description: formData.description || null,
            permissions: formData.permissions,
          })
          .eq("id", editingRole.id);

        if (error) throw error;
      } else {
        // INSERT DB
        const { error } = await supabase.from("roles").insert([
          {
            name: formData.name,
            role: formData.role || formData.name.toLowerCase().replace(/\s+/g, "_"),
            description: formData.description || null,
            permissions: formData.permissions,
          },
        ]);

        if (error) throw error;
      }

      setIsModalOpen(false);
      await fetchRoles();
    } catch (err: any) {
      console.error("Error saving role:", err);
      setErrorMessage(err.message || "Waa la awoodi waayay in la kaydiyo role-kan DB.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRole = async (id: string) => {
    if (!confirm("Ma ziadaa rabtaa inaad tirto Role-kan DB-ga?")) return;

    try {
      setLoading(true);
      const { error } = await supabase.from("roles").delete().eq("id", id);
      if (error) throw error;

      await fetchRoles();
    } catch (err: any) {
      console.error("Error deleting role:", err);
      alert("Cilad ayaa dhacday: " + (err.message || "Waad tiri weyday role-kan DB. Dhiwaa inay isticmaalayaan users."));
    } finally {
      setLoading(false);
    }
  };

  const filteredRoles = roles.filter(
    (r) =>
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.role && r.role.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div
      className={`relative min-h-screen p-4 sm:p-6 md:p-8 space-y-6 transition-colors duration-300 overflow-x-hidden font-sans ${
        darkMode ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"
      }`}
    >
      {/* Background Ambient Layers with Blue Glowing Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && (
          <>
            <div
              className="absolute rounded-full filter blur-[24px] animate-pulse"
              style={{
                bottom: "-720px",
                left: "-150px",
                width: "750px",
                height: "750px",
                background:
                  "radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)",
                boxShadow:
                  "inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)",
              }}
            />
            <div
              className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40"
              style={{
                background:
                  "radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)",
                boxShadow: "0 0 100px rgba(59, 130, 246, 0.4)",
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
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59, 130, 246, ${
              darkMode ? "0.22" : "0.08"
            }), transparent)`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${
              darkMode ? "rgba(255, 255, 255, 0.07)" : "rgba(15, 23, 42, 0.035)"
            } 1.4px, transparent 1.4px)`,
            backgroundSize: "28px 28px",
          }}
        />

        <svg
          className="w-full h-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          fill="none"
        >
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
          <g
            filter="url(#glow)"
            style={{
              stroke: "url(#waveRibbonGrad)",
              strokeWidth: darkMode ? "2px" : "1.2px",
              fill: "none",
              opacity: darkMode ? 0.95 : 0.65,
            }}
          >
            <path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" />
            <path
              d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365"
              opacity="0.7"
            />
            <path
              d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350"
              opacity="0.4"
            />
          </g>
        </svg>
      </div>

      {/* Main Content Container */}
      <div className={`p-6 rounded-3xl border shadow-sm relative overflow-hidden ${
          darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
        }`}>

      <div className="relative z-10">
        {/* Header Section */}
        <div className="max-w-7xl mx-auto mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                <ShieldCheck className="w-8 h-8 text-indigo-500" />
                Doorka & Awoodaha (Roles & Permissions)
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                Maamul doorka isticmaalayaasha iyo awoodaha ay ku leeyihiin nidaamka.
              </p>
            </div>
            <button
              onClick={() => handleOpenModal()}
              className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition shadow-sm hover:shadow"
            >
              <Plus className="w-5 h-5" />
              Abuur Role Cusub
            </button>
          </div>

          {/* Search Bar */}
          <div className="mt-6 relative max-w-md">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Raadi magaca ama koodhka doorka..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-800/80 border border-slate-700 text-slate-100 placeholder-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition"
            />
          </div>
        </div>

        {/* Message alerts */}
        {errorMessage && (
          <div className="max-w-7xl mx-auto mb-6 p-4 bg-rose-950/40 border border-rose-800 text-rose-300 rounded-xl flex items-center gap-3 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="max-w-7xl mx-auto py-20 flex flex-col items-center justify-center text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-400 mb-2" />
            <p className="text-sm">Waxaa la soo jiidayaa doorarka...</p>
          </div>
        ) : (
          /* Grid List for Roles */
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRoles.map((role) => (
              <div
                key={role.id}
                className="bg-slate-800/60 backdrop-blur-md border border-slate-700 rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-lg text-white">{role.name}</h3>
                      <span className="inline-block mt-1 text-xs font-mono bg-slate-700 text-slate-300 px-2.5 py-0.5 rounded-full border border-slate-600">
                        {role.role || "custom_role"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenModal(role)}
                        className="p-1.5 text-slate-400 hover:text-indigo-400 rounded-lg hover:bg-slate-700 transition"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteRole(role.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-700 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-slate-400 text-sm mt-3 line-clamp-2">
                    {role.description || "Faahfaahin kama jirto doorkan."}
                  </p>

                  {/* Permissions list preview */}
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Awoodaha ({role.permissions?.length || 0})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {role.permissions?.slice(0, 4).map((permId) => {
                        const perm = AVAILABLE_PERMISSIONS.find((p) => p.id === permId);
                        return (
                          <span
                            key={permId}
                            className="text-xs bg-indigo-950/60 text-indigo-300 border border-indigo-900/50 px-2 py-1 rounded-md font-medium"
                          >
                            {perm?.label || permId}
                          </span>
                        );
                      })}
                      {(role.permissions?.length || 0) > 4 && (
                        <span className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded-md">
                          +{(role.permissions?.length || 0) - 4} oo kale
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-700/60 flex items-center justify-between text-slate-400 text-xs">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Users className="w-4 h-4 text-slate-400" />
                    {role.user_count ?? 0} Isticmaale
                  </span>
                  <span className="text-slate-400">ID: {role.id.substring(0, 8)}...</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal for Add / Edit Role */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl transition-all text-slate-100">
              {/* Modal Header */}
              <div className="p-6 border-b border-slate-700/60 flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">
                  {editingRole ? "Wax ka baddal Doorka" : "Abuur Role Cusub"}
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-700 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body / Form */}
              <form onSubmit={handleSaveRole} className="p-6 overflow-y-auto space-y-6 flex-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                      Magaca Doorka *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Maamulaha Laanta"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                      Koodhka Doorka (Code)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. branch_admin"
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Faahfaahin
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Ku xus waxa uu doorkan qaban karo..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                  />
                </div>

                {/* Permissions Checklist */}
                <div>
                  <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-indigo-400" />
                    Dooro Awoodaha (Permissions):
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 border border-slate-700 rounded-xl p-4 bg-slate-900/50">
                    {AVAILABLE_PERMISSIONS.map((perm) => {
                      const isChecked = formData.permissions.includes(perm.id);
                      return (
                        <label
                          key={perm.id}
                          onClick={() => handlePermissionToggle(perm.id)}
                          className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                            isChecked
                              ? "bg-indigo-950/50 border-indigo-800 text-indigo-200"
                              : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700/50"
                          }`}
                        >
                          <div
                            className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition ${
                              isChecked
                                ? "bg-indigo-500 border-indigo-500 text-white"
                                : "border-slate-600 bg-slate-800"
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <div>
                            <p className="text-sm font-medium leading-none">{perm.label}</p>
                            <span className="text-[11px] text-slate-400 mt-1 block">
                              {perm.group}
                            </span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Modal Actions */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-slate-700 hover:bg-slate-700 rounded-xl text-slate-300 font-medium text-sm transition"
                  >
                    Kansal
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium text-sm transition shadow-sm flex items-center gap-2 disabled:opacity-50"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    {editingRole ? "Baddal Role-ka" : "Kaydi Role-ka"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
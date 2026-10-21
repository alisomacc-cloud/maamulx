import React, { useState, useEffect } from "react";
import { 
  Shield, 
  Search, 
  Sparkles, 
  RefreshCw, 
  Plus, 
  X, 
  Edit3, 
  Trash2,
  Key,
  Check,
  Lock
} from "lucide-react";
import { useApp } from "../../contexts/appContext";
import { supabase } from "../../lib/supabase";

// --- TILLAABADA 4AAD: HELPER FUNCTION-KA LA SOO KORDHIYAY ---
export const hasPermission = (userPermissions: string[], requiredPermission: string) => {
  return userPermissions.includes(requiredPermission) || userPermissions.includes('all.manage');
};
// -----------------------------------------------------------

interface Role {
  id: string;
  name: string;
  description?: string;
  permissions?: string[];
  created_at?: string;
}

const translations = {
  en: {
    subtitle: "System Management",
    title: "Roles & Permissions",
    rolesCount: "Roles",
    refresh: "Refresh",
    addNew: "Add New Role",
    searchPlaceholder: "Search roles...",
    tableHeader: {
      roleName: "Role Name",
      description: "Description",
      permissions: "Permissions Count",
      action: "Action"
    },
    noResults: "No roles found matching your search.",
    modalTitle: "Add New Role",
    editRoleTitle: "Edit Role",
    roleName: "Role Name",
    description: "Description",
    permissionsLabel: "Permissions",
    cancel: "Cancel",
    save: "Save Role",
    edit: "Edit",
    delete: "Delete",
    showing: "Showing",
    of: "of system roles",
    noPermission: "You do not have permission to perform this action."
  },
  so: {
    subtitle: "Maamulka Nidaamka",
    title: "Doorka & Fasaxyada ",
    rolesCount: "Dooro-ayaal",
    refresh: "Cusboonaysii",
    addNew: "Ku dar Door Cusub",
    searchPlaceholder: "Ku raadi door...",
    tableHeader: {
      roleName: "Magaca Doorka",
      description: "Sharaxaada",
      permissions: "Ttirada Fasaxyada",
      action: "Action"
    },
    noResults: "Lama helin door waafaqsan raadintaada.",
    modalTitle: "Ku dar Door Cusub",
    editRoleTitle: "Wax ka Beddel Doorka",
    roleName: "Magaca Doorka",
    description: "Sharaxaada",
    permissionsLabel: "Fasaxyada (Permissions)",
    cancel: "Jooji",
    save: "Kaydi Doorka",
    edit: "Wax ka beddel",
    delete: "Tirtir",
    showing: "Muujinaya",
    of: "ka mid ah doorka nidaamka",
    noPermission: "Ma haysatid fasax aad fal-kan ku samayso."
  },
  am: {
    subtitle: "የስርዓት አስተዳደር",
    title: "ሚናዎች እና ፈቃዶች",
    rolesCount: "ሚናዎች",
    refresh: "አድስ",
    addNew: "አዲስ ሚና አክል",
    searchPlaceholder: "ሚናዎችን ፈልግ...",
    tableHeader: {
      roleName: "የሚና ስም",
      description: "መግለጫ",
      permissions: "የፈቃዶች ብዛት",
      action: "እርምጃ"
    },
    noResults: "የፍለጋ ውጤት አልተገኘም።",
    modalTitle: "አዲስ ሚና ማከል",
    editRoleTitle: "ሚናን ማስተካከል",
    roleName: "የሚና ስም",
    description: "መግለጫ",
    permissionsLabel: "ፈቃዶች",
    cancel: "ሰርዝ",
    save: "አስቀምጥ",
    edit: "አስተካክል",
    delete: "አጥፋ",
    showing: "በማሳየት ላይ",
    of: "ከአጠቃላይ የስርዓቱ ሚናዎች",
    noPermission: "ይህን እርምጃ ለመፈጸም ፈቃድ የለዎትም።"
  }
};

const AVAILABLE_PERMISSIONS = [
  { id: "users.view", label: "View Users" },
  { id: "users.manage", label: "Manage Users" },
  { id: "roles.manage", label: "Manage Roles & Permissions" },
  { id: "businesses.manage", label: "Manage Businesses" },
  { id: "reports.view", label: "View Reports & Analytics" },
  { id: "settings.manage", label: "System Settings" }
];

export const RolesAndPermissions: React.FC = () => {
  const { darkMode, language } = useApp();
  const t = translations[language as "en" | "so" | "am"] || translations.en;

  // SOO SAARIDA PERMISSIONS-KA ISTICMAALAHA XAADIRKA AH
  // Tani waa tusaale ku meel gaar ah. Xogta dhabta ah ka soo saar state-ka isticmaalahaaga marka aad geliso.
  const currentUserPermissions = ['roles.manage']; 

  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [roles, setRoles] = useState<Role[]>([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    permissions: [] as string[]
  });

  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    permissions: [] as string[]
  });

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('roles')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      if (data) setRoles(data);
    } catch (err) {
      console.error("Error fetching roles:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleCheckboxChange = (permId: string, isEdit: boolean = false) => {
    if (isEdit) {
      setEditForm(prev => ({
        ...prev,
        permissions: prev.permissions.includes(permId)
          ? prev.permissions.filter(p => p !== permId)
          : [...prev.permissions, permId]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        permissions: prev.permissions.includes(permId)
          ? prev.permissions.filter(p => p !== permId)
          : [...prev.permissions, permId]
      }));
    }
  };

  const handleOpenAddModal = () => {
    if (!hasPermission(currentUserPermissions, 'roles.manage')) {
      alert(t.noPermission);
      return;
    }
    setIsModalOpen(true);
  };

  const handleAddRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasPermission(currentUserPermissions, 'roles.manage')) return;

    try {
      const { data, error } = await supabase
        .from('roles')
        .insert([{
          name: formData.name,
          description: formData.description,
          permissions: formData.permissions
        }])
        .select()
        .single();

      if (error) throw error;

      if (data) {
        setRoles([...roles, data]);
        setIsModalOpen(false);
        setFormData({ name: "", description: "", permissions: [] });
      }
    } catch (err) {
      console.error("Error adding role:", err);
      alert("Waa la waayay in la diiwaangeliyo doorka. Fadlan hubi xogta.");
    }
  };

  const handleEdit = (role: Role) => {
    if (!hasPermission(currentUserPermissions, 'roles.manage')) {
      alert(t.noPermission);
      return;
    }
    setSelectedRole(role);
    setEditForm({
      name: role.name,
      description: role.description || "",
      permissions: role.permissions || []
    });
    setIsEditModalOpen(true);
  };

  const saveEdit = async () => {
    if (!selectedRole || !hasPermission(currentUserPermissions, 'roles.manage')) return;

    try {
      const { error } = await supabase
        .from("roles")
        .update({
          name: editForm.name,
          description: editForm.description,
          permissions: editForm.permissions
        })
        .eq("id", selectedRole.id);

      if (error) throw error;

      setRoles(roles.map((r) =>
        r.id === selectedRole.id
          ? { ...r, name: editForm.name, description: editForm.description, permissions: editForm.permissions }
          : r
      ));

      setIsEditModalOpen(false);
    } catch (err) {
      console.error("Error updating role:", err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!hasPermission(currentUserPermissions, 'roles.manage')) {
      alert(t.noPermission);
      return;
    }

    if (!window.confirm("Delete this role?")) return;

    const { error } = await supabase
      .from("roles")
      .delete()
      .eq("id", id);

    if (error) {
      console.log(error);
      return;
    }

    setRoles(roles.filter((r) => r.id !== id));
  };

  const filteredRoles = roles.filter(role => 
    role.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (role.description && role.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className={`relative min-h-screen p-6 md:p-8 transition-colors duration-300 overflow-hidden font-sans ${
      darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
    }`}>
      
      {/* Background Effects copied from PlatformUsers */}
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
                background: 'radial-gradient(circle at 50% 50%, rgba(209, 250, 229, 1) 0%, rgba(16, 185, 129, 0.95) 25%, rgba(5, 150, 105, 0.5) 50%, rgba(11, 17, 32, 0) 75%)',
                boxShadow: 'inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(16, 185, 129, 0.6)'
              }}
            />
            <div 
              className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40"
              style={{
                background: 'radial-gradient(circle, rgba(16, 185, 129, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)',
                boxShadow: '0 0 100px rgba(16, 185, 129, 0.4)'
              }}
            />
          </>
        )}

        {!darkMode && (
          <>
            <div className="absolute top-[15%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#D1FAE5] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(16,185,129,0.2)]" />
            <div className="absolute top-[18%] -right-[80px] w-[220px] h-[220px] rounded-full bg-[#D1FAE5] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(16,185,129,0.2)]" />
          </>
        )}

        <div 
          className="absolute inset-0" 
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(16, 185, 129, ${darkMode ? '0.22' : '0.08'}), transparent)`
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
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.2" />
              <stop offset="35%" stopColor="#34D399" stopOpacity="1" />
              <stop offset="70%" stopColor="#10B981" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.2" />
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

      <div className="relative z-10 space-y-6 max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className={`flex flex-col md:flex-row md:items-center justify-between gap-4 backdrop-blur-xl border p-6 rounded-2xl shadow-2xl transition-colors ${
          darkMode ? 'bg-slate-900/60 border-emerald-500/20' : 'bg-white/80 border-emerald-500/30 shadow-emerald-500/5'
        }`}>
          <div>
            <div className="flex items-center gap-2 text-emerald-500 text-xs font-semibold tracking-wider uppercase mb-1">
              <Sparkles size={14} /> {t.subtitle}
            </div>
            <h1 className={`text-2xl font-black tracking-tight flex items-center gap-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              {t.title}
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-mono">
                {filteredRoles.length} {t.rolesCount}
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={fetchRoles}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm transition-all shadow-md ${
                darkMode ? 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-slate-300' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <RefreshCw size={15} className={loading ? "animate-spin text-emerald-500" : ""} />
              <span>{t.refresh}</span>
            </button>
             
            <button 
              onClick={handleOpenAddModal}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 transition-all transform hover:-translate-y-0.5"
            >
              <Plus size={18} />
              <span>{t.addNew}</span>
            </button>
          </div>
        </div>

        {/* Search Bar Filter */}
        <div className={`flex items-center justify-between gap-4 backdrop-blur-md border p-4 rounded-xl transition-colors ${
          darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white/60 border-slate-200/80 shadow-sm'
        }`}>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 transition-all shadow-inner ${
                darkMode ? 'bg-slate-950/60 border-slate-800 text-slate-200 placeholder-slate-500' : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400'
              }`}
            />
          </div>
        </div>

        {/* Table Section */}
        <div className={`backdrop-blur-xl border rounded-2xl overflow-hidden shadow-2xl transition-colors ${
          darkMode ? 'bg-slate-900/50 border-emerald-500/15' : 'bg-white/80 border-emerald-500/20 shadow-emerald-500/5'
        }`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b text-xs font-semibold uppercase tracking-wider ${
                  darkMode ? 'border-slate-800 bg-slate-950/40 text-slate-400' : 'border-slate-200 bg-slate-100/70 text-slate-600'
                }`}>
                  <th className="py-4 px-6">{t.tableHeader.roleName}</th>
                  <th className="py-4 px-6">{t.tableHeader.description}</th>
                  <th className="py-4 px-6">{t.tableHeader.permissions}</th>
                  <th className="py-4 px-6 text-right">{t.tableHeader.action}</th>
                </tr>
              </thead>
              <tbody className={`divide-y text-sm ${darkMode ? 'divide-slate-800/60' : 'divide-slate-200/60'}`}>
                {filteredRoles.length > 0 ? (
                  filteredRoles.map((role) => (
                    <tr key={role.id} className={`transition-colors group ${darkMode ? 'hover:bg-slate-800/30' : 'hover:bg-slate-50/80'}`}>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 flex items-center justify-center text-white font-bold shadow-md shadow-emerald-500/20 shrink-0">
                            <Shield size={20} />
                          </div>
                          <div>
                            <p className={`font-semibold transition-colors ${darkMode ? 'text-white group-hover:text-emerald-400' : 'text-slate-900 group-hover:text-emerald-600'}`}>
                              {role.name}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <p className={`text-sm ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          {role.description || "No description provided"}
                        </p>
                      </td>

                      <td className="py-4 px-6">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shadow-sm">
                          <Key size={12} />
                          {role.permissions?.length || 0} permissions
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEdit(role)}
                            className={`p-2 rounded-xl border transition-all ${
                              darkMode ? 'bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                            }`}
                          >
                            <Edit3 size={16} className="text-emerald-500" />
                          </button>
                          <button
                            onClick={() => handleDelete(role.id)}
                            className="p-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 transition-all"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-slate-500">
                      {t.noResults}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className={`flex items-center justify-between p-4 border-t text-xs ${
            darkMode ? 'border-slate-800 bg-slate-950/40 text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-600'
          }`}>
            <p>{t.showing} <span className={`font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{filteredRoles.length}</span> {t.of}</p>
          </div>
        </div>
      </div>

      {/* Add Role Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className={`w-full max-w-lg p-6 rounded-2xl shadow-2xl border transition-all ${
            darkMode ? 'bg-slate-900 border-emerald-500/30 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/50">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Shield className="text-emerald-500" size={20} />
                {t.modalTitle}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddRole} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">{t.roleName}</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                  placeholder="e.g. Branch Manager"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">{t.description}</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                  placeholder="Can manage branch activities and staff"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-slate-400">{t.permissionsLabel}</label>
                <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl border ${
                  darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}>
                  {AVAILABLE_PERMISSIONS.map(perm => (
                    <label key={perm.id} className="flex items-center gap-2.5 cursor-pointer text-sm">
                      <input
                        type="checkbox"
                        checked={formData.permissions.includes(perm.id)}
                        onChange={() => handleCheckboxChange(perm.id, false)}
                        className="rounded border-slate-700 text-emerald-500 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                      />
                      <span className={darkMode ? 'text-slate-300' : 'text-slate-700'}>{perm.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/50">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className={`px-4 py-2 rounded-xl border text-sm font-medium ${
                    darkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 hover:from-emerald-600 hover:to-emerald-700"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Role Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className={`w-full max-w-lg rounded-2xl p-6 shadow-2xl border transition-all ${
            darkMode ? 'bg-slate-900 border-emerald-500/30 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/50 mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Edit3 className="text-emerald-500" size={20} />
                {t.editRoleTitle}
              </h3>
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">{t.roleName}</label>
                <input
                  type="text"
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">{t.description}</label>
                <input
                  type="text"
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-slate-400">{t.permissionsLabel}</label>
                <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl border ${
                  darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}>
                  {AVAILABLE_PERMISSIONS.map(perm => (
                    <label key={perm.id} className="flex items-center gap-2.5 cursor-pointer text-sm">
                      <input
                        type="checkbox"
                        checked={editForm.permissions.includes(perm.id)}
                        onChange={() => handleCheckboxChange(perm.id, true)}
                        className="rounded border-slate-700 text-emerald-500 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                      />
                      <span className={darkMode ? 'text-slate-300' : 'text-slate-700'}>{perm.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/50">
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className={`px-4 py-2 rounded-xl border text-sm font-medium ${
                    darkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {t.cancel}
                </button>
                <button
                  onClick={saveEdit}
                  className="px-5 py-2 rounded-xl bg-emerald-500 text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 hover:bg-emerald-600"
                >
                  {t.save}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default RolesAndPermissions;
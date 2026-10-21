import React, { useState, useEffect } from "react";
import { 
  Users, 
  Search, 
  Shield, 
  CheckCircle2, 
  XCircle, 
  MoreVertical, 
  UserPlus, 
  Phone, 
  Lock, 
  Unlock,
  Sparkles,
  RefreshCw,
  X,
  User,
  Key,
  Edit3,
  Trash2,
  Mail,
  ShieldAlert
} from "lucide-react";
import { useApp } from "../../contexts/appContext";
import { supabase } from "../../lib/supabase";

interface PlatformAdminProfile {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  status: 'active' | 'suspended';
  created_at: string;
  is_super_admin: boolean;
}

const translations = {
  en: {
    subtitle: "System Security & Administration",
    title: "Platform Admins",
    usersCount: "Admins",
    refresh: "Refresh",
    addNew: "Add New Admin",
    searchPlaceholder: "Search admin by name or email...",
    allStatuses: "All Statuses",
    active: "Active",
    suspended: "Suspended",
    tableHeader: {
      adminInfo: "Admin Name & Email",
      phone: "Phone",
      role: "System Role",
      status: "Status",
      action: "Action"
    },
    noResults: "No platform admins found matching your search.",
    showing: "Showing",
    of: "of system administrators",
    prev: "Previous",
    next: "Next",
    suspend: "Suspend Admin",
    activate: "Activate Admin",
    modalTitle: "Add New Platform Admin",
    fullName: "Full Name",
    email: "Email Address",
    password: "Password",
    phone: "Phone Number",
    cancel: "Cancel",
    save: "Save Admin",
    editAdminTitle: "Edit Platform Admin",
    edit: "Edit",
    delete: "Delete",
    roleLabel: "Admin Level",
    superAdmin: "Super Administrator"
  },
  so: {
    subtitle: "Amniga Nidaamka & Maamulka",
    title: "Platform Admins",
    usersCount: "Maamulayaal",
    refresh: "Cusboonaysii",
    addNew: "Ku dar Admin Cusub",
    searchPlaceholder: "Ku raadi magac ama email...",
    allStatuses: "Dhammaan Xaaladaha",
    active: "Shaqeeya (Active)",
    suspended: "Xanniban (Suspended)",
    tableHeader: {
      adminInfo: "Magaca & E-mail-ka",
      phone: "Telefoonka",
      role: "Doorka Nidaamka",
      status: "Xaaladda",
      action: "Action"
    },
    noResults: "Lama helin admin waafaqsan raadintaada.",
    showing: "Muujinaya",
    of: "ka mid ah maamulayaasha nidaamka",
    prev: "Dib u Noqo",
    next: "Hore",
    suspend: "Xannibi Admin-ka",
    activate: "Daar Admin-ka",
    modalTitle: "Ku dar Admin Cusub oo Platform-ka ah",
    fullName: "Magaca oo Saddexan",
    email: "Cinwaanka E-mail-ka",
    password: "Furaha Sireed (Password)",
    phone: "Telefoonka",
    cancel: "Jooji",
    save: "Kaydi Admin-ka",
    editAdminTitle: "Wax ka Beddel Admin-ka",
    edit: "Wax ka beddel",
    delete: "Tirtir",
    roleLabel: "Heerka Maamulka",
    superAdmin: "Super Administrator"
  },
  am: {
    subtitle: "የስርዓት ደህንነት እና አስተዳደር",
    title: "የፕላትፎርም አስተዳዳሪዎች",
    usersCount: "አስተዳዳሪዎች",
    refresh: "አድስ",
    addNew: "አዲስ አስተዳዳሪ አክል",
    searchPlaceholder: "በስም ወይም በኢሜል ይፈልጉ...",
    allStatuses: "ሁሉም ሁኔታዎች",
    active: "ንቁ",
    suspended: "የታገደ",
    tableHeader: {
      adminInfo: "የአስተዳዳሪ ስም እና ኢሜል",
      phone: "ስልክ",
      role: "የስርዓት ሚና",
      status: "ሁኔታ",
      action: "እርምጃ"
    },
    noResults: "ምንም አስተዳዳሪ አልተገኘም።",
    showing: "በማሳየት ላይ",
    of: "ከአጠቃላይ የስርዓቱ አስተዳዳሪዎች",
    prev: "ቀድመው የነበሩ",
    next: "ቀጣይ",
    suspend: "አስተዳዳሪውን አግድ",
    activate: "አስተዳዳሪውን አንቃ",
    modalTitle: "አዲስ የፕላትፎርም አስተዳዳሪ ማከል",
    fullName: "ሙሉ ስም",
    email: "የኢሜል አድራሻ",
    password: "የሚስጥር ቁጥር",
    phone: "ስልክ ቁጥር",
    cancel: "ሰርዝ",
    save: "አስቀምጥ",
    editAdminTitle: "አስተዳዳሪን ማስተካከል",
    edit: "አስተካክል",
    delete: "አጥፋ",
    roleLabel: "የአስተዳዳሪ ደረጃ",
    superAdmin: "ሱፐር አስተዳዳሪ"
  }
};

export const PlatformAdmins: React.FC = () => {
  const { darkMode, language } = useApp();
  const t = translations[language as "en" | "so" | "am"] || translations.en;

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [admins, setAdmins] = useState<PlatformAdminProfile[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [isModalOpen, setIsModalOpen] = useState(false);
const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    is_super_admin: true,
    admin_role: "super_admin",
    branch_id: null as number | null,
    business_id: ""
  });

  const [selectedAdmin, setSelectedAdmin] = useState<PlatformAdminProfile | null>(null);
  const [showMenu, setShowMenu] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const [editForm, setEditForm] = useState({
    name: "",
    phone: ""
  });

  // Akhrinta dhammaan Admins-ka ka soo jeeda miiska `users` halka `is_super_admin` uu yahay true
  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('is_super_admin', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setAdmins(data);
    } catch (err) {
      console.error("Error fetching platform admins:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const handleEdit = (admin: PlatformAdminProfile) => {
    setSelectedAdmin(admin);
    setEditForm({
      name: admin.name,
      phone: admin.phone || ""
    });
    setIsEditModalOpen(true);
    setShowMenu(null);
  };

  const saveEdit = async () => {
    if (!selectedAdmin) return;

    const { error } = await supabase
      .from("users")
      .update({
        name: editForm.name,
        phone: editForm.phone
      })
      .eq("id", selectedAdmin.id);

    if (error) {
      console.log(error);
      return;
    }

    setAdmins(admins.map((a) =>
      a.id === selectedAdmin.id
        ? {
            ...a,
            name: editForm.name,
            phone: editForm.phone
          }
        : a
    ));

    setIsEditModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this admin?")) return;

    const { error } = await supabase
      .from("users")
      .delete()
      .eq("id", id);

    if (error) {
      console.log(error);
      return;
    }

    setAdmins(admins.filter((a) => a.id !== id));
    setShowMenu(null);
  };

  // Abuurista Admin-ka oo lagu darayo is_super_admin: true[cite: 7]
// Abuurista Admin-ka oo la saxay si uu u qaato branch_id iyo role-ka saxda ah
  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // 1. Ku diiwaangeli Auth.users (Authentication)
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });

      if (authError) throw authError;
      const userId = authData.user?.id;

      if (userId) {
        // 2. Geli miiska `users` (Public Users Profile)
        const { error: profileError } = await supabase
          .from('users')
          .insert([{
            id: userId,
            name: formData.name,
            phone: formData.phone,
            status: 'active',
            is_super_admin: formData.is_super_admin,
            branch_id: formData.branch_id,
            business_id: formData.business_id || null
          }]);

        if (profileError) throw profileError;

        // 3. Geli miiska `admins` (Platform Admins / System Managers)
        const { data: adminData, error: adminError } = await supabase
          .from('admins')
          .insert([{
            id: userId,
            email: formData.email,
            role: formData.admin_role, // Isticmaal qiimaha saxda ah ee foomka ka yimid
            branch_id: formData.branch_id,
            business_id: formData.business_id || null
          }])
          .select()
          .single();

        if (adminError) throw adminError;

        if (adminData) {
          fetchAdmins();
          setIsModalOpen(false);
          setFormData({ 
            name: "", 
            email: "", 
            password: "", 
            phone: "", 
            is_super_admin: true,
            admin_role: "super_admin",
            branch_id: null,
            business_id: ""
          });
        }
      }
    } catch (err: any) {
      console.error("Error adding admin:", err);
      alert("Waa la waayay in la diiwaangeliyo admin-ka cusub: " + (err.message || ""));
    }
  };

  const toggleAdminStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      const { error } = await supabase
        .from('users')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;

      setAdmins(admins.map(admin => {
        if (admin.id === id) {
          return { ...admin, status: newStatus as 'active' | 'suspended' };
        }
        return admin;
      }));
    } catch (err) {
      console.error("Error updating admin status:", err);
    } 
  };

  const filteredAdmins = admins.filter(admin => {
    const matchesSearch = admin.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          admin.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || admin.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredAdmins.length / itemsPerPage) || 1;
  const paginatedAdmins = filteredAdmins.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className={`relative min-h-screen p-4 sm:p-6 md:p-8 transition-colors duration-300 overflow-hidden font-sans ${
      darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
    }`}>
      
      {/* Background Glow, Wave & Grid Effects */}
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
        <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 backdrop-blur-xl border p-4 sm:p-6 rounded-2xl shadow-2xl transition-colors ${
          darkMode ? 'bg-slate-900/60 border-emerald-500/20' : 'bg-white/80 border-emerald-500/30 shadow-emerald-500/5'
        }`}>
          <div>
            <div className="flex items-center gap-2 text-emerald-500 text-xs font-semibold tracking-wider uppercase mb-1">
              <Sparkles size={14} /> {t.subtitle}
            </div>
            <h1 className={`text-xl sm:text-2xl font-black tracking-tight flex flex-wrap items-center gap-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              {t.title}
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-mono">
                {filteredAdmins.length} {t.usersCount}
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
            <button 
              onClick={fetchAdmins}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm transition-all shadow-md ${
                darkMode ? 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-slate-300' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <RefreshCw size={15} className={loading ? "animate-spin text-emerald-500" : ""} />
              <span>{t.refresh}</span>
            </button>
             
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 transition-all transform hover:-translate-y-0.5"
            >
              <UserPlus size={18} />
              <span>{t.addNew}</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className={`flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-md border p-4 rounded-xl transition-colors ${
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

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className={`flex items-center gap-2 border rounded-xl px-3 py-2 w-full sm:w-auto ${
              darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <ShieldAlert size={15} className="text-emerald-500 shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`bg-transparent text-sm focus:outline-none cursor-pointer w-full sm:w-auto ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}
              >
                <option value="all" className={darkMode ? "bg-slate-900" : "bg-white"}>{t.allStatuses}</option>
                <option value="active" className={darkMode ? "bg-slate-900" : "bg-white"}>{t.active}</option>
                <option value="suspended" className={darkMode ? "bg-slate-900" : "bg-white"}>{t.suspended}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Admins Table Card */}
        <div className={`backdrop-blur-xl border rounded-2xl overflow-hidden shadow-2xl transition-colors ${
          darkMode ? 'bg-slate-900/50 border-emerald-500/15' : 'bg-white/80 border-emerald-500/20 shadow-emerald-500/5'
        }`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className={`border-b text-xs font-semibold uppercase tracking-wider ${
                  darkMode ? 'border-slate-800 bg-slate-950/40 text-slate-400' : 'border-slate-200 bg-slate-100/70 text-slate-600'
                }`}>
                  <th className="py-4 px-6">{t.tableHeader.adminInfo}</th>
                  <th className="py-4 px-6">{t.tableHeader.phone}</th>
                  <th className="py-4 px-6">{t.tableHeader.role}</th>
                  <th className="py-4 px-6">{t.tableHeader.status}</th>
                  <th className="py-4 px-6 text-right">{t.tableHeader.action}</th>
                </tr>
              </thead>
              <tbody className={`divide-y text-sm ${darkMode ? 'divide-slate-800/60' : 'divide-slate-200/60'}`}>
                {paginatedAdmins.length > 0 ? (
                  paginatedAdmins.map((admin) => (
                    <tr key={admin.id} className={`transition-colors group ${darkMode ? 'hover:bg-slate-800/30' : 'hover:bg-slate-50/80'}`}>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white font-bold shadow-md shadow-emerald-500/20 shrink-0">
                            {admin.name?.charAt(0) || "A"}
                          </div>
                          <div>
                            <p className={`font-semibold transition-colors ${darkMode ? 'text-white group-hover:text-emerald-400' : 'text-slate-900 group-hover:text-emerald-600'}`}>
                              {admin.name}
                            </p>
                            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                              <Mail size={12} className="text-emerald-500 shrink-0" /> <span className="truncate max-w-[180px] sm:max-w-xs">{admin.email || "No email"}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <div className={`flex items-center gap-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          <Phone size={15} className="text-emerald-500 shrink-0" />
                          <span>{admin.phone || "Lama hayo"}</span>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium border bg-purple-500/10 text-purple-400 border-purple-500/20 shadow-sm whitespace-nowrap">
                          <Shield size={12} />
                          {t.superAdmin}
                        </span>
                      </td>

                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                          admin.status === 'active'
                            ? "bg-emerald-500/15 text-emerald-500 border border-emerald-500/30"
                            : "bg-red-500/15 text-red-500 border border-red-500/30"
                        }`}>
                          {admin.status === 'active' ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                          {admin.status === 'active' ? t.active : t.suspended}
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => toggleAdminStatus(admin.id, admin.status)}
                            title={admin.status === 'active' ? t.suspend : t.activate}
                            className={`p-2 rounded-xl transition-all ${
                              admin.status === 'active'
                                ? "bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20"
                                : "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border border-emerald-500/20"
                            }`}
                          >
                            {admin.status === 'active' ? <Lock size={16} /> : <Unlock size={16} />}
                          </button>
                          
                          <div className="relative">
                            <button
                              onClick={() => setShowMenu(showMenu === admin.id ? null : admin.id)}
                              className={`p-2 rounded-xl border transition-all ${
                                darkMode ? 'bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                              }`}
                            >
                              <MoreVertical size={16} />
                            </button>

                            {showMenu === admin.id && (
                              <div className={`absolute right-0 mt-2 w-40 rounded-xl shadow-2xl z-50 overflow-hidden border ${
                                darkMode ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
                              }`}>
                                <button
                                  onClick={() => handleEdit(admin)}
                                  className={`w-full flex items-center gap-2 px-4 py-2.5 text-xs font-medium transition-colors ${
                                    darkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                                  }`}
                                >
                                  <Edit3 size={14} className="text-emerald-500" /> {t.edit}
                                </button>
                                <button
                                  onClick={() => handleDelete(admin.id)}
                                  className={`w-full flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-red-500 transition-colors ${
                                    darkMode ? 'hover:bg-red-500/10' : 'hover:bg-red-500/10'
                                  }`}
                                >
                                  <Trash2 size={14} /> {t.delete}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-500">
                      {t.noResults}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className={`flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t text-xs ${
            darkMode ? 'border-slate-800 bg-slate-950/40 text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-600'
          }`}>
            <p>{t.showing} <span className={`font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{paginatedAdmins.length}</span> {t.of}</p>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className={`px-3 py-1.5 rounded-lg border disabled:opacity-50 ${
                  darkMode ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300' : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                {t.prev}
              </button>
              <button 
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 rounded-lg bg-emerald-500 text-white font-medium shadow-md shadow-emerald-500/20 disabled:opacity-50"
              >
                {t.next}
              </button>
            </div>
          </div>
        </div>
      </div>

    {/* Add Admin Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className={`w-full max-w-lg p-6 rounded-2xl shadow-2xl border transition-all max-h-[90vh] overflow-y-auto ${
            darkMode ? 'bg-slate-900 border-emerald-500/30 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/50">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <UserPlus className="text-emerald-500" size={20} />
                {t.modalTitle}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddAdmin} className="space-y-4 mt-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">{t.fullName}</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={`w-full border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                    placeholder="Mohamed Ali"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">{t.email}</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={`w-full border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                    placeholder="admin@maamulx.com"
                  />
                </div>
              </div>

              {/* Password & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">{t.password}</label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="password"
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className={`w-full border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 ${
                        darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                      placeholder="••••••••"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">{t.phone}</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="text"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className={`w-full border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 ${
                        darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                      placeholder="+2529..."
                    />
                  </div>
                </div>
              </div>

              {/* Laba Berrinood ee Cusub: Admin Role & Branch ID (Sida ku xusan Database-ka) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Admin Role (system_manager ama branch_admin) */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">Admin Role</label>
                  <select
                    value={formData.admin_role || "system_manager"}
                    onChange={(e) => setFormData({ ...formData, admin_role: e.target.value, is_super_admin: e.target.value === 'system_manager' })}
                    className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  >
                    <option value="system_manager">System manager</option>
                    <option value="owner">Owner</option>
                     <option value="manager">Manager</option>
                  </select>
                </div>

                {/* Branch ID (Haddii uu leeyahay laan gaar ah) */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">Branch ID (Optional)</label>
                  <input
                    type="number"
                    value={formData.branch_id || ""}
                    onChange={(e) => setFormData({ ...formData, branch_id: e.target.value ? Number(e.target.value) : null })}
                    className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                    placeholder="e.g. 1"
                  />
                </div>
              </div>

              {/* Business ID (Haddii loo baahdo in lagu xiro Shirkad / Business) */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">Business UUID (Optional)</label>
                <input
                  type="text"
                  value={formData.business_id || ""}
                  onChange={(e) => setFormData({ ...formData, business_id: e.target.value })}
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                  placeholder="Business UUID (e.g. c3ca...)"
                />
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

      {/* Edit Admin Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className={`w-full max-w-md rounded-2xl p-6 shadow-2xl border transition-all max-h-[90vh] overflow-y-auto ${
            darkMode ? 'bg-slate-900 border-emerald-500/30 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/50 mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Edit3 className="text-emerald-500" size={20} />
                {t.editAdminTitle}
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
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">{t.fullName}</label>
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
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">{t.phone}</label>
                <input
                  type="text"
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                />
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

export default PlatformAdmins;
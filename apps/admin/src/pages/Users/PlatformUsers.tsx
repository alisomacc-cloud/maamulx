import React, { useState, useEffect } from "react";
import { 
  Users, 
  Search, 
  Filter, 
  Shield, 
  Building2, 
  MapPin, 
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
  Briefcase,
  Edit3,
  Trash2
} from "lucide-react";
import { useApp } from "../../contexts/appContext";
import { supabase } from "../../lib/supabase";

interface UserProfile {
  id: string;
  name: string;
  phone: string;
  username?: string;
  status: 'active' | 'suspended';
  created_at: string;
  is_super_admin: boolean;
  role_id?: string;
  business?: {
    name: string;
    business_type: string;
  };
  branch?: {
    name: string;
    city: string;
  };
  role?: {
    name: string;
  };
}

interface RoleItem {
  id: string;
  name: string;
  description?: string;
}

const translations = {
  en: {
    subtitle: "System & Business Management",
    title: "Platform Users & Agents",
    usersCount: "Users",
    refresh: "Refresh",
    addNew: "Add New User / Agent",
    searchPlaceholder: "Search by name, phone or username...",
    allStatuses: "All Statuses",
    allCategories: "All Categories",
    active: "Active",
    suspended: "Suspended",
    tableHeader: {
      userPhone: "User & Phone",
      business: "Business / Company",
      branchCity: "Branch & City",
      role: "Role",
      status: "Status",
      action: "Action"
    },
    independent: "Independent / Platform",
    noResults: "No users found matching your search.",
    showing: "Showing",
    of: "of system users",
    prev: "Previous",
    next: "Next",
    suspend: "Suspend User",
    activate: "Activate User",
    modalTitle: "Register New User or Platform Agent",
    fullName: "Full Name",
    username: "Email / Username (For Login)",
    password: "Password",
    phone: "Phone Number",
    businessName: "Business Name (Optional for Agents)",
    businessType: "Business Type being registered",
    selectType: "Select Category",
    school: "School",
    restaurant: "Restaurant",
    services: "Services",
    retail: "Retail",
    cancel: "Cancel",
    save: "Save & Create Auth",
    editUserTitle: "Edit User",
    edit: "Edit",
    delete: "Delete",
    selectRole: "Select System Role",
    roleLabel: "Role Type",
    rolesList: {
      owner: "Business Owner",
      agent: "Platform Agent / Supporter",
      manager: "Manager",
      teacher: "Teacher / Staff",
      admin: "System Admin"
    }
  },
  so: {
    subtitle: "Maamulka Nidaamka & Ganacsiyada",
    title: "Isticmaalayaasha & Wakiillada",
    usersCount: "Macaamiilka",
    refresh: "Cusboonaysii",
    addNew: "Ku dar Macmiil / Wakiil Cusub",
    searchPlaceholder: "Ku raadi magac, telefoon ama username...",
    allStatuses: "Dhammaan Xaaladaha",
    allCategories: "Dhammaan Qaybaha",
    active: "Shaqeeya ",
    suspended: "Xanniban ",
    tableHeader: {
      userPhone: "Macmiil-ka & Telefoonka",
      business: "Ganacsiga / Shirkadda",
      branchCity: "Laanta & Magaalada",
      role: "Doorka",
      status: "Xaaladda",
      action: "Action"
    },
    independent: "Madaxbanaan",
    noResults: "Lama helin macmiil waafaqsan raadintaada.",
    showing: "Muujinaya",
    of: "ka mid ah macmiil-ka nidaamka",
    prev: "Dib u Noqo",
    next: "Hore",
    suspend: "Xannibi Macmiil-ka",
    activate: "Daar Macmiil-ka",
    modalTitle: "Diiwaangeli Macmiil ama Wakiil ",
    fullName: "Magaca oo Saddexan",
    username: "Email-ka ama Username-ka ",
    password: "Number Sireed",
    phone: "Telefoonka",
    businessName: "Magaca Ganacsiga (Haddii uu leeyahay)",
    businessType: "Nooca Ganacsiga Ladiwaangalinayo",
    selectType: "Dooro Nooca Ganacsiga",
    school: "Dugsiga / School",
    restaurant: "Maqaayadda / Restaurant",
    services: "Adeegyada / Services",
    retail: "Bakhaar / Retail",
    cancel: "Jooji",
    save: "Kaydi & Samee Auth",
    editUserTitle: "Wax ka Beddel Macmiil-ka",
    edit: "Wax ka beddel",
    delete: "Tirtir",
    selectRole: "Doorka Nidaamka (Role)",
    roleLabel: "Nooca Doorka",
    rolesList: {
      owner: "Milkiilaha ",
      agent: "Wakiilka Suuqgeyn",
      manager: "Maamule",
      teacher: "Macallin / Shaqaale",
      admin: "Maamulaha Nidaamka"
    }
  },
  am: {
    subtitle: "የስርዓት እና ንግድ አስተዳደር",
    title: "የፕላትፎርም ተጠቃሚዎች እና ወኪሎች",
    usersCount: "ተጠቃሚዎች",
    refresh: "አድስ",
    addNew: "አዲስ ተጠቃሚ / ወኪል አክል",
    searchPlaceholder: "በስም፣ በስልክ ወይም በዩዘርናም ይፈልጉ...",
    allStatuses: "ሁሉም ሁኔታዎች",
    allCategories: "ሁሉም ምድቦች",
    active: "ንቁ",
    suspended: "የታገደ",
    tableHeader: {
      userPhone: "ተጠቃሚ እና ስልክ",
      business: "ንግድ / ድርጅት",
      branchCity: "ቅርንጫፍ እና ከተማ",
      role: "ሚና",
      status: "ሁኔታ",
      action: "እርምጃ"
    },
    independent: "ገለልተኛ",
    noResults: "የፍለጋ ውጤት አልተገኘም።",
    showing: "በማሳየት ላይ",
    of: "ከአጠቃላይ የስርዓቱ ተጠቃሚዎች",
    prev: "ቀድመው የነበሩ",
    next: "ቀጣይ",
    suspend: "ተጠቃሚውን አግድ",
    activate: "ተጠቃሚውን አንቃ",
    modalTitle: "አዲስ ተጠቃሚ ወይም ወኪል መዝግብ",
    fullName: "ሙሉ ስም",
    username: "ኢሜይል / ዩዘርናም (ለመግቢያ)",
    password: "የሚስጥር ቁጥር",
    phone: "ስልክ ቁጥር",
    businessName: "የንግድ ስም",
    businessType: "እየተመዘገበ ያለው የንግድ ዓይነት",
    selectType: "ምድብ ይምረጡ",
    school: "ትምህርት ቤት",
    restaurant: "ሬስቶራንት",
    services: "አገልግሎቶች",
    retail: "ችርቻሮ",
    cancel: "ሰርዝ",
    save: "አስቀምጥ",
    editUserTitle: "ተጠቃሚን ማስተካከል",
    edit: "አስተካክል",
    delete: "አጥፋ",
    selectRole: "ሚና ይምረጡ",
    roleLabel: "የተጠቃሚ ሚና",
    rolesList: {
      owner: "የንግድ ባለቤት",
      agent: "የፕላትፎርም ወኪል",
      manager: "ማናጀር",
      teacher: "መምህር / ሰራተኛ",
      admin: "አስተዳዳሪ (Admin)"
    }
  }
};

export const PlatformUsers: React.FC = () => {
  const { darkMode, language } = useApp();
  const t = translations[language as "en" | "so" | "am"] || translations.en;

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    username: "", 
    password: "",
    phone: "",
    business_name: "",
    business_type: "school",
    role: "owner" 
  });
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [showMenu, setShowMenu] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const [editForm, setEditForm] = useState({
    name: "",
    username: "",
    phone: "",
    role: "owner"
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('users')
        .select(`*, business:businesses(*), branch:branches(*), role:roles(*)`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setUsers(data);
    } catch (err) {
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const { data, error } = await supabase
        .from('roles')
        .select('id, name, description')
        .order('name', { ascending: true });

      if (error) throw error;
      if (data) setRoles(data);
    } catch (err) {
      console.error("Error fetching roles:", err);
    }
  };

  const handleEdit = (user: UserProfile) => {
    setSelectedUser(user);
    setEditForm({
      name: user.name,
      username: user.username || "",
      phone: user.phone || "",
      role: user.role?.name || "owner"
    });
    setIsEditModalOpen(true);
    setShowMenu(null);
  };

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const saveEdit = async () => {
    if (!selectedUser) return;

    const { error } = await supabase
      .from("users")
      .update({
        name: editForm.name,
        username: editForm.username,
        phone: editForm.phone
      })
      .eq("id", selectedUser.id);

    if (error) {
      console.log(error);
      alert("Cillad ayaa dhacday markii la badalayay.");
      return;
    }

    setUsers(users.map((u) =>
      u.id === selectedUser.id
        ? {
            ...u,
            name: editForm.name,
            username: editForm.username,
            phone: editForm.phone
          }
        : u
    ));

    setIsEditModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Ma hubtaa inaad tirtirto user-kan?")) return;

    const { error } = await supabase
      .from("users")
      .delete()
      .eq("id", id);

    if (error) {
      console.log(error);
      alert("Waa la waayay in la tirtiro.");
      return;
    }

    setUsers(users.filter((u) => u.id !== id));
    setShowMenu(null);
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);

      const emailToUse = formData.username.includes('@') 
        ? formData.username 
        : `${formData.username.trim().toLowerCase()}@maamulx.com`;

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: emailToUse,
        password: formData.password,
      });

      if (authError) throw authError;
      const userId = authData.user?.id;

      if (!userId) {
        throw new Error("Lama helin Auth User ID.");
      }

      let businessId = null;
      if (formData.role === 'owner' && formData.business_name) {
        const { data: bData, error: bError } = await supabase
          .from('businesses')
          .insert([{ name: formData.business_name, business_type: formData.business_type }])
          .select()
          .single();
        if (bError) throw bError;
        businessId = bData?.id;
      }

      const isSuperAdminUser = formData.role === 'admin';

      const { data, error } = await supabase
        .from('users')
        .insert([{
          id: userId, 
          name: formData.name,
          username: formData.username,
          phone: formData.phone,
          status: 'active',
          business_id: businessId,
          is_super_admin: isSuperAdminUser
        }])
        .select(`*, business:businesses(*), branch:branches(*), role:roles(*)`)
        .single();

      if (error) throw error;

      if (data) {
        setUsers([data, ...users]);
        setIsModalOpen(false);
        setFormData({ name: "", username: "", password: "", phone: "", business_name: "", business_type: "school", role: "owner" });
        alert("Si guul leh ayaa loo diiwaangeliyey! User-ku hadda wuu gali karaa (login) nidaamka.");
      }
    } catch (err: any) {
      console.error("Error adding user/auth:", err);
      alert(`Khalad ayaa dhacay: ${err.message || "Fadlan hubi xogta."}`);
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      const { error } = await supabase
        .from('users')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;

      setUsers(users.map(user => {
        if (user.id === id) {
          return { ...user, status: newStatus as 'active' | 'suspended' };
        }
        return user;
      }));
    } catch (err) {
      console.error("Error updating status:", err);
    } 
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          user.phone?.includes(searchTerm) ||
                          user.username?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || user.business?.business_type === categoryFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1;
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className={`relative min-h-screen p-6 md:p-8 transition-colors duration-300 overflow-hidden font-sans ${
      darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
    }`}>
      
      {/* Background Ambient Layers with Enhanced Emerald Glowing Effects */}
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
                {filteredUsers.length} {t.usersCount}
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={fetchUsers}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm transition-all shadow-md ${
                darkMode ? 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-slate-300' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <RefreshCw size={15} className={loading ? "animate-spin text-emerald-500" : ""} />
              <span>{t.refresh}</span>
            </button>
             
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 transition-all transform hover:-translate-y-0.5"
            >
              <UserPlus size={18} />
              <span>{t.addNew}</span>
            </button>
          </div>
        </div>

        {/* Search & Filters */}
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
            <div className={`flex items-center gap-2 border rounded-xl px-3 py-1.5 w-full sm:w-auto ${
              darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <Briefcase size={15} className="text-emerald-500" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className={`bg-transparent text-sm focus:outline-none cursor-pointer ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}
              >
                <option value="all" className={darkMode ? "bg-slate-900" : "bg-white"}>{t.allCategories}</option>
                <option value="school" className={darkMode ? "bg-slate-900" : "bg-white"}>{t.school}</option>
                <option value="restaurant" className={darkMode ? "bg-slate-900" : "bg-white"}>{t.restaurant}</option>
                <option value="services" className={darkMode ? "bg-slate-900" : "bg-white"}>{t.services}</option>
                <option value="retail" className={darkMode ? "bg-slate-900" : "bg-white"}>{t.retail}</option>
              </select>
            </div>

            <div className={`flex items-center gap-2 border rounded-xl px-3 py-1.5 w-full sm:w-auto ${
              darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <Filter size={15} className="text-emerald-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`bg-transparent text-sm focus:outline-none cursor-pointer ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}
              >
                <option value="all" className={darkMode ? "bg-slate-900" : "bg-white"}>{t.allStatuses}</option>
                <option value="active" className={darkMode ? "bg-slate-900" : "bg-white"}>{t.active}</option>
                <option value="suspended" className={darkMode ? "bg-slate-900" : "bg-white"}>{t.suspended}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className={`backdrop-blur-xl border rounded-2xl shadow-2xl transition-colors ${
          darkMode ? 'bg-slate-900/50 border-emerald-500/15' : 'bg-white/80 border-emerald-500/20 shadow-emerald-500/5'
        }`}>
          <div className="overflow-x-auto overflow-y-visible">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b text-xs font-semibold uppercase tracking-wider ${
                  darkMode ? 'border-slate-800 bg-slate-950/40 text-slate-400' : 'border-slate-200 bg-slate-100/70 text-slate-600'
                }`}>
                  <th className="py-4 px-6">{t.tableHeader.userPhone}</th>
                  <th className="py-4 px-6">{t.tableHeader.business}</th>
                  <th className="py-4 px-6">{t.tableHeader.branchCity}</th>
                  <th className="py-4 px-6">{t.tableHeader.role}</th>
                  <th className="py-4 px-6">{t.tableHeader.status}</th>
                  <th className="py-4 px-6 text-right">{t.tableHeader.action}</th>
                </tr>
              </thead>
              <tbody className={`divide-y text-sm ${darkMode ? 'divide-slate-800/60' : 'divide-slate-200/60'}`}>
                {paginatedUsers.length > 0 ? (
                  paginatedUsers.map((user) => (
                    <tr key={user.id} className={`transition-colors group ${darkMode ? 'hover:bg-slate-800/30' : 'hover:bg-slate-50/80'}`}>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 flex items-center justify-center text-white font-bold shadow-md shadow-emerald-500/20 shrink-0">
                            {user.name.charAt(0)}
                          </div>
                          <div>
                            <p className={`font-semibold transition-colors ${darkMode ? 'text-white group-hover:text-emerald-400' : 'text-slate-900 group-hover:text-emerald-600'}`}>
                              {user.name}
                            </p>
                            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5 font-mono">
                              <Phone size={12} className="text-emerald-500" /> {user.phone || user.username || "Lama hayo"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <Building2 size={16} className="text-emerald-500 shrink-0" />
                          <div>
                            <p className={`font-medium ${darkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                              {user.business?.name || t.independent}
                            </p>
                            <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded ${
                              darkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {user.business?.business_type || "Platform Staff"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <div className={`flex items-center gap-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          <MapPin size={15} className="text-emerald-500 shrink-0" />
                          <span>{user.branch?.name || "Main Branch"} ({user.branch?.city || "Addis Ababa"})</span>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium border ${
                          user.is_super_admin 
                            ? "bg-purple-500/10 text-purple-400 border-purple-500/20 shadow-sm shadow-purple-500/10"
                            : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-sm"
                        }`}>
                          <Shield size={12} />
                          {user.role?.name || (user.is_super_admin ? "Admin" : "Owner / Staff")}
                        </span>
                      </td>

                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
                          user.status === 'active'
                            ? "bg-emerald-500/15 text-emerald-500 border border-emerald-500/30"
                            : "bg-red-500/15 text-red-500 border border-red-500/30"
                        }`}>
                          {user.status === 'active' ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                          {user.status === 'active' ? t.active : t.suspended}
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => toggleUserStatus(user.id, user.status)}
                            title={user.status === 'active' ? t.suspend : t.activate}
                            className={`p-2 rounded-xl transition-all ${
                              user.status === 'active'
                                ? "bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20"
                                : "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border border-emerald-500/20"
                            }`}
                          >
                            {user.status === 'active' ? <Lock size={16} /> : <Unlock size={16} />}
                          </button>
                          
                          <div className="relative">
                            <button
                              onClick={() => setShowMenu(showMenu === user.id ? null : user.id)}
                              className={`p-2 rounded-xl border transition-all ${
                                darkMode ? 'bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                              }`}
                            >
                              <MoreVertical size={16} />
                            </button>

                            {showMenu === user.id && (
                              <div className={`absolute right-0 bottom-full mb-2 w-40 rounded-xl shadow-2xl z-50 overflow-hidden border ${
                                darkMode ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
                              }`}>
                                <button
                                  onClick={() => handleEdit(user)}
                                  className={`w-full flex items-center gap-2 px-4 py-2.5 text-xs font-medium transition-colors ${
                                    darkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                                  }`}
                                >
                                  <Edit3 size={14} className="text-emerald-500" /> {t.edit}
                                </button>
                                <button
                                  onClick={() => handleDelete(user.id)}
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
                    <td colSpan={6} className="py-12 text-center text-slate-500">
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
            <p>{t.showing} <span className={`font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{paginatedUsers.length}</span> {t.of}</p>
            <div className="flex items-center gap-2">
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

      {/* Add User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className={`w-full max-w-lg p-6 rounded-2xl shadow-2xl border transition-all ${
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

            <form onSubmit={handleAddUser} className="space-y-4 mt-4">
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
                    placeholder="Ahmed Mohamed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">{t.username}</label>
                  <input
                    type="text"
                    required
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                    placeholder="ahmed11@maamulx.com"
                  />
                </div>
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">{t.roleLabel}</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  >
                    <option value="owner">{t.rolesList.owner}</option>
                    <option value="agent">{t.rolesList.agent} (Commission)</option>
                    <option value="manager">{t.rolesList.manager}</option>
                    <option value="teacher">{t.rolesList.teacher}</option>
                    <option value="admin">{t.rolesList.admin}</option>
                  </select>
                </div>
              </div>

              {formData.role === 'owner' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">{t.businessName}</label>
                    <input
                      type="text"
                      value={formData.business_name}
                      onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                      className={`w-full border rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-emerald-500 ${
                        darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
                      }`}
                      placeholder="Magaca Dugsiga ama Maqaayadda"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">{t.businessType}</label>
                    <select
                      value={formData.business_type}
                      onChange={(e) => setFormData({ ...formData, business_type: e.target.value })}
                      className={`w-full border rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-emerald-500 ${
                        darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
                      }`}
                    >
                      <option value="school">{t.school}</option>
                      <option value="restaurant">{t.restaurant}</option>
                      <option value="services">{t.services}</option>
                      <option value="retail">{t.retail}</option>
                    </select>
                  </div>
                </div>
              )}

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
                  disabled={loading}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50"
                >
                  {loading ? "Fadlan sug..." : t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className={`w-full max-w-md rounded-2xl p-6 shadow-2xl border transition-all ${
            darkMode ? 'bg-slate-900 border-emerald-500/30 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/50 mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Edit3 className="text-emerald-500" size={20} />
                {t.editUserTitle}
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
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">{t.username}</label>
                <input
                  type="text"
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                  value={editForm.username}
                  onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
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

export default PlatformUsers;
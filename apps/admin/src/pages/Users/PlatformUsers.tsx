
import React, { useState, useEffect, useMemo, useCallback } from "react";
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
  Trash2,
  Mail,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { useApp } from "../../contexts/appContext";
import { supabase } from "../../lib/supabase";

interface UserProfile {
  id: string;
  name: string;
  phone?: string;
  username?: string;
  status: "active" | "suspended";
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
    addNew: "Add New User",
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
      registered: "Registered At",
      action: "Action",
    },
    independent: "Independent / Platform",
    noResults: "No users found matching your search.",
    showing: "Showing",
    of: "of system users",
    prev: "Previous",
    next: "Next",
    suspend: "Suspend User",
    activate: "Activate User",
    modalTitle: "Register New User",
    fullName: "Full Name",
    username: "Email / Username",
    password: "Password",
    phone: "Phone Number",
    businessName: "Business Name (Optional)",
    businessType: "Business Type",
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
    roleLabel: "Role Type",
    rolesList: {
      owner: "Business Owner",
      agent: "Platform Agent",
      manager: "Manager",
      teacher: "Teacher / Staff",
      admin: "System Admin",
    },
    details: "User Details",
    joined: "Joined",
  },
  so: {
    subtitle: "Maamulka Nidaamka & Ganacsiyada",
    title: "Isticmaalayaasha & Wakiillada",
    usersCount: "Isticmaale",
    refresh: "Cusboonaysii",
    addNew: "Ku dar Isticmaale",
    searchPlaceholder: "Ku raadi magac, telefoon ama username...",
    allStatuses: "Dhammaan Xaaladaha",
    allCategories: "Dhammaan Qaybaha",
    active: "Shaqeeya",
    suspended: "Xanniban",
    tableHeader: {
      userPhone: "Isticmaale & Telefoon",
      business: "Ganacsiga / Shirkadda",
      branchCity: "Laanta & Magaalada",
      role: "Doorka",
      status: "Xaaladda",
      registered: "Waqtiga Diiwaangelinta",
      action: "Tallaabo",
    },
    independent: "Madaxbannaan",
    noResults: "Lama helin isticmaale waafaqsan raadintaada.",
    showing: "Muujinaya",
    of: "ka mid ah isticmaalayaasha nidaamka",
    prev: "Dib u Noqo",
    next: "Hore",
    suspend: "Xannib Isticmaalaha",
    activate: "Daar Isticmaalaha",
    modalTitle: "Diiwaangeli Isticmaale Cusub",
    fullName: "Magaca oo Saddexan",
    username: "Email-ka ama Username-ka",
    password: "Number Sireed",
    phone: "Telefoonka",
    businessName: "Magaca Ganacsiga (Ikhtiyaari)",
    businessType: "Nooca Ganacsiga",
    selectType: "Dooro Nooca Ganacsiga",
    school: "Dugsiga / School",
    restaurant: "Maqaayadda / Restaurant",
    services: "Adeegyada / Services",
    retail: "Bakhaar / Retail",
    cancel: "Jooji",
    save: "Kaydi",
    editUserTitle: "Wax ka Beddel Isticmaalaha",
    edit: "Wax ka beddel",
    delete: "Tirtir",
    roleLabel: "Nooca Doorka",
    rolesList: {
      owner: "Milkiilaha",
      agent: "Wakiilka Suuqgeynta",
      manager: "Maamule",
      teacher: "Macallin / Shaqaale",
      admin: "Maamulaha Nidaamka",
    },
    details: "Faahfaahinta",
    joined: "La diiwaangeliyey",
  },
  am: {
    subtitle: "የስርዓት እና ንግድ አስተዳደር",
    title: "የፕላትፎርም ተጠቃሚዎች እና ወኪሎች",
    usersCount: "ተጠቃሚዎች",
    refresh: "አድስ",
    addNew: "አዲስ ተጠቃሚ አክል",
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
      registered: "የተመዘገበበት ጊዜ",
      action: "እርምጃ",
    },
    independent: "ገለልተኛ",
    noResults: "የፍለጋ ውጤት አልተገኘም።",
    showing: "በማሳየት ላይ",
    of: "ከአጠቃላይ ተጠቃሚዎች",
    prev: "ቀዳሚ",
    next: "ቀጣይ",
    suspend: "ተጠቃሚውን አግድ",
    activate: "ተጠቃሚውን አንቃ",
    modalTitle: "አዲስ ተጠቃሚ መዝግብ",
    fullName: "ሙሉ ስም",
    username: "ኢሜይል / ዩዘርናም",
    password: "የሚስጥር ቁጥር",
    phone: "ስልክ ቁጥር",
    businessName: "የንግድ ስም",
    businessType: "የንግድ ዓይነት",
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
    roleLabel: "የተጠቃሚ ሚና",
    rolesList: {
      owner: "የንግድ ባለቤት",
      agent: "የፕላትፎርም ወኪል",
      manager: "ማናጀር",
      teacher: "መምህር / ሰራተኛ",
      admin: "አስተዳዳሪ",
    },
    details: "ዝርዝር",
    joined: "የተመዘገበበት",
  },
};

export const PlatformUsers: React.FC = () => {
  const { darkMode, language } = useApp();

  const t =
    translations[language as "en" | "so" | "am"] || translations.en;

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [showMenu, setShowMenu] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    phone: "",
    business_name: "",
    business_type: "school",
    role: "owner",
  });

  const [editForm, setEditForm] = useState({
    name: "",
    username: "",
    phone: "",
    role: "owner",
  });

  const isDark = darkMode;

  const panelClass = isDark
    ? "bg-slate-900/60 border-slate-800"
    : "bg-white/80 border-slate-200";

  const inputClass = `w-full min-w-0 border rounded-xl px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 transition-all ${
    isDark
      ? "bg-slate-950 border-slate-800 text-white placeholder-slate-500"
      : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400"
  }`;

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const { data, error } = await supabase
        .from("users")
        .select(`
          *,
          business:businesses(*),
          branch:branches(*),
          role:roles(*)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setUsers((data || []) as UserProfile[]);
    } catch (err: any) {
      console.error("Error fetching users:", err);
      setErrorMessage(err?.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("roles")
        .select("id, name, description")
        .order("name", { ascending: true });

      if (error) throw error;

      setRoles(data || []);
    } catch (err) {
      console.error("Error fetching roles:", err);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, [fetchUsers, fetchRoles]);

  const filteredUsers = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();

    return users.filter((user) => {
      const matchesSearch =
        !term ||
        user.name?.toLowerCase().includes(term) ||
        user.phone?.toLowerCase().includes(term) ||
        user.username?.toLowerCase().includes(term) ||
        user.business?.name?.toLowerCase().includes(term) ||
        user.role?.name?.toLowerCase().includes(term);

      const matchesCategory =
        categoryFilter === "all" ||
        user.business?.business_type === categoryFilter;

      const matchesStatus =
        statusFilter === "all" || user.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [users, searchTerm, categoryFilter, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, categoryFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / itemsPerPage)
  );

  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredUsers.slice(start, start + itemsPerPage);
  }, [filteredUsers, currentPage]);

  const formatDate = (date?: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString(
      language === "so" ? "en-GB" : "en-US",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  // Display the exact registration date and local time from users.created_at.
  const formatDateTime = (date?: string) => {
    if (!date) return "—";
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "—";
    return parsed.toLocaleString(language === "so" ? "en-GB" : language === "am" ? "am-ET" : "en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const handleEdit = (user: UserProfile) => {
    setSelectedUser(user);

    setEditForm({
      name: user.name || "",
      username: user.username || "",
      phone: user.phone || "",
      role: user.role?.name || "owner",
    });

    setIsEditModalOpen(true);
    setShowMenu(null);
  };

  const saveEdit = async () => {
    if (!selectedUser) return;

    if (!editForm.name.trim()) {
      alert("Fadlan geli magaca isticmaalaha.");
      return;
    }

    setSaving(true);

    try {
      const { error } = await supabase
        .from("users")
        .update({
          name: editForm.name.trim(),
          username: editForm.username.trim(),
          phone: editForm.phone.trim(),
        })
        .eq("id", selectedUser.id);

      if (error) throw error;

      setUsers((previous) =>
        previous.map((user) =>
          user.id === selectedUser.id
            ? {
                ...user,
                name: editForm.name.trim(),
                username: editForm.username.trim(),
                phone: editForm.phone.trim(),
              }
            : user
        )
      );

      setIsEditModalOpen(false);
      setSelectedUser(null);
    } catch (error: any) {
      console.error("Error updating user:", error);
      alert(error?.message || "Cillad ayaa dhacday markii la beddelayay.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const target = users.find((user) => user.id === id);
    if (target?.is_super_admin) {
      alert("Super Admin account lagama tirtiri karo boggan.");
      return;
    }

    const confirmed = window.confirm(
      "Ma hubtaa inaad tirtirto profile-ka user-kan? Tallaabadani waxay tirtiraysaa xogta users table oo keliya; Auth account-ka Supabase si buuxda looma tirtirayo."
    );

    if (!confirmed) return;

    try {
      const { error } = await supabase
        .from("users")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setUsers((previous) =>
        previous.filter((user) => user.id !== id)
      );

      setShowMenu(null);
    } catch (error: any) {
      console.error("Error deleting user:", error);
      alert(error?.message || "Waa la waayay in la tirtiro.");
    }
  };

  const toggleUserStatus = async (
    id: string,
    currentStatus: string
  ) => {
    const target = users.find((user) => user.id === id);
    if (target?.is_super_admin) {
      alert("Super Admin account lagama suspend-gareyn karo boggan.");
      return;
    }

    const newStatus =
      currentStatus === "active" ? "suspended" : "active";

    try {
      const { error } = await supabase
        .from("users")
        .update({ status: newStatus })
        .eq("id", id);

      if (error) throw error;

      setUsers((previous) =>
        previous.map((user) =>
          user.id === id
            ? {
                ...user,
                status: newStatus as "active" | "suspended",
              }
            : user
        )
      );
    } catch (error: any) {
      console.error("Error updating status:", error);
      alert(error?.message || "Status-ka lama beddeli karin.");
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.username.trim()) {
      alert("Fadlan buuxi xogta muhiimka ah.");
      return;
    }

    if (formData.role === "agent") {
      alert(
        "Agent accounts waa in lagu abuuraa nidaamka invitation-ka ee Platform Agents, ma aha public signUp."
      );
      return;
    }

    try {
      setSaving(true);

      const emailToUse = formData.username.includes("@")
        ? formData.username.trim().toLowerCase()
        : `${formData.username.trim().toLowerCase()}@maamulx.com`;

      const { data: authData, error: authError } =
        await supabase.auth.signUp({
          email: emailToUse,
          password: formData.password,
        });

      if (authError) throw authError;

      const userId = authData.user?.id;

      if (!userId) {
        throw new Error("Lama helin Auth User ID.");
      }

      let businessId: string | null = null;

      if (
        formData.role === "owner" &&
        formData.business_name.trim()
      ) {
        const slug = formData.business_name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");

        const { data: businessData, error: businessError } =
          await supabase
            .from("businesses")
            .insert([
              {
                name: formData.business_name.trim(),
                slug: `${slug}-${Date.now().toString().slice(-6)}`,
                email: emailToUse,
                business_type: formData.business_type,
              },
            ])
            .select()
            .single();

        if (businessError) throw businessError;

        businessId = businessData.id;
      }

      const isSuperAdminUser = formData.role === "admin";

      const selectedRole = roles.find(
        (role) => role.name.toLowerCase() === formData.role.toLowerCase()
      );

      const { data, error } = await supabase
        .from("users")
        .insert([
          {
            id: userId,
            name: formData.name.trim(),
            username: formData.username.trim(),
            phone: formData.phone.trim(),
            status: "active",
            business_id: businessId,
            is_super_admin: isSuperAdminUser,
            ...(selectedRole ? { role_id: selectedRole.id } : {}),
          },
        ])
        .select(`
          *,
          business:businesses(*),
          branch:branches(*),
          role:roles(*)
        `)
        .single();

      if (error) throw error;

      setUsers((previous) => [data as UserProfile, ...previous]);

      setIsModalOpen(false);

      setFormData({
        name: "",
        username: "",
        password: "",
        phone: "",
        business_name: "",
        business_type: "school",
        role: "owner",
      });
    } catch (err: any) {
      console.error("Error adding user:", err);
      alert(`Khalad ayaa dhacay: ${err.message || "Fadlan hubi xogta."}`);
    } finally {
      setSaving(false);
    }
  };

  const closeAddModal = () => {
    if (saving) return;
    setIsModalOpen(false);
  };

  const getStatusBadge = (status?: string) => {
    if (status === "active") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-500">
          <CheckCircle2 size={13} />
          {t.active}
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-500">
        <XCircle size={13} />
        {t.suspended}
      </span>
    );
  };

  const getRoleBadge = (user: UserProfile) => (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
        user.is_super_admin
          ? "border-purple-500/20 bg-purple-500/10 text-purple-400"
          : "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
      }`}
    >
      <Shield size={12} />
      {user.role?.name || (user.is_super_admin ? "Admin" : "Owner / Staff")}
    </span>
  );

  const openAddModal = () => {
    setFormData({
      name: "",
      username: "",
      password: "",
      phone: "",
      business_name: "",
      business_type: "school",
      role: "owner",
    });

    setIsModalOpen(true);
  };

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-hidden font-sans transition-colors duration-300 ${
        isDark
          ? "bg-[#0B1120] text-[#F8FAFC]"
          : "bg-[#F8FAFC] text-[#0F172A]"
      }`}
    >
      {/* Ambient Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {isDark && (
          <>
            <div
              className="absolute rounded-full blur-[80px] opacity-30"
              style={{
                bottom: "-450px",
                left: "-150px",
                width: "700px",
                height: "700px",
                background:
                  "radial-gradient(circle, rgba(16,185,129,0.9), transparent 70%)",
              }}
            />
            <div
              className="absolute top-[15%] right-[-150px] w-[400px] h-[400px] rounded-full blur-[90px] opacity-25"
              style={{
                background:
                  "radial-gradient(circle, rgba(16,185,129,0.8), transparent 70%)",
              }}
            />
          </>
        )}

        {!isDark && (
          <>
            <div className="absolute top-[12%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#D1FAE5] opacity-70 blur-[25px]" />
            <div className="absolute top-[18%] -right-[100px] w-[260px] h-[260px] rounded-full bg-[#D1FAE5] opacity-70 blur-[25px]" />
          </>
        )}

        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(16,185,129,${
              isDark ? "0.18" : "0.07"
            }), transparent)`,
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${
              isDark
                ? "rgba(255,255,255,0.05)"
                : "rgba(15,23,42,0.035)"
            } 1.2px, transparent 1.2px)`,
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      <main className="relative z-10 mx-auto w-full max-w-[1800px] space-y-5 p-3 sm:space-y-6 sm:p-5 lg:p-7 xl:p-8">

        {/* Header */}
        <section
          className={`flex flex-col gap-4 rounded-2xl border p-4 shadow-xl backdrop-blur-xl sm:p-5 lg:flex-row lg:items-center lg:justify-between ${
            isDark
              ? "bg-slate-900/60 border-emerald-500/20"
              : "bg-white/80 border-emerald-500/20 shadow-emerald-500/5"
          }`}
        >
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-emerald-500 sm:text-xs">
              <Sparkles size={14} />
              {t.subtitle}
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <h1 className="text-xl font-black tracking-tight sm:text-2xl lg:text-3xl">
                {t.title}
              </h1>

              <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-500 sm:text-xs">
                {filteredUsers.length} {t.usersCount}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <button
              onClick={fetchUsers}
              disabled={loading}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all sm:px-4 sm:text-sm ${
                isDark
                  ? "border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-700"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin text-emerald-500" : ""}
              />
              {t.refresh}
            </button>

            <button
              onClick={openAddModal}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-3 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 transition-all hover:-translate-y-0.5 hover:from-emerald-600 hover:to-emerald-700 sm:px-5 sm:text-sm"
            >
              <UserPlus size={17} />
              {t.addNew}
            </button>
          </div>
        </section>

        {/* Search & Filters */}
        <section
          className={`rounded-2xl border p-3 backdrop-blur-xl sm:p-4 ${panelClass}`}
        >
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto]">
            <div className="relative min-w-0">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={17}
              />

              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`${inputClass} pl-10 pr-10`}
              />

              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-500"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div
              className={`flex min-w-0 items-center gap-2 rounded-xl border px-3 ${
                isDark
                  ? "border-slate-800 bg-slate-950/60"
                  : "border-slate-200 bg-white"
              }`}
            >
              <Briefcase size={15} className="shrink-0 text-emerald-500" />

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className={`w-full min-w-0 bg-transparent py-3 text-xs outline-none sm:text-sm ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                <option value="all">{t.allCategories}</option>
                <option value="school">{t.school}</option>
                <option value="restaurant">{t.restaurant}</option>
                <option value="services">{t.services}</option>
                <option value="retail">{t.retail}</option>
              </select>
            </div>

            <div
              className={`flex min-w-0 items-center gap-2 rounded-xl border px-3 ${
                isDark
                  ? "border-slate-800 bg-slate-950/60"
                  : "border-slate-200 bg-white"
              }`}
            >
              <Filter size={15} className="shrink-0 text-emerald-500" />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`w-full min-w-0 bg-transparent py-3 text-xs outline-none sm:text-sm ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                <option value="all">{t.allStatuses}</option>
                <option value="active">{t.active}</option>
                <option value="suspended">{t.suspended}</option>
              </select>
            </div>
          </div>
        </section>

        {/* Error Message */}
        {errorMessage && (
          <div className="flex flex-col gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="break-words text-sm text-rose-500">
              {errorMessage}
            </p>
            <button
              onClick={fetchUsers}
              className="rounded-lg bg-rose-500 px-4 py-2 text-xs font-bold text-white"
            >
              {t.refresh}
            </button>
          </div>
        )}

        {/* Users Container */}
        <section
          className={`overflow-visible rounded-2xl border shadow-xl backdrop-blur-xl ${
            isDark
              ? "bg-slate-900/50 border-emerald-500/15"
              : "bg-white/80 border-emerald-500/20 shadow-emerald-500/5"
          }`}
        >
          {loading ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center gap-4 p-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10">
                <Loader2 className="h-7 w-7 animate-spin text-emerald-500" />
              </div>
              <p className="text-sm text-slate-400">
                Loading platform users...
              </p>
            </div>
          ) : paginatedUsers.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center px-5 py-16 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10">
                <Users size={30} className="text-emerald-500" />
              </div>
              <h3 className="font-bold">{t.noResults}</h3>
              <p className="mt-2 text-xs text-slate-400">
                {isDark
                  ? "Try changing your search or filters."
                  : "Try changing your search or filters."}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop and Tablet Table */}
              <div className="hidden w-full overflow-x-auto md:block">
                <table className="w-full min-w-[1100px] border-collapse text-left">
                  <thead>
                    <tr
                      className={`border-b text-[10px] font-bold uppercase tracking-wider lg:text-xs ${
                        isDark
                          ? "border-slate-800 bg-slate-950/40 text-slate-400"
                          : "border-slate-200 bg-slate-100/70 text-slate-600"
                      }`}
                    >
                      <th className="px-4 py-4 lg:px-6">{t.tableHeader.userPhone}</th>
                      <th className="px-4 py-4">{t.tableHeader.business}</th>
                      <th className="px-4 py-4">{t.tableHeader.branchCity}</th>
                      <th className="px-4 py-4">{t.tableHeader.role}</th>
                      <th className="px-4 py-4">{t.tableHeader.status}</th>
                      <th className="px-4 py-4">{t.tableHeader.registered}</th>
                      <th className="px-4 py-4 text-right">{t.tableHeader.action}</th>
                    </tr>
                  </thead>

                  <tbody
                    className={`divide-y text-sm ${
                      isDark ? "divide-slate-800/70" : "divide-slate-200"
                    }`}
                  >
                    {paginatedUsers.map((user) => (
                      <tr
                        key={user.id}
                        className={`group transition-colors ${
                          isDark
                            ? "hover:bg-slate-800/30"
                            : "hover:bg-slate-50/80"
                        }`}
                      >
                        <td className="px-4 py-4 lg:px-6">
                          <div className="flex min-w-[190px] items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 font-bold text-white shadow-md shadow-emerald-500/20">
                              {user.name?.charAt(0)?.toUpperCase() || "U"}
                            </div>

                            <div className="min-w-0">
                              <p
                                className={`truncate font-semibold ${
                                  isDark
                                    ? "text-white group-hover:text-emerald-400"
                                    : "text-slate-900 group-hover:text-emerald-600"
                                }`}
                              >
                                {user.name}
                              </p>
                              <p className="mt-1 flex items-center gap-1 truncate font-mono text-[11px] text-slate-400">
                                <Phone size={11} className="shrink-0 text-emerald-500" />
                                {user.phone || user.username || "N/A"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex min-w-[150px] items-center gap-2">
                            <Building2 size={16} className="shrink-0 text-emerald-500" />
                            <div className="min-w-0">
                              <p className={`truncate font-medium ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                                {user.business?.name || t.independent}
                              </p>
                              <span className="text-[10px] uppercase tracking-wider text-slate-400">
                                {user.business?.business_type || "Platform Staff"}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className={`flex min-w-[140px] items-center gap-1.5 text-xs ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                            <MapPin size={14} className="shrink-0 text-emerald-500" />
                            <span className="truncate">
                              {user.branch?.name || "Main Branch"}
                              {user.branch?.city ? ` · ${user.branch.city}` : ""}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          {getRoleBadge(user)}
                        </td>

                        <td className="px-4 py-4">
                          {getStatusBadge(user.status)}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex min-w-[145px] items-start gap-2 text-xs text-slate-400">
                            <CalendarDays size={14} className="mt-0.5 shrink-0 text-emerald-500" />
                            <span className="whitespace-nowrap">{formatDateTime(user.created_at)}</span>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => toggleUserStatus(user.id, user.status)}
                              title={user.status === "active" ? t.suspend : t.activate}
                              className={`rounded-xl border p-2 transition-all ${
                                user.status === "active"
                                  ? "border-rose-500/20 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20"
                                  : "border-emerald-500/20 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                              }`}
                            >
                              {user.status === "active" ? <Lock size={15} /> : <Unlock size={15} />}
                            </button>

                            <div className="relative">
                              <button
                                onClick={() =>
                                  setShowMenu(showMenu === user.id ? null : user.id)
                                }
                                className={`rounded-xl border p-2 transition-all ${
                                  isDark
                                    ? "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                                    : "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200"
                                }`}
                              >
                                <MoreVertical size={15} />
                              </button>

                              {showMenu === user.id && (
                                <div
                                  className={`absolute right-0 top-full z-[100] mt-2 w-44 overflow-hidden rounded-xl border shadow-2xl ${
                                    isDark
                                      ? "border-slate-700 bg-slate-900 text-slate-200"
                                      : "border-slate-200 bg-white text-slate-800"
                                  }`}
                                >
                                  <button
                                    onClick={() => handleEdit(user)}
                                    className="flex w-full items-center gap-2 px-4 py-3 text-xs font-semibold transition-colors hover:bg-emerald-500/10"
                                  >
                                    <Edit3 size={14} className="text-emerald-500" />
                                    {t.edit}
                                  </button>

                                  <button
                                    onClick={() => handleDelete(user.id)}
                                    className="flex w-full items-center gap-2 px-4 py-3 text-xs font-semibold text-rose-500 transition-colors hover:bg-rose-500/10"
                                  >
                                    <Trash2 size={14} />
                                    {t.delete}
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="divide-y divide-slate-500/10 md:hidden">
                {paginatedUsers.map((user) => (
                  <article key={user.id} className="p-3 sm:p-4">
                    <div className="flex min-w-0 gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 text-lg font-bold text-white shadow-md shadow-emerald-500/20">
                        {user.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className={`break-words text-sm font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                              {user.name}
                            </h3>
                            <p className="mt-1 break-all text-[11px] text-slate-400">
                              {user.username || user.phone || "N/A"}
                            </p>
                          </div>

                          <button
                            onClick={() => setShowMenu(showMenu === user.id ? null : user.id)}
                            className={`shrink-0 rounded-lg border p-2 ${
                              isDark
                                ? "border-slate-700 bg-slate-800 text-slate-300"
                                : "border-slate-200 bg-slate-100 text-slate-600"
                            }`}
                          >
                            <MoreVertical size={16} />
                          </button>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {getRoleBadge(user)}
                          {getStatusBadge(user.status)}
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-3">
                          <div className="flex min-w-0 items-start gap-2">
                            <Building2 size={15} className="mt-0.5 shrink-0 text-emerald-500" />
                            <div className="min-w-0">
                              <p className={`break-words text-xs font-semibold ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                                {user.business?.name || t.independent}
                              </p>
                              <p className="mt-0.5 text-[10px] text-slate-400">
                                {user.business?.business_type || "Platform Staff"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <MapPin size={15} className="shrink-0 text-emerald-500" />
                            <span className={`text-xs ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                              {user.branch?.name || "Main Branch"}
                              {user.branch?.city ? ` · ${user.branch.city}` : ""}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <CalendarDays size={15} className="shrink-0 text-emerald-500" />
                            <span className="text-xs text-slate-400">
                              {formatDateTime(user.created_at)}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 flex gap-2">
                          <button
                            onClick={() => toggleUserStatus(user.id, user.status)}
                            className={`flex flex-1 items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold ${
                              user.status === "active"
                                ? "border-rose-500/20 bg-rose-500/10 text-rose-500"
                                : "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                            }`}
                          >
                            {user.status === "active" ? <Lock size={14} /> : <Unlock size={14} />}
                            {user.status === "active" ? t.suspend : t.activate}
                          </button>

                          <button
                            onClick={() => handleEdit(user)}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 py-2.5 text-xs font-bold text-emerald-500"
                          >
                            <Edit3 size={14} />
                            {t.edit}
                          </button>
                        </div>

                        {showMenu === user.id && (
                          <div className={`mt-2 flex overflow-hidden rounded-xl border ${
                            isDark
                              ? "border-slate-700 bg-slate-900"
                              : "border-slate-200 bg-white"
                          }`}>
                            <button
                              onClick={() => handleEdit(user)}
                              className="flex flex-1 items-center justify-center gap-2 py-3 text-xs font-semibold text-emerald-500"
                            >
                              <Edit3 size={14} />
                              {t.edit}
                            </button>
                            <div className="w-px bg-slate-500/20" />
                            <button
                              onClick={() => handleDelete(user.id)}
                              className="flex flex-1 items-center justify-center gap-2 py-3 text-xs font-semibold text-rose-500"
                            >
                              <Trash2 size={14} />
                              {t.delete}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          {/* Pagination */}
          {!loading && filteredUsers.length > 0 && (
            <div
              className={`flex flex-col gap-3 border-t p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4 ${
                isDark
                  ? "border-slate-800 bg-slate-950/30"
                  : "border-slate-200 bg-slate-50/70"
              }`}
            >
              <p className="text-center text-[11px] text-slate-400 sm:text-left sm:text-xs">
                {t.showing}{" "}
                <span className={`font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                  {paginatedUsers.length}
                </span>{" "}
                {t.of}{" "}
                <span className={`font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                  {filteredUsers.length}
                </span>
              </p>

              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className={`flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${
                    isDark
                      ? "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <ChevronLeft size={14} />
                  <span>{t.prev}</span>
                </button>

                <span className="min-w-[65px] text-center text-xs font-bold text-emerald-500">
                  {currentPage} / {totalPages}
                </span>

                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage >= totalPages}
                  className="flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>{t.next}</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Add User Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:p-5"
          onClick={closeAddModal}
        >
          <div
            className={`my-auto flex max-h-[94dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${
              isDark
                ? "border-emerald-500/25 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-900"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex shrink-0 items-center justify-between border-b p-4 sm:p-5 ${
              isDark ? "border-slate-700" : "border-slate-200"
            }`}>
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10">
                  <UserPlus size={20} className="text-emerald-500" />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold sm:text-lg">
                    {t.modalTitle}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    MaamulX Platform
                  </p>
                </div>
              </div>

              <button
                onClick={closeAddModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleAddUser}
              className="min-h-0 space-y-4 overflow-y-auto p-4 sm:p-5"
            >
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-400">
                  {t.fullName}
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={`${inputClass} pl-10`}
                    placeholder="Ahmed Mohamed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label className="mb-1.5 block text-xs font-bold text-slate-400">
                    {t.username}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="text"
                      required
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className={`${inputClass} pl-10`}
                      placeholder="name@example.com"
                    />
                  </div>
                </div>

                <div className="min-w-0">
                  <label className="mb-1.5 block text-xs font-bold text-slate-400">
                    {t.password}
                  </label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className={`${inputClass} pl-10`}
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label className="mb-1.5 block text-xs font-bold text-slate-400">
                    {t.phone}
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className={`${inputClass} pl-10`}
                      placeholder="+252..."
                    />
                  </div>
                </div>

                <div className="min-w-0">
                  <label className="mb-1.5 block text-xs font-bold text-slate-400">
                    {t.roleLabel}
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className={inputClass}
                  >
                    <option value="owner">{t.rolesList.owner}</option>
                    <option value="agent">{t.rolesList.agent}</option>
                    <option value="manager">{t.rolesList.manager}</option>
                    <option value="teacher">{t.rolesList.teacher}</option>
                    <option value="admin">{t.rolesList.admin}</option>
                  </select>
                </div>
              </div>

              {formData.role === "agent" && (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-xs leading-5 text-amber-500">
                  Agent accounts must be created through the secure Platform Agent invitation workflow. This form does not create an Agent Auth account.
                </div>
              )}

              {formData.role === "owner" && (
                <div className="space-y-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 sm:p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-500">
                    <Building2 size={15} />
                    Business Information
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="min-w-0">
                      <label className="mb-1.5 block text-xs font-bold text-slate-400">
                        {t.businessName}
                      </label>
                      <input
                        type="text"
                        value={formData.business_name}
                        onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                        className={inputClass}
                        placeholder="Business name"
                      />
                    </div>

                    <div className="min-w-0">
                      <label className="mb-1.5 block text-xs font-bold text-slate-400">
                        {t.businessType}
                      </label>
                      <select
                        value={formData.business_type}
                        onChange={(e) => setFormData({ ...formData, business_type: e.target.value })}
                        className={inputClass}
                      >
                        <option value="school">{t.school}</option>
                        <option value="restaurant">{t.restaurant}</option>
                        <option value="services">{t.services}</option>
                        <option value="retail">{t.retail}</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </form>

            <div className={`flex shrink-0 flex-col-reverse gap-2 border-t p-4 sm:flex-row sm:justify-end sm:p-5 ${
              isDark ? "border-slate-700 bg-slate-900" : "border-slate-200 bg-white"
            }`}>
              <button
                type="button"
                onClick={closeAddModal}
                disabled={saving}
                className={`rounded-xl border px-5 py-2.5 text-sm font-semibold ${
                  isDark
                    ? "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                    : "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {t.cancel}
              </button>

              <button
                type="button"
                onClick={() => {
                  const form = document.querySelector<HTMLFormElement>(
                    "#add-platform-user-form"
                  );
                  form?.requestSubmit();
                }}
                disabled={saving || formData.role === "agent"}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving && <Loader2 size={16} className="animate-spin" />}
                {saving ? "Fadlan sug..." : t.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {isEditModalOpen && selectedUser && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:p-5"
          onClick={() => !saving && setIsEditModalOpen(false)}
        >
          <div
            className={`my-auto w-full max-w-md overflow-hidden rounded-2xl border shadow-2xl ${
              isDark
                ? "border-emerald-500/25 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-900"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-center justify-between border-b p-4 sm:p-5 ${
              isDark ? "border-slate-700" : "border-slate-200"
            }`}>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
                  <Edit3 size={19} className="text-emerald-500" />
                </div>
                <h3 className="font-bold">{t.editUserTitle}</h3>
              </div>

              <button
                onClick={() => setIsEditModalOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-4 p-4 sm:p-5">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-400">
                  {t.fullName}
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-400">
                  {t.username}
                </label>
                <input
                  type="text"
                  value={editForm.username}
                  onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-400">
                  {t.phone}
                </label>
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className={`flex flex-col-reverse gap-2 border-t p-4 sm:flex-row sm:justify-end sm:p-5 ${
              isDark ? "border-slate-700" : "border-slate-200"
            }`}>
              <button
                onClick={() => setIsEditModalOpen(false)}
                disabled={saving}
                className={`rounded-xl border px-5 py-2.5 text-sm font-semibold ${
                  isDark
                    ? "border-slate-700 bg-slate-800 text-slate-300"
                    : "border-slate-200 bg-slate-100 text-slate-700"
                }`}
              >
                {t.cancel}
              </button>

              <button
                onClick={saveEdit}
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-600 disabled:opacity-50"
              >
                {saving && <Loader2 size={15} className="animate-spin" />}
                {saving ? "Saving..." : t.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlatformUsers;
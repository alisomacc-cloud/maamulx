import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Building2,
  Plus,
  Search,
  MapPin,
  Phone,
  Mail,
  Edit3,
  Trash2,
  X,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  MoreVertical,
  Globe2,
  Map,
  Navigation,
  ShieldCheck,
  AlertTriangle,
  Save,
  Hash,
  ChevronDown,
  Users,
  Activity,
  Building,
  Download,
  Copy,
  Check,
  CheckSquare,
  Square,
  ArrowUpDown,
  Filter,
  WifiOff,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import { useApp } from "../contexts/appContext";
import { useAuthStore } from "../lib/authStore";
import { NetworkSensor } from "../components/common/NetworkSensor";
import { CustomLoader } from "../components/common/CustomLoader";
import { initializeOfflineSync } from "../offline";
import { getPendingSyncItems } from "../offline/syncQueue";
import {
  saveBranchOffline,
  getOfflineBranches,
  createBranchOffline,
  updateBranchOffline,
  deleteBranchOffline,
} from "../offline/offlineData";

// ============================================================
// TYPES
// ============================================================

interface SchoolBranch {
  id: string;
  school_id: string;
  branch_name: string;
  branch_code: string | null;
  phone: string | null;
  email: string | null;
  manager_name: string | null;
  address: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  status: "active" | "inactive";
  created_at: string;
  currency: string | null;
  timezone: string | null;
  location: string | null;
}

interface BranchForm {
  branch_name: string;
  branch_code: string;
  phone: string;
  email: string;
  manager_name: string;
  address: string;
  city: string;
  latitude: string;
  longitude: string;
  location: string;
  currency: string;
  timezone: string;
  status: "active" | "inactive";
}

type Language = "so" | "en" | "am";
type SortOption = "name_asc" | "name_desc" | "newest" | "oldest";

// ============================================================
// TRANSLATIONS
// ============================================================

const translations: Record<Language, Record<string, string>> = {
  so: {
    branches: "Maamulka Laamaha",
    branchManagement: "Abuur, wax ka beddel, oo la soco laamaha dugsiga",
    subtitle: "Maamul dhammaan laamaha dugsigaaga hal meel.",
    addBranch: "Laan Cusub Ku Dar",
    editBranch: "Wax ka beddel Laan",
    search: "Ku raadi magaca laanta, koodhka ama magaalada...",
    allStatus: "Dhammaan Xaaladaha",
    active: "Shaqeynaya",
    inactive: "Aan shaqaynayn",
    totalBranches: "Wadarta Laamaha",
    activeBranches: "Laamaha Shaqeeya",
    inactiveBranches: "Laamaha Xiran",
    cities: "Magaalooyinka",
    branchName: "Magaca Laanta",
    branchCode: "Koodhka Laanta",
    phone: "Telefoon",
    email: "Email",
    manager: "Maamulaha",
    address: "Cinwaanka",
    city: "Magaalada",
    location: "Goobta",
    latitude: "Latitude",
    longitude: "Longitude",
    currency: "Lacagta",
    timezone: "Timezone",
    status: "Xaaladda",
    cancel: "Jooji",
    save: "Keydso",
    update: "Cusboonaysii",
    delete: "Tirtir",
    edit: "Wax ka beddel",
    activate: "Dhaqaaji",
    deactivate: "Xir",
    noBranches: "Wax laan ah lama helin",
    noBranchesDescription: "Bilow adigoo ku daraya laanta ugu horreysa ee dugsiga.",
    addFirstBranch: "Ku dar Laanta Koowaad",
    loading: "Waa la soo dejinayaa...",
    saving: "Waa la kaydinayaa...",
    updating: "Waa la cusboonaysiinayaa...",
    deleting: "Waa la tirtirayaa...",
    required: "Qasab",
    optional: "Ikhtiyaari",
    confirmDelete: "Tirtir",
    deleteTitle: "Tirtiridda Laanta",
    deleteHint: "Xogtan dib loo soo celin karo ma ahan. Ma hubtaa inaad tirtirto laantan?",
    yesDelete: "Haa, Tirtir",
    successCreate: "Laanta si guul leh ayaa loo abuuray.",
    successUpdate: "Laanta si guul leh ayaa loo cusboonaysiiyay.",
    successDelete: "Laanta si guul leh ayaa loo tirtiray.",
    successStatus: "Xaaladda laanta waa la beddelay.",
    error: "Wax baa khaldamay.",
    schoolMissing: "School ID lama helin. Fadlan hubi user-kaaga iyo school context-ka.",
    ownerOnly: "Kaliya School Owner ayaa maamuli kara laamaha.",
    managerAssigned: "Maamulaha laanta waxaa lagu maamuli karaa Staffs page.",
    close: "Xir",
    retry: "Mar kale isku day",
    refresh: "Refresh",
    refreshing: "Waa la cusboonaysiinayaa...",
    created: "La abuuray",
    branchDetails: "Faahfaahinta Laanta",
    generalInfo: "Macluumaadka Guud",
    contactInfo: "Macluumaadka Xiriirka",
    locationInfo: "Macluumaadka Goobta",
    regionalInfo: "Macluumaadka Gobolka",
    selectCurrency: "Dooro lacag",
    selectTimezone: "Dooro timezone",
    generating: "Automatic",
    exportCSV: "Soo deji CSV",
    selected: "Lao doortay",
    bulkActivate: "Ka dhig Firfircoon",
    bulkDeactivate: "Ka dhig Aan Firfircoonayn",
    bulkDelete: "Tirtir Kuwa la doortay",
    copied: "Waa la kopeeyay!",
    sortBy: "U kala saar",
    newest: "Ugu Billeeysan",
    oldest: "Ugu Horeeyay",
    nameAsc: "Magaca (A-Z)",
    nameDesc: "Magaca (Z-A)",
    online: "Online",
    offline: "Offline",
    pending: "Isbeddello sugaya isku-waafajin",
    all: "Dhammaan",
    actions: "Ficillada",
  },
  en: {
    branches: "Branch Management",
    branchManagement: "Create, update, and monitor school branches and locations",
    subtitle: "Manage all school branches from one professional workspace.",
    addBranch: "Add New Branch",
    editBranch: "Edit Branch",
    search: "Search branch, code, city...",
    allStatus: "All Status",
    active: "Active",
    inactive: "Inactive",
    totalBranches: "Total Branches",
    activeBranches: "Active Branches",
    inactiveBranches: "Inactive Branches",
    cities: "Cities",
    branchName: "Branch Name",
    branchCode: "Branch Code",
    phone: "Phone",
    email: "Email",
    manager: "Manager",
    address: "Address",
    city: "City",
    location: "Location",
    latitude: "Latitude",
    longitude: "Longitude",
    currency: "Currency",
    timezone: "Timezone",
    status: "Status",
    cancel: "Cancel",
    save: "Save",
    update: "Update",
    delete: "Delete",
    edit: "Edit",
    activate: "Activate",
    deactivate: "Deactivate",
    noBranches: "No branches found",
    noBranchesDescription: "Start by adding the first branch of your school.",
    addFirstBranch: "Add First Branch",
    loading: "Loading...",
    saving: "Saving...",
    updating: "Updating...",
    deleting: "Deleting...",
    required: "Required",
    optional: "Optional",
    confirmDelete: "Delete",
    deleteTitle: "Delete Branch",
    deleteHint: "This action cannot be undone. Are you sure you want to delete this branch?",
    yesDelete: "Yes, Delete",
    successCreate: "Branch created successfully.",
    successUpdate: "Branch updated successfully.",
    successDelete: "Branch deleted successfully.",
    successStatus: "Branch status updated.",
    error: "Something went wrong.",
    schoolMissing: "School ID was not found. Please check your user and school context.",
    ownerOnly: "Only the School Owner can manage branches.",
    managerAssigned: "Branch managers can be managed from the Staffs page.",
    close: "Close",
    retry: "Try Again",
    refresh: "Refresh",
    refreshing: "Refreshing...",
    created: "Created",
    branchDetails: "Branch Details",
    generalInfo: "General Information",
    contactInfo: "Contact Information",
    locationInfo: "Location Information",
    regionalInfo: "Regional Information",
    selectCurrency: "Select currency",
    selectTimezone: "Select timezone",
    generating: "Automatic",
    exportCSV: "Export CSV",
    selected: "Selected",
    bulkActivate: "Set Active",
    bulkDeactivate: "Set Inactive",
    bulkDelete: "Delete Selected",
    copied: "Copied!",
    sortBy: "Sort By",
    newest: "Newest First",
    oldest: "Oldest First",
    nameAsc: "Name (A-Z)",
    nameDesc: "Name (Z-A)",
    online: "Online",
    offline: "Offline",
    pending: "Changes waiting to sync",
    all: "All",
    actions: "Actions",
  },
  am: {
    branches: "የቅርንጫፍ አስተዳደር",
    branchManagement: "የትምህርት ቤት ቅርንጫፎችን ይፍጠሩ፣ ያዘምኑ እና ይቆጣጠሩ",
    subtitle: "ሁሉንም የትምህርት ቤት ቅርንጫፎች ከአንድ ቦታ ያስተዳድሩ።",
    addBranch: "አዲስ ቅርንጫፍ ጨምር",
    editBranch: "ቅርንጫፍ አስተካክል",
    search: "ቅርንጫፍ በስም ወይም በኮድ ፈልግ...",
    allStatus: "ሁሉም",
    active: "ንቁ",
    inactive: "የተዘጋ",
    totalBranches: "ጠቅላላ ቅርንጫፎች",
    activeBranches: "ንቁ ቅርንጫፎች",
    inactiveBranches: "የተዘጉ ቅርንጫፎች",
    cities: "ከተሞች",
    branchName: "የቅርንጫፍ ስም",
    branchCode: "የቅርንጫፍ ኮድ",
    phone: "ስልክ",
    email: "ኢሜይል",
    manager: "አስተዳዳሪ",
    address: "አድራሻ",
    city: "ከተማ",
    location: "ቦታ",
    latitude: "Latitude",
    longitude: "Longitude",
    currency: "ምንዛሬ",
    timezone: "የሰዓት ክልል",
    status: "ሁኔታ",
    cancel: "ሰርዝ",
    save: "አስቀምጥ",
    update: "አዘምን",
    delete: "ሰርዝ",
    edit: "አስተካክል",
    activate: "አንቃ",
    deactivate: "አሰናክል",
    noBranches: "ምንም ቅርንጫፍ አልተገኘም",
    noBranchesDescription: "የመጀመሪያውን የትምህርት ቤት ቅርንጫፍ በመጨመር ይጀምሩ።",
    addFirstBranch: "የመጀመሪያ ቅርንጫፍ ጨምር",
    loading: "በመጫን ላይ...",
    saving: "በማስቀመጥ ላይ...",
    updating: "በማዘመን ላይ...",
    deleting: "በመሰረዝ ላይ...",
    required: "አስፈላጊ",
    optional: "አማራጭ",
    confirmDelete: "ሰርዝ",
    deleteTitle: "ቅርንጫፍ ሰርዝ",
    deleteHint: "ይህ ድርጊት አይመለስም። እርግጠኛ ነዎት መሰረዝ ይፈልጋሉ?",
    yesDelete: "አዎ፣ ሰርዝ",
    successCreate: "ቅርንጫፉ በተሳካ ሁኔታ ተፈጥሯል።",
    successUpdate: "ቅርንጫፉ በተሳካ ሁኔታ ተዘምኗል።",
    successDelete: "ቅርንጫፉ ተሰርዟል።",
    successStatus: "የቅርንጫፉ ሁኔታ ተዘምኗል።",
    error: "ስህተት ተፈጥሯል።",
    schoolMissing: "School ID አልተገኘም። የተጠቃሚውን መረጃ ያረጋግጡ።",
    ownerOnly: "የትምህርት ቤቱ ባለቤት ብቻ ቅርንጫፎችን ማስተዳደር ይችላል።",
    managerAssigned: "የቅርንጫፍ አስተዳዳሪ በStaffs page ሊመደብ ይችላል።",
    close: "ዝጋ",
    retry: "እንደገና ሞክር",
    refresh: "አድስ",
    refreshing: "በማደስ ላይ...",
    created: "ተፈጥሯል",
    branchDetails: "የቅርንጫፍ ዝርዝር",
    generalInfo: "አጠቃላይ መረጃ",
    contactInfo: "የመገናኛ መረጃ",
    locationInfo: "የቦታ መረጃ",
    regionalInfo: "የክልል መረጃ",
    selectCurrency: "ምንዛሬ ይምረጡ",
    selectTimezone: "የሰዓት ክልል ይምረጡ",
    generating: "Automatic",
    exportCSV: "ወደ CSV አውርድ",
    selected: "ተመርጧል",
    bulkActivate: "ንቁ አድርግ",
    bulkDeactivate: "አሰናክል",
    bulkDelete: "የተመረጡትን ሰርዝ",
    copied: "ተቀድቷል!",
    sortBy: "በቅደም ተከተል",
    newest: "አዲስ",
    oldest: "የቆየ",
    nameAsc: "ስም (A-Z)",
    nameDesc: "ስም (Z-A)",
    online: "Online",
    offline: "Offline",
    pending: "ለማመሳሰል የሚጠብቁ ለውጦች",
    all: "ሁሉም",
    actions: "ድርጊቶች",
  },
};

// ============================================================
// HELPERS
// ============================================================

const emptyForm: BranchForm = {
  branch_name: "",
  branch_code: "",
  phone: "",
  email: "",
  manager_name: "",
  address: "",
  city: "",
  latitude: "",
  longitude: "",
  location: "",
  currency: "ETB",
  timezone: "Africa/Addis_Ababa",
  status: "active",
};

const generateBranchCode = () => {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `BR-${random}`;
};

const normalizeError = (error: any) => {
  if (!error) return "Unknown error";
  return error.message || error.details || error.hint || "Unknown database error";
};

// ============================================================
// COMPONENT
// ============================================================

const Branches: React.FC = () => {
  const { darkMode, language } = useApp();
  const dark = darkMode;
  const muted = dark ? "text-slate-400" : "text-slate-500";
  const { profile, user } = useAuthStore();

  const t = translations[(language as Language) || "en"] || translations.en;

  // AUTH & SCHOOL CONTEXT
  const currentRole = String(profile?.roles?.name || profile?.role || user?.role || "")
    .trim()
    .toLowerCase();

  const isOwner = currentRole === "school owner" || currentRole === "owner";

  const schoolId =
    (profile as any)?.school_id ||
    (profile as any)?.schoolId ||
    (user as any)?.school_id ||
    (user as any)?.schoolId ||
    null;

  // STATE MANAGEMENT
  const [branches, setBranches] = useState<SchoolBranch[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  // Selection for Bulk Actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modals
  const [showModal, setShowModal] = useState(false);
  const [editingBranch, setEditingBranch] = useState<SchoolBranch | null>(null);

  // Delete Target Portal Modal State
  const [branchToDelete, setBranchToDelete] = useState<SchoolBranch | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Dropdown Pop-over Position
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number; right: number } | null>(null);

  const [form, setForm] = useState<BranchForm>(emptyForm);
  const [isOnline, setIsOnline] = useState(
    typeof navigator === "undefined" ? true : navigator.onLine
  );
  const [pendingSync, setPendingSync] = useState(0);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // THEME STYLES (Matched to Classes.tsx / Courses.tsx)
  const pageClass = `relative min-h-screen w-full max-w-none min-w-0 px-0 py-0.5 sm:px-0 sm:py-1 transition-colors duration-300 overflow-x-clip font-sans ${darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'}`;
  const cardClass = `min-w-0 rounded-2xl border p-3.5 sm:p-5 lg:p-6 backdrop-blur-md transition-all ${darkMode ? 'bg-[#111827]/90 border-blue-500/25 shadow-[0_0_25px_-5px_rgba(59,130,246,.12)]' : 'bg-white/95 border-blue-100 shadow-[0_10px_30px_-10px_rgba(15,23,42,.10)]'}`;
  const inputClass = `w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 ${darkMode ? 'bg-[#1F2937] border-slate-700 text-white placeholder:text-slate-500' : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400'}`;
  const filterSelectClass = `rounded-xl border px-3 py-2.5 text-sm outline-none cursor-pointer focus:ring-2 focus:ring-blue-500/30 ${darkMode ? 'bg-[#0F172A] border-slate-700/80 text-white' : 'bg-white border-slate-200 text-slate-900'}`;

  // FETCH DATA
  const fetchBranches = useCallback(async () => {
    if (!schoolId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      if (navigator.onLine) {
        const { data, error } = await supabase
          .from("school_branches")
          .select(`
            id, school_id, branch_name, branch_code, phone, email,
            manager_name, address, city, latitude, longitude,
            status, created_at, currency, timezone, location
          `)
          .eq("school_id", schoolId)
          .order("created_at", { ascending: false });

        if (error) throw error;

        const rows = (data || []) as SchoolBranch[];
        setBranches(rows);

        // Keep local Dexie store updated
        await Promise.all(rows.map((branch) => saveBranchOffline(branch)));
        return;
      }

      const cached = await getOfflineBranches(schoolId);
      setBranches(cached as unknown as SchoolBranch[]);
    } catch (error: any) {
      console.error("FETCH SCHOOL BRANCHES ERROR:", error);
      if (!navigator.onLine) {
        try {
          const cached = await getOfflineBranches(schoolId);
          setBranches(cached as unknown as SchoolBranch[]);
          setErrorMessage("");
          return;
        } catch (cacheError) {
          console.error("OFFLINE CACHE LOAD ERROR:", cacheError);
        }
      }
      setErrorMessage(normalizeError(error));
    } finally {
      setLoading(false);
    }
  }, [schoolId]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchBranches();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchBranches();
  }, [fetchBranches]);

  useEffect(() => {
    initializeOfflineSync();

    const refreshPendingSync = async () => {
      try {
        const items = await getPendingSyncItems();
        setPendingSync(items.length);
      } catch (error) {
        console.error("Sync count failed", error);
      }
    };

    refreshPendingSync();
    const pendingTimer = window.setInterval(refreshPendingSync, 2000);

    const handleOnline = () => {
      setIsOnline(true);
      fetchBranches();
    };

    const handleOffline = () => {
      setIsOnline(false);
      if (schoolId) {
        getOfflineBranches(schoolId)
          .then((cached) => setBranches(cached as unknown as SchoolBranch[]))
          .catch((err) => console.error(err));
      }
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.clearInterval(pendingTimer);
    };
  }, [fetchBranches, schoolId]);

  // AUTO CLEAR MESSAGES
  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => setSuccessMessage(""), 4000);
    return () => clearTimeout(timer);
  }, [successMessage]);

  useEffect(() => {
    if (!errorMessage) return;
    const timer = setTimeout(() => setErrorMessage(""), 7000);
    return () => clearTimeout(timer);
  }, [errorMessage]);

  // FILTER & SORT
  const filteredBranches = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    let result = branches.filter((branch) => {
      const matchesSearch =
        !search ||
        branch.branch_name?.toLowerCase().includes(search) ||
        branch.branch_code?.toLowerCase().includes(search) ||
        branch.city?.toLowerCase().includes(search) ||
        branch.manager_name?.toLowerCase().includes(search) ||
        branch.phone?.toLowerCase().includes(search);

      const matchesStatus = statusFilter === "all" || branch.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    // Sorting
    return result.sort((a, b) => {
      if (sortBy === "name_asc") return a.branch_name.localeCompare(b.branch_name);
      if (sortBy === "name_desc") return b.branch_name.localeCompare(a.branch_name);
      if (sortBy === "oldest") return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [branches, searchTerm, statusFilter, sortBy]);

  // STATS
  const stats = useMemo(() => {
    const active = branches.filter((b) => b.status === "active").length;
    const inactive = branches.filter((b) => b.status === "inactive").length;
    const cities = new Set(branches.map((b) => b.city?.trim()).filter(Boolean)).size;

    return { total: branches.length, active, inactive, cities };
  }, [branches]);

  // SELECTION HANDLERS
  const toggleSelectAll = () => {
    if (selectedIds.length === filteredBranches.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredBranches.map((b) => b.id));
    }
  };

  const toggleSelectBranch = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // EXPORT CSV FEATURE
  const exportToCSV = () => {
    if (!branches.length) return;

    const headers = ["ID,Name,Code,City,Phone,Email,Manager,Status,Created At"];
    const rows = filteredBranches.map((b) =>
      [
        `"${b.id}"`,
        `"${b.branch_name}"`,
        `"${b.branch_code || ""}"`,
        `"${b.city || ""}"`,
        `"${b.phone || ""}"`,
        `"${b.email || ""}"`,
        `"${b.manager_name || ""}"`,
        `"${b.status}"`,
        `"${b.created_at}"`,
      ].join(",")
    );

    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `School_Branches_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // BULK ACTIONS
  const handleBulkStatusChange = async (nextStatus: "active" | "inactive") => {
    if (!selectedIds.length || !isOwner) return;

    setSaving(true);
    try {
      if (!navigator.onLine) {
        await Promise.all(
          selectedIds.map((id) => updateBranchOffline(id, schoolId!, { status: nextStatus }))
        );
      } else {
        const { error } = await supabase
          .from("school_branches")
          .update({ status: nextStatus })
          .in("id", selectedIds)
          .eq("school_id", schoolId);

        if (error) throw error;
      }

      setBranches((prev) =>
        prev.map((b) => (selectedIds.includes(b.id) ? { ...b, status: nextStatus } : b))
      );

      setSuccessMessage(t.successStatus);
      setSelectedIds([]);
    } catch (err: any) {
      setErrorMessage(normalizeError(err));
    } finally {
      setSaving(false);
    }
  };

  // FORM CONTROLS
  const openCreateModal = () => {
    setEditingBranch(null);
    setForm({ ...emptyForm, branch_code: generateBranchCode() });
    setErrorMessage("");
    setShowModal(true);
  };

  const openEditModal = (branch: SchoolBranch) => {
    setEditingBranch(branch);
    setForm({
      branch_name: branch.branch_name || "",
      branch_code: branch.branch_code || "",
      phone: branch.phone || "",
      email: branch.email || "",
      manager_name: branch.manager_name || "",
      address: branch.address || "",
      city: branch.city || "",
      latitude: branch.latitude !== null ? String(branch.latitude) : "",
      longitude: branch.longitude !== null ? String(branch.longitude) : "",
      location: branch.location || "",
      currency: branch.currency || "ETB",
      timezone: branch.timezone || "Africa/Addis_Ababa",
      status: branch.status || "active",
    });
    setErrorMessage("");
    setShowModal(true);
    setOpenMenu(null);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditingBranch(null);
    setForm(emptyForm);
  };

  const updateField = (field: keyof BranchForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!form.branch_name.trim()) return `${t.branchName} is required.`;
    if (!schoolId) return t.schoolMissing;
    return null;
  };

  // SAVE OR UPDATE
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!isOwner) {
      setErrorMessage(t.ownerOnly);
      return;
    }

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setSaving(true);

    try {
      const payload = {
        branch_name: form.branch_name.trim(),
        branch_code: form.branch_code.trim() || generateBranchCode(),
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        manager_name: form.manager_name.trim() || null,
        address: form.address.trim() || null,
        city: form.city.trim() || null,
        latitude: form.latitude.trim() ? Number(form.latitude) : null,
        longitude: form.longitude.trim() ? Number(form.longitude) : null,
        location: form.location.trim() || null,
        currency: form.currency || "ETB",
        timezone: form.timezone || "Africa/Addis_Ababa",
        status: form.status || "active",
      };

      const offlineBranch: SchoolBranch = {
        id: editingBranch?.id || (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `offline-${Date.now()}`),
        school_id: schoolId,
        ...payload,
        created_at: editingBranch?.created_at || new Date().toISOString(),
      };

      if (!navigator.onLine) {
        if (editingBranch) {
          await updateBranchOffline(editingBranch.id, schoolId, payload);
          setBranches((prev) =>
            prev.map((b) => (b.id === editingBranch.id ? { ...b, ...offlineBranch } : b))
          );
          setSuccessMessage(`${t.successUpdate} (offline)`);
        } else {
          await createBranchOffline(offlineBranch);
          setBranches((prev) => [offlineBranch, ...prev]);
          setSuccessMessage(`${t.successCreate} (offline)`);
        }
      } else if (editingBranch) {
        const { error } = await supabase
          .from("school_branches")
          .update(payload)
          .eq("id", editingBranch.id)
          .eq("school_id", schoolId);

        if (error) throw error;
        await saveBranchOffline({ ...editingBranch, ...offlineBranch });
        setSuccessMessage(t.successUpdate);
      } else {
        const { error } = await supabase
          .from("school_branches")
          .insert({ school_id: schoolId, ...payload });

        if (error) throw error;
        setSuccessMessage(t.successCreate);
      }

      setShowModal(false);
      setEditingBranch(null);
      setForm(emptyForm);

      if (navigator.onLine) {
        await fetchBranches();
      }
    } catch (error: any) {
      console.error("SAVE BRANCH ERROR:", error);
      setErrorMessage(normalizeError(error));
    } finally {
      setSaving(false);
    }
  };

  // TOGGLE STATUS
  const toggleStatus = async (branch: SchoolBranch) => {
    if (!isOwner) {
      setErrorMessage(t.ownerOnly);
      return;
    }

    setOpenMenu(null);
    const nextStatus = branch.status === "active" ? "inactive" : "active";

    try {
      if (!navigator.onLine) {
        await updateBranchOffline(branch.id, schoolId!, { status: nextStatus });
      } else {
        const { error } = await supabase
          .from("school_branches")
          .update({ status: nextStatus })
          .eq("id", branch.id)
          .eq("school_id", schoolId);

        if (error) throw error;
      }

      await saveBranchOffline({ ...branch, status: nextStatus });
      setBranches((prev) => prev.map((b) => (b.id === branch.id ? { ...b, status: nextStatus } : b)));
      setSuccessMessage(t.successStatus);
    } catch (error: any) {
      setErrorMessage(normalizeError(error));
    }
  };

  // DELETE
  const askDelete = (branch: SchoolBranch) => {
    if (!isOwner) {
      setErrorMessage(t.ownerOnly);
      return;
    }
    setBranchToDelete(branch);
    setOpenMenu(null);
  };

  const confirmDelete = async () => {
    if (!branchToDelete || !schoolId) return;

    setDeleting(true);
    try {
      if (!navigator.onLine) {
        await deleteBranchOffline(branchToDelete.id, schoolId);
      } else {
        const { error } = await supabase
          .from("school_branches")
          .delete()
          .eq("id", branchToDelete.id)
          .eq("school_id", schoolId);

        if (error) throw error;
      }

      await deleteBranchOffline(branchToDelete.id, schoolId);
      setBranches((prev) => prev.filter((b) => b.id !== branchToDelete.id));
      setSuccessMessage(t.successDelete);
      setBranchToDelete(null);
    } catch (error: any) {
      setErrorMessage(normalizeError(error));
    } finally {
      setDeleting(false);
    }
  };

  // COPY QUICK DETAILS
  const copyBranchInfo = (branch: SchoolBranch) => {
    const text = `${branch.branch_name} (${branch.branch_code || "N/A"})\nPhone: ${branch.phone || "N/A"}\nCity: ${branch.city || "N/A"}`;
    navigator.clipboard.writeText(text);
    setCopiedId(branch.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className={pageClass}>
        <NetworkSensor />
        <div className={`mx-auto my-0.5 w-[98%] max-w-[98%] min-w-0 p-3 sm:p-4 lg:p-5 space-y-4 sm:space-y-5 rounded-3xl border shadow-sm overflow-hidden animate-pulse ${darkMode?'bg-[#151A24]/80 border-white/10':'bg-white/90 border-slate-200'}`}>
          <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-slate-500/15 pb-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className={`h-11 w-11 sm:h-12 sm:w-12 shrink-0 rounded-2xl ${darkMode?'bg-slate-700/75':'bg-slate-200'}`}/>
              <div className="min-w-0 flex-1 space-y-2">
                <div className={`h-6 sm:h-7 w-56 max-w-full rounded-lg ${darkMode?'bg-slate-700/75':'bg-slate-200'}`}/>
                <div className={`h-3 sm:h-3.5 w-80 max-w-full rounded-md ${darkMode?'bg-slate-800/75':'bg-slate-100'}`}/>
              </div>
            </div>
            <div className={`h-11 w-full sm:w-52 rounded-xl ${darkMode?'bg-slate-700/75':'bg-slate-200'}`}/>
          </header>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{[1,2,3,4].map(n=><div key={n} className={`h-24 rounded-2xl ${darkMode?'bg-slate-800/75':'bg-slate-100'}`}/>)}</div>
          <div className={`h-28 rounded-2xl ${darkMode?'bg-slate-800/75':'bg-slate-100'}`}/>
          <div className="space-y-3">{[1,2,3,4].map(n=><div key={n} className={`h-16 rounded-xl ${darkMode?'bg-slate-800/75':'bg-slate-100'}`}/>)}</div>
        </div>
      </div>
    );
  }

  if (!schoolId) {
    return (
      <div className={`${pageClass} flex items-center justify-center`}>
        <NetworkSensor />
        <div className={`${cardClass} mx-auto w-[98%] max-w-lg text-center`}>
          <ShieldCheck size={40} className="mx-auto mb-4 text-blue-500" />
          <h2 className="text-xl font-bold mb-2">{t.schoolMissing}</h2>
          <p className={`text-sm opacity-75`}>User profile must contain a valid school_id.</p>
          <button
            onClick={fetchBranches}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <RefreshCw size={17} />
            {t.retry}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={pageClass}>
      <NetworkSensor />

      {/* Background Ambient Glowing Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && <>
          <div className="absolute rounded-full filter blur-[24px] animate-pulse" style={{bottom:'-720px',left:'-150px',width:'750px',height:'750px',background:'radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)',boxShadow:'inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)'}} />
          <div className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40" style={{background:'radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)',boxShadow:'0 0 100px rgba(59, 130, 246, 0.4)'}} />
        </>}
        {!darkMode && <>
          <div className="absolute top-[15%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
          <div className="absolute top-[18%] -right-[80px] w-[220px] h-[220px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
        </>}
        <div className="absolute inset-0" style={{background:`radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59, 130, 246, ${darkMode ? '0.22' : '0.08'}), transparent)`}} />
        <div className="absolute inset-0" style={{backgroundImage:`radial-gradient(${darkMode ? 'rgba(255, 255, 255, 0.07)' : 'rgba(15, 23, 42, 0.035)'} 1.4px, transparent 1.4px)`,backgroundSize:'28px 28px'}} />
        <svg className="w-full h-full" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none"><defs><linearGradient id="waveRibbonGrad" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2"/><stop offset="35%" stopColor="#60A5FA" stopOpacity="1"/><stop offset="70%" stopColor="#3B82F6" stopOpacity="0.8"/><stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.2"/></linearGradient><filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={darkMode ? '6' : '2'} result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter></defs><g filter="url(#glow)" style={{stroke:'url(#waveRibbonGrad)',strokeWidth:darkMode?'2px':'1.2px',fill:'none',opacity:darkMode?0.95:0.65}}><path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380"/><path d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365" opacity="0.7"/><path d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350" opacity="0.4"/></g></svg>
      </div>

      <div className={`relative z-10 mx-auto my-0.5 w-[98%] max-w-[98%] min-w-0 p-3 sm:p-4 lg:p-5 space-y-4 sm:space-y-5 rounded-3xl border shadow-sm overflow-hidden ${
        darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
      }`}>
        <div className="relative z-10 w-full min-w-0 space-y-4 sm:space-y-5">
          
          {/* Header Section: Title + Online Status + Refresh Button + Add Branch Button */}
          <header className="flex w-full min-w-0 flex-col gap-3 border-b border-slate-700/20 pb-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex w-full min-w-0 items-center gap-2.5 sm:gap-3 xl:flex-1">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 sm:rounded-2xl ${darkMode ? 'bg-blue-500/15 text-blue-300 border border-blue-400/20' : 'bg-blue-100 text-blue-700 border border-blue-200'}`}>
                <Building2 size={22}/>
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="break-words text-lg font-black tracking-tight sm:text-2xl lg:text-3xl">{t.branches}</h1>
                <p className={`mt-0.5 max-w-2xl text-[11px] leading-4 sm:text-sm sm:leading-5 line-clamp-2 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t.branchManagement}</p>
              </div>
            </div>

            {/* Responsive actions: two columns on phones, flexible row on larger screens */}
            <div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-start xl:w-auto xl:justify-end">
              {/* Online / Offline Status Badge */}
              <div className={`col-span-2 inline-flex min-w-0 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[11px] font-bold sm:col-span-1 sm:px-3.5 sm:text-xs ${isOnline ? (darkMode ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 'border-emerald-200 bg-emerald-50 text-emerald-700') : (darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-400' : 'border-amber-200 bg-amber-50 text-amber-700')}`}>
                <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                {isOnline ? t.online : t.offline}
              </div>

              {/* Refresh Button */}
              <button 
                onClick={handleRefresh} 
                disabled={refreshing}
                className={`inline-flex min-w-0 w-full items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-[11px] font-bold transition cursor-pointer sm:w-auto sm:gap-2 sm:px-4 sm:text-sm ${darkMode ? 'border-slate-700 bg-[#1E293B] text-slate-200 hover:bg-slate-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
              >
                <RefreshCw size={16} className={refreshing ? 'animate-spin text-blue-400' : ''}/>
                <span className="truncate">{refreshing ? t.refreshing : t.refresh}</span>
              </button>

              {/* Export CSV Button */}
  <button
    type="button"
    onClick={exportToCSV}
    disabled={branches.length === 0}
    className={`inline-flex min-w-0 w-full items-center justify-center gap-2 rounded-xl border px-2.5 py-2.5 text-[11px] font-bold transition sm:w-auto sm:px-4 sm:text-sm ${
      darkMode
        ? "border-slate-700 bg-[#1E293B] text-slate-200 hover:bg-slate-700"
        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
    } disabled:cursor-not-allowed disabled:opacity-50`}
  >
    <Download size={16} className="shrink-0" />
    <span className="truncate">{t.exportCSV}</span>
  </button>

  {/* Add Branch Button */}
  {isOwner && (
    <button
      type="button"
      onClick={openCreateModal}
      className="inline-flex min-w-0 w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-2 py-2.5 text-[11px] font-bold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500 sm:w-auto sm:gap-2 sm:px-5 sm:text-sm"
    >
      <Plus size={18} className="shrink-0" />
      <span className="truncate">{t.addBranch}</span>
    </button>
              )}
            </div>
          </header>

          {!isOnline && (
            <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${darkMode?'border-amber-500/25 bg-amber-500/10 text-amber-200':'border-amber-200 bg-amber-50 text-amber-800'}`}>
              <WifiOff size={18}/>
              <div>{t.offline}{pendingSync>0&&<p className="mt-1 text-xs">{t.pending}</p>}</div>
            </div>
          )}

          {successMessage && (
            <div className={`flex justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${darkMode ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
              <span>{successMessage}</span>
              <button onClick={()=>setSuccessMessage("")}><X size={16}/></button>
            </div>
          )}

          {errorMessage && (
            <div className={`flex justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${darkMode ? 'border-rose-500/25 bg-rose-500/10 text-rose-300' : 'border-rose-200 bg-rose-50 text-rose-700'}`}>
              <span>{errorMessage}</span>
              <button onClick={()=>setErrorMessage("")}><X size={16}/></button>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <div className={`${cardClass} flex items-center justify-between`}>
              <div>
                <p className={`text-xs uppercase tracking-wider font-semibold ${muted}`}>{t.totalBranches}</p>
                <h3 className="mt-1 text-xl font-black sm:text-2xl">{stats.total}</h3>
              </div>
              <div className={`shrink-0 rounded-xl border p-2.5 sm:p-3 ${darkMode?'bg-blue-500/10 border-blue-500/20 text-blue-300':'bg-blue-50 border-blue-100 text-blue-600'}`}>
                <Building2 size={22}/>
              </div>
            </div>

            <div className={`${cardClass} flex items-center justify-between`}>
              <div>
                <p className={`text-xs uppercase tracking-wider font-semibold ${muted}`}>{t.activeBranches}</p>
                <h3 className="mt-1 text-xl font-black sm:text-2xl">{stats.active}</h3>
              </div>
              <div className={`shrink-0 rounded-xl border p-2.5 sm:p-3 ${darkMode?'bg-emerald-500/10 border-emerald-500/20 text-emerald-300':'bg-emerald-50 border-emerald-100 text-emerald-600'}`}>
                <CheckCircle2 size={22}/>
              </div>
            </div>

            <div className={`${cardClass} flex items-center justify-between`}>
              <div>
                <p className={`text-xs uppercase tracking-wider font-semibold ${muted}`}>{t.inactiveBranches}</p>
                <h3 className="mt-1 text-xl font-black sm:text-2xl">{stats.inactive}</h3>
              </div>
              <div className={`shrink-0 rounded-xl border p-2.5 sm:p-3 ${darkMode?'bg-rose-500/10 border-rose-500/20 text-rose-300':'bg-rose-50 border-rose-100 text-rose-600'}`}>
                <XCircle size={22}/>
              </div>
            </div>

            <div className={`${cardClass} flex items-center justify-between`}>
              <div>
                <p className={`text-xs uppercase tracking-wider font-semibold ${muted}`}>{t.cities}</p>
                <h3 className="mt-1 text-xl font-black sm:text-2xl">{stats.cities}</h3>
              </div>
              <div className={`shrink-0 rounded-xl border p-2.5 sm:p-3 ${darkMode?'bg-purple-500/10 border-purple-500/20 text-purple-300':'bg-purple-50 border-purple-100 text-purple-600'}`}>
                <MapPin size={22}/>
              </div>
            </div>
          </div>

          {/* Filters Bar Section */}
          <div className={cardClass}>
            <div className="flex items-center gap-2 mb-3 font-bold text-xs uppercase tracking-wider text-blue-400">
              <Filter size={15} />
              <span>Filters</span>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-3 md:items-center">
              {/* Search Bar */}
              <div className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border ${darkMode ? 'bg-[#0F172A] border-slate-700/80 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
                <Search size={18} className="text-slate-400 shrink-0" />
                <input 
                  value={searchTerm} 
                  onChange={e => setSearchTerm(e.target.value)} 
                  placeholder={t.search} 
                  className="w-full bg-transparent outline-none text-xs sm:text-sm placeholder:text-slate-500"
                />
              </div>

              {/* Status Filter */}
              <select 
                value={statusFilter} 
                onChange={e => setStatusFilter(e.target.value as any)} 
                className={`${filterSelectClass} w-full min-w-0`}
              >
                <option value="all">{t.allStatus}</option>
                <option value="active">{t.active}</option>
                <option value="inactive">{t.inactive}</option>
              </select>

              {/* Sorting Filter */}
              <select 
                value={sortBy} 
                onChange={e => setSortBy(e.target.value as any)} 
                className={`${filterSelectClass} w-full min-w-0`}
              >
                <option value="newest">{t.newest}</option>
                <option value="oldest">{t.oldest}</option>
                <option value="name_asc">{t.nameAsc}</option>
                <option value="name_desc">{t.nameDesc}</option>
              </select>
            </div>

            {selectedIds.length > 0 && isOwner && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 border-blue-500/20">
                <span className="text-xs font-semibold text-blue-500">{selectedIds.length} {t.selected}</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleBulkStatusChange("active")} className="rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-500 hover:bg-emerald-500/20">
                    {t.bulkActivate}
                  </button>
                  <button onClick={() => handleBulkStatusChange("inactive")} className="rounded-lg bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-500 hover:bg-amber-500/20">
                    {t.bulkDeactivate}
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {/* Main Branches Data Table */}
          <div className={cardClass}>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <LayersIcon size={19} className="text-blue-500"/>
                <h2 className="font-bold">{t.branches}</h2>
              </div>
              <span className={`text-xs ${muted}`}>{filteredBranches.length} / {branches.length}</span>
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[750px] text-left border-collapse">
                <thead>
                  <tr className={`border-b text-xs uppercase tracking-wider ${darkMode?'border-slate-800 text-slate-400':'border-slate-200 text-slate-500'}`}>
                    {isOwner && (
                      <th className="py-3 px-4 w-12 text-center">
                        <button onClick={toggleSelectAll} className="text-blue-500">
                          {selectedIds.length === filteredBranches.length ? <CheckSquare size={16}/> : <Square size={16}/>}
                        </button>
                      </th>
                    )}
                    <th className="py-3 px-4">{t.branchName}</th>
                    <th className="py-3 px-4">{t.location}</th>
                    <th className="py-3 px-4">{t.contactInfo}</th>
                    <th className="py-3 px-4">{t.manager}</th>
                    <th className="py-3 px-4">{t.status}</th>
                    <th className="py-3 px-4 text-right">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className={`divide-y text-sm ${darkMode?'divide-slate-800/70':'divide-slate-100'}`}>
                  {filteredBranches.length ? filteredBranches.map(branch => {
                    const isSelected = selectedIds.includes(branch.id);
                    return (
                      <tr key={branch.id} className={darkMode ? 'hover:bg-blue-500/5' : 'hover:bg-blue-50/70'}>
                        {isOwner && (
                          <td className="py-3 px-4 text-center">
                            <button onClick={() => toggleSelectBranch(branch.id)} className="text-blue-500">
                              {isSelected ? <CheckSquare size={16}/> : <Square size={16}/>}
                            </button>
                          </td>
                        )}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <BranchAvatar name={branch.branch_name} />
                            <div>
                              <p className={`font-bold ${darkMode?'text-slate-100':'text-slate-800'}`}>{branch.branch_name}</p>
                              <p className={`text-xs ${muted}`}>{branch.branch_code || '—'}</p>
                            </div>
                          </div>
                        </td>
                        <td className={`py-3 px-4 ${darkMode?'text-slate-300':'text-slate-600'}`}>
                          <p className="font-medium">{branch.city || '—'}</p>
                          <p className={`text-xs ${muted} truncate max-w-[150px]`}>{branch.address || branch.location || '—'}</p>
                        </td>
                        <td className={`py-3 px-4 text-xs ${muted}`}>
                          {branch.phone && <p>{branch.phone}</p>}
                          {branch.email && <p className="truncate max-w-[150px]">{branch.email}</p>}
                          {!branch.phone && !branch.email && '—'}
                        </td>
                        <td className={`py-3 px-4 text-xs ${darkMode?'text-slate-300':'text-slate-600'}`}>
                          {branch.manager_name || '—'}
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={branch.status} t={t} />
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button onClick={()=>copyBranchInfo(branch)} title="Copy info" className={`p-2 rounded-lg mr-1 cursor-pointer transition ${darkMode?'bg-slate-800 text-slate-300 hover:bg-slate-700':'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                            {copiedId === branch.id ? <Check size={16} className="text-emerald-500"/> : <Copy size={16}/>}
                          </button>
                          {isOwner && (
                            <>
                              <button onClick={()=>openEditModal(branch)} title="Edit" className={`p-2 rounded-lg mr-1 cursor-pointer transition ${darkMode?'bg-blue-500/10 text-blue-300 hover:bg-blue-500/20':'bg-blue-50 text-blue-700 hover:bg-blue-100'}`}>
                                <Edit3 size={16}/>
                              </button>
                              <button onClick={()=>askDelete(branch)} title="Delete" className={`p-2 rounded-lg cursor-pointer transition ${darkMode?'bg-rose-500/10 text-rose-300 hover:bg-rose-500/20':'bg-rose-50 text-rose-700 hover:bg-rose-100'}`}>
                                <Trash2 size={16}/>
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan={isOwner ? 7 : 6} className={`py-12 text-center ${muted}`}>
                        <Building2 size={28} className="mx-auto mb-2 opacity-50"/>
                        {t.noBranches}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile branch cards — avoids a wide, horizontally-scrolling table */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredBranches.length ? filteredBranches.map((branch) => {
                const isSelected = selectedIds.includes(branch.id);
                return (
                  <article key={`mobile-${branch.id}`} className={`min-w-0 rounded-2xl border p-3.5 ${darkMode ? 'border-slate-700/80 bg-slate-900/70' : 'border-slate-200 bg-white'}`}>
                    <div className="flex min-w-0 items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        {isOwner && <button type="button" onClick={() => toggleSelectBranch(branch.id)} aria-label={`Select ${branch.branch_name}`} className="shrink-0 p-1 text-blue-500">{isSelected ? <CheckSquare size={18}/> : <Square size={18}/>}</button>}
                        <BranchAvatar name={branch.branch_name} />
                        <div className="min-w-0">
                          <h3 className={`break-words text-sm font-bold ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>{branch.branch_name}</h3>
                          <p className={`mt-0.5 text-xs ${muted}`}>{branch.branch_code || '—'}</p>
                        </div>
                      </div>
                      <StatusBadge status={branch.status} t={t} />
                    </div>
                    <div className={`mt-3 grid grid-cols-1 gap-2 border-t pt-3 text-xs sm:grid-cols-2 ${darkMode ? 'border-slate-700/70' : 'border-slate-100'}`}>
                      <div className="flex min-w-0 items-start gap-2"><MapPin size={14} className="mt-0.5 shrink-0 text-blue-500"/><span className="min-w-0 break-words">{branch.city || '—'}{(branch.address || branch.location) ? ` · ${branch.address || branch.location}` : ''}</span></div>
                      <div className="flex min-w-0 items-start gap-2"><Phone size={14} className="mt-0.5 shrink-0 text-blue-500"/><span className="min-w-0 break-all">{branch.phone || '—'}</span></div>
                      <div className="flex min-w-0 items-start gap-2"><Mail size={14} className="mt-0.5 shrink-0 text-blue-500"/><span className="min-w-0 break-all">{branch.email || '—'}</span></div>
                      <div className="flex min-w-0 items-start gap-2"><Users size={14} className="mt-0.5 shrink-0 text-blue-500"/><span className="min-w-0 break-words">{branch.manager_name || '—'}</span></div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                      <button type="button" onClick={() => copyBranchInfo(branch)} title="Copy info" className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ${darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'}`}>{copiedId === branch.id ? <Check size={14} className="text-emerald-500"/> : <Copy size={14}/>}<span>{copiedId === branch.id ? t.copied : 'Copy'}</span></button>
                      {isOwner && <>
                        <button type="button" onClick={() => openEditModal(branch)} className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ${darkMode ? 'bg-blue-500/10 text-blue-300' : 'bg-blue-50 text-blue-700'}`}><Edit3 size={14}/>{t.edit}</button>
                        <button type="button" onClick={() => askDelete(branch)} className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ${darkMode ? 'bg-rose-500/10 text-rose-300' : 'bg-rose-50 text-rose-700'}`}><Trash2 size={14}/>{t.delete}</button>
                      </>}
                    </div>
                  </article>
                );
              }) : (
                <div className={`rounded-xl border px-4 py-10 text-center text-sm ${darkMode ? 'border-slate-700 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                  <Building2 size={28} className="mx-auto mb-2 opacity-50"/>{t.noBranches}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Branch Modal (Create / Edit) */}
      {showModal && createPortal(
        <div
          className="fixed inset-0 z-[40] flex items-start justify-center overflow-y-auto overscroll-contain bg-slate-950/70 p-2 backdrop-blur-md sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) closeModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="branch-modal-title"
            className={`relative my-auto flex max-h-[calc(100dvh-1rem)] w-full max-w-2xl min-w-0 flex-col overflow-hidden rounded-2xl border shadow-2xl sm:max-h-[90dvh] sm:rounded-3xl ${darkMode?'bg-[#111827] border-blue-500/30 text-white shadow-[0_0_35px_rgba(37,99,235,.15)]':'bg-white border-slate-200 text-slate-900 shadow-[0_20px_60px_rgba(15,23,42,.18)]'}`}
          >
            <div className={`sticky top-0 z-10 flex min-w-0 items-center justify-between gap-3 border-b px-4 py-3 sm:px-6 sm:py-4 ${darkMode ? 'border-slate-800 bg-[#111827]' : 'border-slate-100 bg-white'}`}>
              <div>
                <div className="text-xs font-bold tracking-widest uppercase text-blue-500">MaamulX</div>
                <h3 id="branch-modal-title" className="break-words text-base font-bold sm:text-lg">{editingBranch ? t.editBranch : t.addBranch}</h3>
              </div>
              <button type="button" onClick={closeModal} aria-label={t.close} className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${darkMode?'text-slate-300 hover:bg-slate-800':'text-slate-600 hover:bg-slate-100'}`}>
                <X size={20}/>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
              <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              <div className="min-w-0 sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold">{t.branchName}</label>
                <input required value={form.branch_name} onChange={e=>updateField("branch_name", e.target.value)} className={inputClass} placeholder="Ex: Main Campus"/>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">{t.branchCode}</label>
                <input value={form.branch_code} onChange={e=>updateField("branch_code", e.target.value)} className={inputClass} placeholder="Ex: BR-1001"/>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">{t.city}</label>
                <input value={form.city} onChange={e=>updateField("city", e.target.value)} className={inputClass} placeholder="Ex: Jigjiga"/>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">{t.phone}</label>
                <input value={form.phone} onChange={e=>updateField("phone", e.target.value)} className={inputClass} placeholder="Ex: +251..."/>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">{t.email}</label>
                <input type="email" value={form.email} onChange={e=>updateField("email", e.target.value)} className={inputClass} placeholder="branch@school.com"/>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">{t.manager}</label>
                <input value={form.manager_name} onChange={e=>updateField("manager_name", e.target.value)} className={inputClass} placeholder="Manager Name"/>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">{t.status}</label>
                <select value={form.status} onChange={e=>updateField("status", e.target.value as any)} className={inputClass}>
                  <option value="active">{t.active}</option>
                  <option value="inactive">{t.inactive}</option>
                </select>
              </div>

              </div>
              <div className={`mt-4 flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end sm:gap-3 ${darkMode?'border-slate-800':'border-slate-100'}`}>
                <button type="button" onClick={closeModal} className={`px-4 py-2.5 rounded-xl text-sm font-semibold ${darkMode?'bg-slate-800 text-slate-300 hover:bg-slate-700':'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                  {t.cancel}
                </button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-60 cursor-pointer">
                  {saving && <Loader2 size={16} className="animate-spin"/>}
                  {saving ? t.saving : t.save}
                </button>
              </div>
            </form>
          </section>
        </div>,
        document.body
      )}

      {/* Delete Confirmation Portal Modal */}
      {branchToDelete && createPortal(
        <div className="fixed inset-0 z-[40] flex items-start justify-center overflow-y-auto overscroll-contain bg-slate-950/70 p-2 backdrop-blur-md sm:items-center sm:p-4" onMouseDown={e=>{if(e.target===e.currentTarget&&!deleting)setBranchToDelete(null);}}>
          <section role="dialog" aria-modal="true" className={`my-auto w-full max-w-md min-w-0 rounded-2xl border p-4 shadow-2xl sm:p-5 ${dark?'border-rose-500/30 bg-[#101827] text-slate-100':'border-slate-200 bg-white text-slate-900'}`}>
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500">
              <Trash2 size={22}/>
            </div>
            <h2 className="text-lg font-black">{t.deleteTitle}</h2>
            <p className={`mt-2 text-sm ${muted}`}>{t.deleteHint}</p>
            <p className="mt-2 text-sm font-semibold text-rose-400">{branchToDelete.branch_name} {branchToDelete.branch_code ? `(${branchToDelete.branch_code})` : ''}</p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button disabled={deleting} onClick={()=>setBranchToDelete(null)} className={`rounded-xl border px-4 py-2.5 text-sm font-semibold ${dark?'border-slate-700 hover:bg-slate-800':'border-slate-200 hover:bg-slate-50'}`}>
                {t.cancel}
              </button>
              <button disabled={deleting} onClick={()=>void confirmDelete()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60 cursor-pointer">
                {deleting ? <Loader2 size={16} className="animate-spin"/> : <Trash2 size={16} />}
                {t.confirmDelete}
              </button>
            </div>
          </section>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Branches;

// Helper component for avatar initials
const BranchAvatar: React.FC<{ name: string }> = ({ name }) => {
  const initials = name?.split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "B";
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-xs font-black text-white shadow-md">
      {initials}
    </div>
  );
};

const StatusBadge: React.FC<{ status: "active" | "inactive"; t: any }> = ({ status, t }) => {
  const active = status === "active";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
      active ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border-rose-500/20"
    }`}>
      <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-rose-500"}`} />
      {active ? t.active : t.inactive}
    </span>
  );
};

// Simple helper icon for table header
const LayersIcon = ({ size, className }: { size: number; className?: string }) => (
  <Building2 size={size} className={className} />
);
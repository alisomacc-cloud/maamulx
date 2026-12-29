
import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Building2,
  Search,
  Filter,
  MoreVertical,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ExternalLink,
  Store,
  Loader2,
  Plus,
  Mail,
  Phone,
  CalendarDays,
  RefreshCw,
  X,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useApp } from "../../contexts/appContext";

interface Business {
  id: string;
  name: string;
  slug?: string | null;
  email?: string | null;
  phone?: string | null;
  business_type?: string | null;
  status?: string | null;
  subscription_plan?: string | null;
  subscription_expires_at?: string | null;
  created_at?: string | null;
}

export default function AllBusinesses() {
  const { darkMode, language } = useApp();

  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedBusiness, setSelectedBusiness] =
    useState<Business | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const isSo = language === "Soomaali";
  const isAm = language === "Amharic";

  const t = {
    title: isSo
      ? "Dhammaan Ganacsiyada"
      : isAm
      ? "ሁሉም ንግዶች"
      : "All Businesses",
    subtitle: isSo
      ? "Kormeero oo maamul dhammaan ganacsiyada ku diiwaangashan platform-ka."
      : isAm
      ? "በፕላትፎርሙ ላይ የተመዘገቡትን ሁሉንም ንግዶች ይቆጣጠሩ እና ያስተዳድሩ።"
      : "Manage and monitor all registered businesses on the platform.",
    search: isSo
      ? "Ku raadi magaca, email ama telefoon..."
      : isAm
      ? "በስም፣ ኢሜል ወይም ስልክ ይፈልጉ..."
      : "Search name, email or phone...",
    add: isSo
      ? "Ku Dar Ganacsi"
      : isAm
      ? "አዲስ ንግድ ጨምር"
      : "Add Business",
    noData: isSo
      ? "Wax ganacsi ah lama helin"
      : isAm
      ? "ምንም ንግዶች አልተገኙም"
      : "No businesses found",
    loading: isSo
      ? "Xogta ganacsiyada ayaa la soo rarayaa..."
      : isAm
      ? "የንግድ መረጃዎች በመጫን ላይ..."
      : "Loading businesses...",
    all: isSo ? "Dhammaan" : isAm ? "ሁሉም" : "All",
    active: isSo ? "Shaqaynaya" : isAm ? "ንቁ" : "Active",
    suspended: isSo ? "La hakiyey" : isAm ? "የታገደ" : "Suspended",
    expired: isSo ? "Dhacay" : isAm ? "ጊዜው ያለፈ" : "Expired",
    type: isSo ? "Nooca" : isAm ? "ዓይነት" : "Type",
    status: isSo ? "Xaaladda" : isAm ? "ሁኔታ" : "Status",
    plan: isSo ? "Qorshaha" : isAm ? "ዕቅድ" : "Plan",
    joined: isSo ? "Taariikhda" : isAm ? "የተመዘገበበት" : "Joined",
    actions: isSo ? "Tallaabooyin" : isAm ? "ድርጊቶች" : "Actions",
    details: isSo ? "Faahfaahinta" : isAm ? "ዝርዝር" : "Details",
    email: isSo ? "Email" : "Email",
    phone: isSo ? "Telefoon" : isAm ? "ስልክ" : "Phone",
    refresh: isSo ? "Cusboonaysii" : isAm ? "አድስ" : "Refresh",
    close: isSo ? "Xir" : isAm ? "ዝጋ" : "Close",
    total: isSo ? "Wadarta ganacsiyada" : isAm ? "ጠቅላላ ንግዶች" : "Total Businesses",
    activeCount: isSo ? "Shaqaynaya" : isAm ? "ንቁ" : "Active",
    suspendedCount: isSo ? "La hakiyey" : isAm ? "የታገደ" : "Suspended",
    expiredCount: isSo ? "Dhacay" : isAm ? "ጊዜው ያለፈ" : "Expired",
    retry: isSo ? "Mar kale isku day" : isAm ? "እንደገና ሞክር" : "Try Again",
  };

  const fetchBusinesses = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const { data, error } = await supabase
        .from("businesses")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setBusinesses((data || []) as Business[]);
    } catch (error: any) {
      console.error("Error fetching businesses:", error);
      setErrorMessage(
        error?.message || "Unable to load businesses."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBusinesses();
  }, [fetchBusinesses]);

  const filteredBusinesses = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return businesses.filter((business) => {
      const matchesSearch =
        !search ||
        business.name?.toLowerCase().includes(search) ||
        business.email?.toLowerCase().includes(search) ||
        business.phone?.toLowerCase().includes(search) ||
        business.slug?.toLowerCase().includes(search) ||
        business.business_type?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        business.status?.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [businesses, searchTerm, statusFilter]);

  const stats = useMemo(() => ({
    total: businesses.length,
    active: businesses.filter(
      (b) => b.status?.toLowerCase() === "active"
    ).length,
    suspended: businesses.filter(
      (b) => b.status?.toLowerCase() === "suspended"
    ).length,
    expired: businesses.filter(
      (b) => b.status?.toLowerCase() === "expired"
    ).length,
  }), [businesses]);

  const getStatusStyle = (status?: string | null) => {
    switch (status?.toLowerCase()) {
      case "active":
        return {
          icon: CheckCircle2,
          style:
            "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
        };
      case "suspended":
        return {
          icon: AlertCircle,
          style:
            "bg-amber-500/10 text-amber-500 border-amber-500/20",
        };
      case "expired":
        return {
          icon: XCircle,
          style: "bg-rose-500/10 text-rose-500 border-rose-500/20",
        };
      default:
        return {
          icon: AlertCircle,
          style: "bg-slate-500/10 text-slate-500 border-slate-500/20",
        };
    }
  };

  const formatDate = (date?: string | null) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString(
      isSo ? "en-GB" : isAm ? "en-GB" : "en-US",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const getBusinessType = (type?: string | null) => {
    if (!type) return "General";
    return type.replace(/_/g, " ");
  };

  const cardClass = darkMode
    ? "bg-slate-900/60 border-slate-800"
    : "bg-white/80 border-slate-200 shadow-sm";

  const secondaryText = darkMode
    ? "text-slate-400"
    : "text-slate-500";

  const openBusinessDetails = (business: Business) => {
    setSelectedBusiness(business);
  };

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-hidden font-sans transition-colors duration-300 ${
        darkMode
          ? "bg-[#0B1120] text-[#F8FAFC]"
          : "bg-[#F8FAFC] text-[#0F172A]"
      }`}
    >
      {/* Background Ambient Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && (
          <>
            <div
              className="absolute rounded-full blur-[90px] opacity-30"
              style={{
                bottom: "-400px",
                left: "-180px",
                width: "650px",
                height: "650px",
                background:
                  "radial-gradient(circle, #10B981 0%, transparent 70%)",
              }}
            />
            <div
              className="absolute top-[15%] right-[-180px] w-[400px] h-[400px] rounded-full blur-[100px] opacity-20"
              style={{
                background:
                  "radial-gradient(circle, #34D399 0%, transparent 70%)",
              }}
            />
          </>
        )}

        {!darkMode && (
          <>
            <div className="absolute top-[12%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#D1FAE5] opacity-60 blur-[30px]" />
            <div className="absolute top-[25%] -right-[100px] w-[260px] h-[260px] rounded-full bg-[#D1FAE5] opacity-60 blur-[30px]" />
          </>
        )}

        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(16,185,129,${
              darkMode ? "0.16" : "0.07"
            }), transparent)`,
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${
              darkMode
                ? "rgba(255,255,255,0.045)"
                : "rgba(15,23,42,0.035)"
            } 1px, transparent 1px)`,
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-[1800px] mx-auto p-3 sm:p-5 lg:p-7 xl:p-8 space-y-5 sm:space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-emerald-500" />
              </div>

              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                  {t.title}
                </h1>
                <p className={`text-xs sm:text-sm mt-1 ${secondaryText}`}>
                  {t.subtitle}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={fetchBusinesses}
              disabled={loading}
              title={t.refresh}
              className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border transition-all ${
                darkMode
                  ? "border-slate-700 hover:bg-slate-800 text-slate-300"
                  : "border-slate-200 hover:bg-slate-100 text-slate-600"
              }`}
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
            </button>

            <button
              onClick={() =>
                alert("Add Business feature will be available soon.")
              }
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-xl transition-all shadow-lg shadow-emerald-900/20"
            >
              <Plus className="w-4 h-4" />
              {t.add}
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              label: t.total,
              value: stats.total,
              icon: Building2,
              color: "text-emerald-500",
              bg: "bg-emerald-500/10",
            },
            {
              label: t.activeCount,
              value: stats.active,
              icon: CheckCircle2,
              color: "text-green-500",
              bg: "bg-green-500/10",
            },
            {
              label: t.suspendedCount,
              value: stats.suspended,
              icon: AlertCircle,
              color: "text-amber-500",
              bg: "bg-amber-500/10",
            },
            {
              label: t.expiredCount,
              value: stats.expired,
              icon: XCircle,
              color: "text-rose-500",
              bg: "bg-rose-500/10",
            },
          ].map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={index}
                className={`min-w-0 rounded-2xl border p-3 sm:p-4 ${cardClass}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className={`text-[11px] sm:text-xs font-medium ${secondaryText}`}>
                      {item.label}
                    </p>
                    <h3 className="text-xl sm:text-2xl font-bold mt-1 tabular-nums">
                      {item.value.toLocaleString()}
                    </h3>
                  </div>

                  <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 ${item.bg}`}>
                    <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${item.color}`} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Search and Filters */}
        <div
          className={`rounded-2xl border p-3 sm:p-4 backdrop-blur-xl ${cardClass}`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center gap-3 sm:gap-4">
            <div className="relative w-full lg:flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

              <input
                type="text"
                placeholder={t.search}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full border rounded-xl pl-10 pr-10 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 transition-all ${
                  darkMode
                    ? "bg-slate-950/70 border-slate-800 text-white placeholder-slate-500"
                    : "bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400"
                }`}
              />

              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-500"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 min-w-0 overflow-x-auto pb-1 lg:pb-0">
              <Filter className="w-4 h-4 text-slate-400 shrink-0" />

              {[
                { value: "All", label: t.all },
                { value: "Active", label: t.active },
                { value: "Suspended", label: t.suspended },
                { value: "Expired", label: t.expired },
              ].map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setStatusFilter(filter.value)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap border transition-all ${
                    statusFilter === filter.value
                      ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                      : darkMode
                      ? "border-transparent text-slate-400 hover:bg-slate-800"
                      : "border-transparent text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div className={`mt-3 text-xs ${secondaryText}`}>
            {filteredBusinesses.length.toLocaleString()}{" "}
            {isSo ? "ganacsi ayaa la helay" : isAm ? "ንግዶች ተገኝተዋል" : "businesses found"}
          </div>
        </div>

        {/* Error */}
        {errorMessage && !loading && (
          <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-rose-500 break-words">
              {errorMessage}
            </p>
            <button
              onClick={fetchBusinesses}
              className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-rose-500 text-white text-xs font-semibold shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {t.retry}
            </button>
          </div>
        )}

        {/* Businesses Container */}
        <div className={`rounded-2xl border overflow-hidden backdrop-blur-xl ${cardClass}`}>

          {/* Loading */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <Loader2 className="w-7 h-7 animate-spin text-emerald-500" />
              </div>
              <p className={`text-sm ${secondaryText}`}>{t.loading}</p>
            </div>
          ) : filteredBusinesses.length === 0 ? (
            /* Empty State */
            <div className="flex flex-col items-center justify-center py-16 sm:py-20 px-4 text-center gap-3">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                <Store className="w-8 h-8 text-emerald-500 stroke-1" />
              </div>
              <h3 className="font-semibold text-base">{t.noData}</h3>
              <p className={`text-xs ${secondaryText}`}>
                {isSo
                  ? "Isku day inaad beddesho erayga raadinta ama filter-ka."
                  : "Try changing your search or filter."}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop / Tablet Table */}
              <div className="hidden md:block w-full overflow-x-auto">
                <table className="w-full min-w-[850px] text-left border-collapse">
                  <thead>
                    <tr
                      className={`border-b text-[11px] font-bold uppercase tracking-wider ${
                        darkMode
                          ? "border-slate-800 bg-slate-950/50 text-slate-400"
                          : "border-slate-200 bg-slate-50 text-slate-500"
                      }`}
                    >
                      <th className="py-4 px-5 lg:px-6">{isSo ? "Ganacsi" : "Business"}</th>
                      <th className="py-4 px-4">{t.type}</th>
                      <th className="py-4 px-4">{isSo ? "Xiriir" : "Contact"}</th>
                      <th className="py-4 px-4">{t.status}</th>
                      <th className="py-4 px-4">{t.plan}</th>
                      <th className="py-4 px-4">{t.joined}</th>
                      <th className="py-4 px-5 text-right">{t.actions}</th>
                    </tr>
                  </thead>

                  <tbody className={`divide-y text-sm ${darkMode ? "divide-slate-800/70" : "divide-slate-200"}`}>
                    {filteredBusinesses.map((business) => {
                      const status = getStatusStyle(business.status);
                      const StatusIcon = status.icon;

                      return (
                        <tr
                          key={business.id}
                          className={`transition-colors ${
                            darkMode
                              ? "hover:bg-slate-800/40"
                              : "hover:bg-slate-50"
                          }`}
                        >
                          <td className="py-4 px-5 lg:px-6">
                            <div className="flex items-center gap-3 min-w-[170px]">
                              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                                <Store className="w-4 h-4 text-emerald-500" />
                              </div>
                              <div className="min-w-0">
                                <p className={`font-semibold truncate max-w-[180px] ${darkMode ? "text-white" : "text-slate-900"}`}>
                                  {business.name || "Unnamed Business"}
                                </p>
                                <p className="text-[11px] text-slate-400 font-mono truncate max-w-[180px]">
                                  @{business.slug || "business"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="py-4 px-4">
                            <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-medium capitalize border ${
                              darkMode
                                ? "bg-slate-800 text-slate-300 border-slate-700"
                                : "bg-slate-100 text-slate-700 border-slate-200"
                            }`}>
                              {getBusinessType(business.business_type)}
                            </span>
                          </td>

                          <td className="py-4 px-4">
                            <p className={`text-xs max-w-[180px] truncate ${darkMode ? "text-slate-300" : "text-slate-700"}`}>
                              {business.email || "N/A"}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-1">
                              {business.phone || ""}
                            </p>
                          </td>

                          <td className="py-4 px-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize border ${status.style}`}>
                              <StatusIcon className="w-3 h-3" />
                              {business.status || "Unknown"}
                            </span>
                          </td>

                          <td className="py-4 px-4">
                            <span className="inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 capitalize">
                              {business.subscription_plan || "Standard"}
                            </span>
                          </td>

                          <td className="py-4 px-4 text-xs text-slate-400 whitespace-nowrap">
                            {formatDate(business.created_at)}
                          </td>

                          <td className="py-4 px-5 text-right">
                            <button
                              onClick={() => openBusinessDetails(business)}
                              className={`p-2 rounded-lg transition-colors ${
                                darkMode
                                  ? "hover:bg-slate-800 text-slate-400 hover:text-emerald-400"
                                  : "hover:bg-slate-100 text-slate-600 hover:text-emerald-600"
                              }`}
                              title={t.details}
                            >
                              <ExternalLink className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Business Cards */}
              <div className="md:hidden divide-y divide-slate-500/10">
                {filteredBusinesses.map((business) => {
                  const status = getStatusStyle(business.status);
                  const StatusIcon = status.icon;

                  return (
                    <div key={business.id} className="p-3 sm:p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                          <Store className="w-5 h-5 text-emerald-500" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className={`font-bold text-sm break-words ${darkMode ? "text-white" : "text-slate-900"}`}>
                                {business.name || "Unnamed Business"}
                              </h3>
                              <p className="text-[11px] text-slate-400 font-mono mt-1 truncate">
                                @{business.slug || "business"}
                              </p>
                            </div>

                            <button
                              onClick={() => openBusinessDetails(business)}
                              className={`p-2 rounded-lg shrink-0 ${
                                darkMode
                                  ? "bg-slate-800 text-slate-300"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                              aria-label={t.details}
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 mt-3">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold capitalize border ${status.style}`}>
                              <StatusIcon className="w-3 h-3" />
                              {business.status || "Unknown"}
                            </span>

                            <span className="inline-flex px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 capitalize">
                              {business.subscription_plan || "Standard"}
                            </span>

                            <span className={`inline-flex px-2.5 py-1 rounded-lg text-[10px] font-medium capitalize ${
                              darkMode
                                ? "bg-slate-800 text-slate-300"
                                : "bg-slate-100 text-slate-600"
                            }`}>
                              {getBusinessType(business.business_type)}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 gap-2 mt-4">
                            {business.email && (
                              <div className="flex items-center gap-2 min-w-0">
                                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className={`text-xs truncate ${secondaryText}`}>
                                  {business.email}
                                </span>
                              </div>
                            )}

                            {business.phone && (
                              <div className="flex items-center gap-2">
                                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className={`text-xs ${secondaryText}`}>
                                  {business.phone}
                                </span>
                              </div>
                            )}

                            <div className="flex items-center gap-2">
                              <CalendarDays className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className={`text-xs ${secondaryText}`}>
                                {formatDate(business.created_at)}
                              </span>
                            </div>
                          </div>

                          <button
                            onClick={() => openBusinessDetails(business)}
                            className="w-full mt-4 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-500 text-xs font-semibold hover:bg-emerald-500/10 transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            {t.details}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Business Details Modal */}
      {selectedBusiness && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-sm"
          onClick={() => setSelectedBusiness(null)}
        >
          <div
            className={`w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border shadow-2xl ${
              darkMode
                ? "bg-[#111827] border-slate-700"
                : "bg-white border-slate-200"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`sticky top-0 z-10 flex items-center justify-between p-4 sm:p-5 border-b ${
              darkMode
                ? "bg-[#111827] border-slate-700"
                : "bg-white border-slate-200"
            }`}>
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-emerald-500" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-bold text-base truncate">
                    {t.details}
                  </h2>
                  <p className={`text-xs truncate ${secondaryText}`}>
                    {selectedBusiness.name}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedBusiness(null)}
                className={`p-2 rounded-lg shrink-0 ${
                  darkMode
                    ? "hover:bg-slate-800 text-slate-400"
                    : "hover:bg-slate-100 text-slate-500"
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              {[
                { label: "Business Name", value: selectedBusiness.name },
                { label: "Business Type", value: getBusinessType(selectedBusiness.business_type) },
                { label: "Email", value: selectedBusiness.email || "N/A" },
                { label: "Phone", value: selectedBusiness.phone || "N/A" },
                { label: "Slug", value: selectedBusiness.slug || "N/A" },
                { label: "Status", value: selectedBusiness.status || "Unknown" },
                { label: "Subscription Plan", value: selectedBusiness.subscription_plan || "Standard" },
                { label: "Joined Date", value: formatDate(selectedBusiness.created_at) },
                { label: "Subscription Expiry", value: formatDate(selectedBusiness.subscription_expires_at) },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 pb-3 border-b ${
                    darkMode ? "border-slate-800" : "border-slate-100"
                  }`}
                >
                  <span className={`text-xs ${secondaryText}`}>
                    {item.label}
                  </span>
                  <span className="text-sm font-semibold break-all sm:text-right">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>

            <div className={`p-4 border-t ${
              darkMode ? "border-slate-700" : "border-slate-200"
            }`}>
              <button
                onClick={() => setSelectedBusiness(null)}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

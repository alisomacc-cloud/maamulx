
import React, { useCallback, useEffect, useState } from "react";
import {
  UserRound,
  Sparkles,
  RefreshCw,
  Pencil,
  X,
  Save,
  Phone,
  Mail,
  User,
  ShieldCheck,
  CalendarDays,
  Copy,
  Check,
  Tag,
  LockKeyhole,
  AlertCircle,
  CheckCircle2,
  Loader2,
  AtSign,
  Clock3,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import { useApp } from "../../contexts/appContext";
import { CustomLoader } from "../../components/CustomLoader";

interface AgentProfileData {
  id: number;
  full_name: string;
  referral_code: string;
  phone: string | null;
  email: string | null;
  username: string | null;
  is_active: boolean;
  created_at: string;
  must_change_password: boolean;
}

const CACHE_TTL = 3 * 60 * 1000;

export default function AgentProfile() {
  const { darkMode } = useApp();

  const [profile, setProfile] = useState<AgentProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const isDark = darkMode;

  const surface = isDark
    ? "border-white/10 bg-[#111827]/80"
    : "border-slate-200 bg-white";

  const muted = isDark ? "text-slate-400" : "text-slate-500";

  const heading = isDark ? "text-white" : "text-slate-900";

  const inputClass = `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 ${
    isDark
      ? "border-white/10 bg-[#0B1120] text-white placeholder:text-slate-500"
      : "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400"
  }`;

  const showNotice = (
    type: "success" | "error",
    message: string
  ) => {
    setNotice({ type, message });
    window.setTimeout(() => setNotice(null), 4000);
  };

  const fetchProfile = useCallback(async (force = false) => {
    try {
      if (force) setRefreshing(true);
      else setLoading(true);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("Your session has expired. Please login again.");

      const cacheKey = `maamulx_agent_profile_${user.id}`;

      if (!force) {
        const cached = localStorage.getItem(cacheKey);

        if (cached) {
          try {
            const parsed = JSON.parse(cached);

            if (
              parsed?.timestamp &&
              Date.now() - parsed.timestamp < CACHE_TTL &&
              parsed.profile
            ) {
              setProfile(parsed.profile);
              setFullName(parsed.profile.full_name || "");
              setPhone(parsed.profile.phone || "");
              setLoading(false);
              return;
            }
          } catch {
            localStorage.removeItem(cacheKey);
          }
        }
      }

      const { data, error } = await supabase
        .from("platform_agents")
        .select(
          `
            id,
            full_name,
            referral_code,
            phone,
            email,
            username,
            is_active,
            created_at,
            must_change_password
          `
        )
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        throw new Error("Agent profile was not found.");
      }

      setProfile(data as AgentProfileData);
      setFullName(data.full_name || "");
      setPhone(data.phone || "");

      localStorage.setItem(
        cacheKey,
        JSON.stringify({
          timestamp: Date.now(),
          profile: data,
        })
      );
    } catch (error: any) {
      console.error("Agent profile error:", error);
      showNotice(
        "error",
        error.message || "Unable to load your profile."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const openEditModal = () => {
    if (!profile) return;

    setFullName(profile.full_name || "");
    setPhone(profile.phone || "");
    setEditOpen(true);
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!profile) return;

    if (!fullName.trim()) {
      showNotice("error", "Full name is required.");
      return;
    }

    try {
      setSaving(true);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("Your session has expired.");

      const { data, error } = await supabase
        .from("platform_agents")
        .update({
          full_name: fullName.trim(),
          phone: phone.trim() || null,
        })
        .eq("id", profile.id)
        .eq("user_id", user.id)
        .select(
          `
            id,
            full_name,
            referral_code,
            phone,
            email,
            username,
            is_active,
            created_at,
            must_change_password
          `
        )
        .single();

      if (error) throw error;

      setProfile(data as AgentProfileData);

      const cacheKey = `maamulx_agent_profile_${user.id}`;

      localStorage.setItem(
        cacheKey,
        JSON.stringify({
          timestamp: Date.now(),
          profile: data,
        })
      );

      setEditOpen(false);
      showNotice("success", "Your profile has been updated successfully.");
    } catch (error: any) {
      console.error("Profile update error:", error);
      showNotice(
        "error",
        error.message || "Failed to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const copyReferralCode = async () => {
    if (!profile?.referral_code) return;

    try {
      await navigator.clipboard.writeText(profile.referral_code);
      setCopied(true);

      window.setTimeout(() => setCopied(false), 2000);
      showNotice("success", "Referral code copied successfully.");
    } catch {
      showNotice("error", "Unable to copy referral code.");
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <CustomLoader />
      </div>
    );
  }

  if (!profile) {
    return (
      <div
        className={`flex min-h-[60vh] flex-col items-center justify-center rounded-3xl border p-8 text-center ${surface}`}
      >
        <AlertCircle size={42} className="mb-4 text-red-500" />
        <h2 className={`text-xl font-black ${heading}`}>
          Profile unavailable
        </h2>
        <p className={`mt-2 text-sm ${muted}`}>
          We couldn't load your agent profile.
        </p>

        <button
          onClick={() => fetchProfile(true)}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div
      className={`relative min-h-screen overflow-hidden p-2 sm:p-3 md:p-5 ${
        isDark ? "bg-[#0B1120]" : "bg-[#F8FAFC]"
      }`}
    >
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
      <div className="relative mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-lg shadow-emerald-500/25">
              <UserRound size={25} />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1
                  className={`text-xl font-black tracking-tight sm:text-2xl md:text-3xl ${heading}`}
                >
                  My Profile
                </h1>

                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <Sparkles size={11} />
                  Agent Portal
                </span>
              </div>

              <p className={`mt-1 text-xs sm:text-sm ${muted}`}>
                Manage your personal information and account details.
              </p>
            </div>
          </div>

          <button
            onClick={() => fetchProfile(true)}
            disabled={refreshing}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition-all hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh Data"}
          </button>
        </div>

        {/* Notifications */}
        {notice && (
          <div
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${
              notice.type === "success"
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "border-red-500/20 bg-red-500/10 text-red-500"
            }`}
          >
            {notice.type === "success" ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            {notice.message}
          </div>
        )}

        {/* Profile overview */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Main profile card */}
          <div
            className={`relative overflow-hidden rounded-3xl border p-5 shadow-xl sm:p-7 lg:col-span-2 ${surface}`}
          >
            <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl" />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-3xl font-black text-white shadow-xl shadow-emerald-500/20">
                  {profile.full_name?.charAt(0)?.toUpperCase() || "A"}
                </div>

                <div className="min-w-0">
                  <h2
                    className={`break-words text-xl font-black sm:text-2xl ${heading}`}
                  >
                    {profile.full_name}
                  </h2>

                  <p className={`mt-1 text-sm ${muted}`}>
                    @{profile.username || "agent"}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                        profile.is_active
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : "bg-red-500/10 text-red-500"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          profile.is_active
                            ? "bg-emerald-500"
                            : "bg-red-500"
                        }`}
                      />
                      {profile.is_active ? "Active Agent" : "Inactive"}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        isDark
                          ? "bg-white/5 text-slate-300"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      Agent Account
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={openEditModal}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            </div>

            <div className="relative mt-7 grid grid-cols-2 gap-3">
              <div
                className={`rounded-2xl border p-4 ${
                  isDark
                    ? "border-white/5 bg-white/[0.03]"
                    : "border-slate-100 bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-2 text-emerald-500">
                  <CalendarDays size={17} />
                  <span className="text-xs font-bold">Member Since</span>
                </div>
                <p className={`mt-3 text-sm font-black ${heading}`}>
                  {formatDate(profile.created_at)}
                </p>
              </div>

              <div
                className={`rounded-2xl border p-4 ${
                  isDark
                    ? "border-white/5 bg-white/[0.03]"
                    : "border-slate-100 bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-2 text-emerald-500">
                  <ShieldCheck size={17} />
                  <span className="text-xs font-bold">Account Status</span>
                </div>
                <p
                  className={`mt-3 text-sm font-black ${
                    profile.is_active
                      ? "text-emerald-500"
                      : "text-red-500"
                  }`}
                >
                  {profile.is_active ? "Verified Active" : "Inactive"}
                </p>
              </div>
            </div>
          </div>

          {/* Referral code card */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white shadow-xl shadow-emerald-900/20">
            <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full border-[25px] border-white/5" />
            <div className="absolute -bottom-16 -left-12 h-44 w-44 rounded-full bg-white/5 blur-2xl" />

            <div className="relative">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                <Tag size={24} />
              </div>

              <p className="mt-5 text-sm font-semibold text-emerald-100">
                Your Referral Code
              </p>

              <h3 className="mt-2 break-all text-2xl font-black tracking-wider sm:text-3xl">
                {profile.referral_code || "Not assigned"}
              </h3>

              <p className="mt-3 text-xs leading-relaxed text-emerald-100/80">
                Share your referral code with businesses you introduce to
                MaamulX.
              </p>

              <button
                onClick={copyReferralCode}
                disabled={!profile.referral_code}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-black text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
              >
                {copied ? <Check size={17} /> : <Copy size={17} />}
                {copied ? "Copied!" : "Copy Referral Code"}
              </button>
            </div>
          </div>
        </div>

        {/* Personal information */}
        <div
          className={`overflow-hidden rounded-3xl border shadow-xl ${surface}`}
        >
          <div
            className={`flex flex-col gap-3 border-b p-5 sm:flex-row sm:items-center sm:justify-between ${
              isDark ? "border-white/10" : "border-slate-100"
            }`}
          >
            <div>
              <h3 className={`text-lg font-black ${heading}`}>
                Personal Information
              </h3>
              <p className={`mt-1 text-xs ${muted}`}>
                Your registered agent account information.
              </p>
            </div>

            <button
              onClick={openEditModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-sm font-bold text-emerald-600 transition hover:bg-emerald-500/15 dark:text-emerald-400"
            >
              <Pencil size={15} />
              Edit Details
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 p-4 sm:gap-4 sm:p-6">
            <InfoCard
              dark={isDark}
              icon={<User size={19} />}
              label="Full Name"
              value={profile.full_name}
            />

            <InfoCard
              dark={isDark}
              icon={<AtSign size={19} />}
              label="Username"
              value={profile.username || "Not provided"}
            />

            <InfoCard
              dark={isDark}
              icon={<Mail size={19} />}
              label="Email Address"
              value={profile.email || "Not provided"}
            />

            <InfoCard
              dark={isDark}
              icon={<Phone size={19} />}
              label="Phone Number"
              value={profile.phone || "Not provided"}
            />
          </div>
        </div>

        {/* Security */}
        <div
          className={`rounded-3xl border p-5 shadow-xl sm:p-6 ${surface}`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
              <LockKeyhole size={21} />
            </div>

            <div>
              <h3 className={`font-black ${heading}`}>Account Security</h3>
              <p className={`mt-1 text-xs ${muted}`}>
                Information about your account security.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <div
              className={`flex items-center justify-between gap-3 rounded-xl border p-4 ${
                isDark
                  ? "border-white/5 bg-white/[0.03]"
                  : "border-slate-100 bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <ShieldCheck size={18} className="text-emerald-500" />
                <div>
                  <p className={`text-sm font-bold ${heading}`}>
                    Account Verification
                  </p>
                  <p className={`mt-1 text-xs ${muted}`}>
                    Agent account access status
                  </p>
                </div>
              </div>

              <span
                className={`text-xs font-black ${
                  profile.is_active ? "text-emerald-500" : "text-red-500"
                }`}
              >
                {profile.is_active ? "Active" : "Inactive"}
              </span>
            </div>

            <div
              className={`flex items-center justify-between gap-3 rounded-xl border p-4 ${
                isDark
                  ? "border-white/5 bg-white/[0.03]"
                  : "border-slate-100 bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <Clock3 size={18} className="text-emerald-500" />
                <div>
                  <p className={`text-sm font-bold ${heading}`}>
                    Password Setup
                  </p>
                  <p className={`mt-1 text-xs ${muted}`}>
                    {profile.must_change_password
                      ? "A password change is required."
                      : "No mandatory password change is pending."}
                  </p>
                </div>
              </div>

              <span
                className={`text-xs font-black ${
                  profile.must_change_password
                    ? "text-amber-500"
                    : "text-emerald-500"
                }`}
              >
                {profile.must_change_password ? "Required" : "Up to date"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {editOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-black/70 px-3 pb-5 pt-10 backdrop-blur-sm sm:items-center sm:pt-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) {
              setEditOpen(false);
            }
          }}
        >
          <div
            className={`my-auto w-full max-w-lg overflow-hidden rounded-3xl border shadow-2xl ${
              isDark
                ? "border-white/10 bg-[#111827]"
                : "border-slate-200 bg-white"
            }`}
          >
            {/* Modal Header */}
            <div
              className={`flex items-center justify-between border-b p-5 ${
                isDark ? "border-white/10" : "border-slate-100"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                  <Pencil size={20} />
                </div>

                <div>
                  <h3 className={`font-black ${heading}`}>
                    Edit Profile
                  </h3>
                  <p className={`mt-1 text-xs ${muted}`}>
                    Update your personal information.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setEditOpen(false)}
                disabled={saving}
                className={`rounded-xl p-2 transition ${
                  isDark
                    ? "text-slate-400 hover:bg-white/10"
                    : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveProfile}>
              <div className="space-y-5 p-5">
                <div>
                  <label
                    className={`mb-2 block text-sm font-bold ${heading}`}
                  >
                    Full Name <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <User
                      size={17}
                      className={`absolute left-4 top-1/2 -translate-y-1/2 ${muted}`}
                    />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label
                    className={`mb-2 block text-sm font-bold ${heading}`}
                  >
                    Phone Number
                  </label>

                  <div className="relative">
                    <Phone
                      size={17}
                      className={`absolute left-4 top-1/2 -translate-y-1/2 ${muted}`}
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Enter your phone number"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label
                    className={`mb-2 block text-sm font-bold ${heading}`}
                  >
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={profile.email || ""}
                    readOnly
                    className={`${inputClass} cursor-not-allowed opacity-60`}
                  />
                  <p className={`mt-1.5 text-[11px] ${muted}`}>
                    Email cannot be changed from this profile form.
                  </p>
                </div>

                <div>
                  <label
                    className={`mb-2 block text-sm font-bold ${heading}`}
                  >
                    Username
                  </label>
                  <input
                    type="text"
                    value={profile.username || ""}
                    readOnly
                    className={`${inputClass} cursor-not-allowed opacity-60`}
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div
                className={`flex flex-col-reverse gap-3 border-t p-5 sm:flex-row sm:justify-end ${
                  isDark ? "border-white/10" : "border-slate-100"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  disabled={saving}
                  className={`rounded-xl px-5 py-3 text-sm font-bold transition ${
                    isDark
                      ? "bg-white/5 text-slate-300 hover:bg-white/10"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || !fullName.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Save Changes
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

interface InfoCardProps {
  dark: boolean;
  icon: React.ReactNode;
  label: string;
  value: string;
}

function InfoCard({ dark, icon, label, value }: InfoCardProps) {
  return (
    <div
      className={`min-w-0 rounded-2xl border p-3 sm:p-4 ${
        dark
          ? "border-white/5 bg-white/[0.03]"
          : "border-slate-100 bg-slate-50"
      }`}
    >
      <div className="flex items-center gap-2 text-emerald-500">
        {icon}
        <span className="truncate text-[11px] font-bold sm:text-xs">
          {label}
        </span>
      </div>

      <p
        className={`mt-3 break-words text-sm font-bold ${
          dark ? "text-white" : "text-slate-900"
        }`}
      >
        {value || "Not provided"}
      </p>
    </div>
  );
}

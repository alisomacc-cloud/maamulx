import React, { useCallback, useEffect, useState } from "react";
import {
  Sparkles, RefreshCw, Plus, Layers, X, Loader2, Edit2,
  CheckCircle2, AlertCircle, Power, FileText
} from "lucide-react";
import { useApp } from "../../contexts/appContext";
import { supabase } from "../../lib/supabase";

type Plan = {
  id: string;
  plan_name: string;
  amount: number;
  description: string | null;
  is_active: boolean;
  billing_period: string;
  duration_days: number;
  currency: string;
  plan_code: string | null;
  is_school_plan: boolean;
  max_users: number | null;
  max_branches: number | null;
  max_students: number | null;
  max_staff: number | null;
  features: Record<string, any> | null;
  sort_order: number | null;
};

const emptyPlan = {
  plan_name: "",
  amount: "",
  description: "",
  billing_period: "monthly",
  duration_days: "30",
  currency: "ETB",
  plan_code: "",
  max_users: "",
  max_branches: "",
  max_students: "",
  max_staff: "",
};

export const Plans: React.FC = () => {
  const { darkMode, language } = useApp();
  const lang = language === "en" || language === "am" ? language : "so";

  const copy = {
    en: {
      title: "Plans & Pricing",
      subtitle: "Manage school subscription plans and lifetime contract settings.",
      addPlan: "Add Plan",
      refresh: "Refresh",
      edit: "Edit",
      save: "Save",
      cancel: "Cancel",
      enable: "Enable",
      disable: "Disable",
      active: "Active",
      inactive: "Inactive",
      name: "Plan Name",
      amount: "Amount",
      currency: "Currency",
      planCode: "Plan Code",
      billing: "Billing Period",
      duration: "Duration (days)",
      maxUsers: "Max Users",
      maxBranches: "Max Branches",
      maxStudents: "Max Students",
      maxStaff: "Max Staff",
      description: "Description",
      monthly: "Monthly",
      yearly: "Yearly",
      lifetime: "Lifetime",
      noPlans: "No plans found.",
      saved: "Saved successfully.",
      failed: "Something went wrong. Please try again.",
    },
    so: {
      title: "Qorshayaasha & Qiimaha",
      subtitle: "Maamul qorshayaasha rukunnada dugsiyada iyo heshiiska lifetime-ka.",
      addPlan: "Ku dar Qorshe",
      refresh: "Cusbooneysii",
      edit: "Wax ka beddel",
      save: "Keydi",
      cancel: "Jooji",
      enable: "Daar",
      disable: "Dami",
      active: "Firfircoon",
      inactive: "Damsan",
      name: "Magaca Qorshaha",
      amount: "Lacag",
      currency: "Lacagta",
      planCode: "Koodhka Qorshaha",
      billing: "Muddada",
      duration: "Maalmaha muddada",
      maxUsers: "Ugu badnaan Users",
      maxBranches: "Ugu badnaan Laamo",
      maxStudents: "Ugu badnaan Arday",
      maxStaff: "Ugu badnaan Shaqaale",
      description: "Sharaxaad",
      monthly: "Bil kasta",
      yearly: "Sanad kasta",
      lifetime: "Nolol-dhan",
      noPlans: "Qorshayaal lama helin.",
      saved: "Si guul leh ayaa loo keydiyey.",
      failed: "Waxbaa khaldamay. Fadlan mar kale isku day.",
    },
    am: {
      title: "እቅዶች እና ዋጋ",
      subtitle: "የትምህርት ቤት የደንበኝነት እቅዶችን እና የህይወት ዘመን ውል ቅንብሮችን ያስተዳድሩ።",
      addPlan: "እቅድ ጨምር",
      refresh: "አድስ",
      edit: "አስተካክል",
      save: "አስቀምጥ",
      cancel: "ሰርዝ",
      enable: "አንቃ",
      disable: "አሰናክል",
      active: "ንቁ",
      inactive: "ንቁ ያልሆነ",
      name: "የእቅድ ስም",
      amount: "መጠን",
      currency: "ምንዛሬ",
      planCode: "የእቅድ ኮድ",
      billing: "የክፍያ ጊዜ",
      duration: "ቀናት",
      maxUsers: "ከፍተኛ ተጠቃሚዎች",
      maxBranches: "ከፍተኛ ቅርንጫፎች",
      maxStudents: "ከፍተኛ ተማሪዎች",
      maxStaff: "ከፍተኛ ሰራተኞች",
      description: "መግለጫ",
      monthly: "ወርሃዊ",
      yearly: "ዓመታዊ",
      lifetime: "የዕድሜ ልክ",
      noPlans: "እቅድ አልተገኘም።",
      saved: "በተሳካ ሁኔታ ተቀምጧል።",
      failed: "ስህተት ተፈጥሯል።",
    },
  }[lang];

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [planModal, setPlanModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<string | null>(null);
  const [planForm, setPlanForm] = useState(emptyPlan);
  const [lifetimeSettings, setLifetimeSettings] = useState<any>({
    transfer_fee_amount: "",
    transfer_fee_currency: "ETB",
    contract_version: "1.0",
    contract_text: "",
  });

  const notify = (message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const darkPanel = darkMode
    ? "bg-slate-900/50 border-slate-800 text-white"
    : "bg-white/80 border-slate-200 text-slate-900";
  const inputClass = `w-full rounded-xl border px-3 py-2.5 text-sm outline-none ${
    darkMode
      ? "bg-slate-950 border-slate-700 text-white focus:border-emerald-500"
      : "bg-white border-slate-200 text-slate-900 focus:border-emerald-500"
  }`;
  const muted = darkMode ? "text-slate-400" : "text-slate-500";
  const buttonPrimary =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50";
  const buttonSecondary = `inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${
    darkMode ? "border-slate-700 hover:bg-slate-800" : "border-slate-200 hover:bg-slate-50"
  }`;

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    try {
      const [p, settingsResult] = await Promise.all([
        supabase
          .from("system_subscription_plans")
          .select("*")
          .eq("is_school_plan", true)
          .order("sort_order")
          .order("amount"),
        supabase
          .from("platform_lifetime_settings")
          .select("*")
          .eq("id", 1)
          .maybeSingle(),
      ]);
      if (p.error) throw p.error;
      if (settingsResult.error) throw settingsResult.error;
      setPlans((p.data || []) as Plan[]);
      if (settingsResult.data) {
        setLifetimeSettings({
          ...settingsResult.data,
          transfer_fee_amount:
            settingsResult.data.transfer_fee_amount == null
              ? ""
              : String(settingsResult.data.transfer_fee_amount),
        });
      }
    } catch (error: any) {
      notify(error?.message || copy.failed, "error");
    } finally {
      setLoading(false);
    }
  }, [copy.failed]);

  useEffect(() => {
    void fetchPlans();
  }, [fetchPlans]);

  const savePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const amount = Number(planForm.amount);
      if (!planForm.plan_name.trim() || !Number.isFinite(amount) || amount < 0) {
        throw new Error("Enter a valid plan name and amount.");
      }
      const billing = planForm.billing_period;
      const payload = {
        plan_name: planForm.plan_name.trim(),
        amount,
        description: planForm.description.trim() || null,
        billing_period: billing,
        duration_days:
          billing === "lifetime" ? 0 : Math.max(1, Number(planForm.duration_days) || 30),
        currency: planForm.currency.trim() || "ETB",
        plan_code: planForm.plan_code.trim().toLowerCase() || null,
        max_users: planForm.max_users === "" ? null : Number(planForm.max_users),
        max_branches: planForm.max_branches === "" ? null : Number(planForm.max_branches),
        max_students: planForm.max_students === "" ? null : Number(planForm.max_students),
        max_staff: planForm.max_staff === "" ? null : Number(planForm.max_staff),
        is_school_plan: true,
      };
      const result = editingPlan
        ? await supabase
            .from("system_subscription_plans")
            .update(payload)
            .eq("id", editingPlan)
        : await supabase
            .from("system_subscription_plans")
            .insert({ ...payload, is_active: true, sort_order: plans.length });
      if (result.error) throw result.error;
      setPlanModal(false);
      setEditingPlan(null);
      setPlanForm(emptyPlan);
      notify(copy.saved, "success");
      await fetchPlans();
    } catch (error: any) {
      notify(error?.message || copy.failed, "error");
    } finally {
      setBusy(false);
    }
  };

  const togglePlan = async (plan: Plan) => {
    const { error } = await supabase
      .from("system_subscription_plans")
      .update({ is_active: !plan.is_active })
      .eq("id", plan.id);
    if (error) notify(error.message, "error");
    else {
      await fetchPlans();
      notify(copy.saved, "success");
    }
  };

  const saveLifetimeSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const fee =
      lifetimeSettings.transfer_fee_amount === ""
        ? null
        : Number(lifetimeSettings.transfer_fee_amount);
    if (fee !== null && (!Number.isFinite(fee) || fee < 0)) {
      notify("Transfer fee must be zero or a positive amount.", "error");
      return;
    }
    if (!String(lifetimeSettings.transfer_fee_currency || "").trim()) {
      notify("Please enter the transfer fee currency.", "error");
      return;
    }
    if (
      !String(lifetimeSettings.contract_version || "").trim() ||
      !String(lifetimeSettings.contract_text || "").trim()
    ) {
      notify("Contract version and contract terms are required.", "error");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase
        .from("platform_lifetime_settings")
        .update({
          transfer_fee_amount: fee,
          transfer_fee_currency: String(lifetimeSettings.transfer_fee_currency)
            .trim()
            .toUpperCase(),
          contract_version: String(lifetimeSettings.contract_version).trim(),
          contract_text: String(lifetimeSettings.contract_text).trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", 1);
      if (error) throw error;
      notify(copy.saved, "success");
      await fetchPlans();
    } catch (error: any) {
      notify(error?.message || copy.failed, "error");
    } finally {
      setBusy(false);
    }
  };

  const openEditPlan = (plan: Plan) => {
    setEditingPlan(plan.id);
    setPlanForm({
      plan_name: plan.plan_name,
      amount: String(plan.amount),
      description: plan.description || "",
      billing_period: plan.billing_period || "monthly",
      duration_days: String(plan.duration_days ?? 30),
      currency: plan.currency || "ETB",
      plan_code: plan.plan_code || "",
      max_users: plan.max_users == null ? "" : String(plan.max_users),
      max_branches: plan.max_branches == null ? "" : String(plan.max_branches),
      max_students: plan.max_students == null ? "" : String(plan.max_students),
      max_staff: plan.max_staff == null ? "" : String(plan.max_staff),
    });
    setPlanModal(true);
  };

  return (
    <div
      className={`relative min-h-screen overflow-hidden p-4 font-sans transition-colors duration-300 sm:p-6 md:p-8 ${
        darkMode ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"
      }`}
    >
      {toast && (
        <div className="fixed right-3 top-3 z-[300] w-[calc(100%-1.5rem)] max-w-sm sm:right-5 sm:top-5">
          <div
            className={`flex items-start gap-3 rounded-2xl border p-4 shadow-2xl backdrop-blur-xl ${
              toast.type === "success"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : toast.type === "error"
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                  : "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300"
            }`}
            role="status"
            aria-live="polite"
          >
            {toast.type === "success" ? (
              <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            ) : (
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
            )}
            <p className="min-w-0 flex-1 break-words text-sm font-semibold">{toast.message}</p>
            <button type="button" onClick={() => setToast(null)} className="shrink-0 rounded-lg p-1 hover:bg-black/5">
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* MaamulX emerald ambient background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {darkMode && (
          <>
            <div
              className="absolute animate-pulse rounded-full blur-[24px]"
              style={{
                bottom: "-720px",
                left: "-150px",
                width: "750px",
                height: "750px",
                background:
                  "radial-gradient(circle at 50% 50%, rgba(209,250,229,1) 0%, rgba(16,185,129,.95) 25%, rgba(5,150,105,.5) 50%, rgba(11,17,32,0) 75%)",
                boxShadow: "inset -15px 15px 50px rgba(255,255,255,.8), 0 0 80px rgba(16,185,129,.6)",
              }}
            />
            <div
              className="absolute right-[-100px] top-[20%] h-[400px] w-[400px] rounded-full opacity-40 blur-[40px]"
              style={{
                background: "radial-gradient(circle, rgba(16,185,129,.8) 0%, rgba(139,92,246,.2) 60%, transparent 100%)",
                boxShadow: "0 0 100px rgba(16,185,129,.4)",
              }}
            />
          </>
        )}
        {!darkMode && (
          <>
            <div className="absolute -left-[100px] top-[15%] h-[260px] w-[260px] rounded-full bg-[#D1FAE5] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(16,185,129,0.2)]" />
            <div className="absolute -right-[80px] top-[18%] h-[220px] w-[220px] rounded-full bg-[#D1FAE5] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(16,185,129,0.2)]" />
          </>
        )}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(16,185,129,${darkMode ? ".22" : ".08"}), transparent)`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${darkMode ? "rgba(255,255,255,.07)" : "rgba(15,23,42,.035)"} 1.4px, transparent 1.4px)`,
            backgroundSize: "28px 28px",
          }}
        />
        <svg className="h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
          <defs>
            <linearGradient id="plansWaveGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" stopOpacity=".2" />
              <stop offset="35%" stopColor="#34D399" stopOpacity="1" />
              <stop offset="70%" stopColor="#10B981" stopOpacity=".8" />
              <stop offset="100%" stopColor="#059669" stopOpacity=".2" />
            </linearGradient>
            <filter id="plansGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={darkMode ? "6" : "2"} result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <g
            filter="url(#plansGlow)"
            style={{
              stroke: "url(#plansWaveGrad)",
              strokeWidth: darkMode ? "2px" : "1.2px",
              fill: "none",
              opacity: darkMode ? 0.95 : 0.65,
            }}
          >
            <path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" />
            <path d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365" opacity=".7" />
            <path d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350" opacity=".4" />
          </g>
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl space-y-6">
        <header className={`flex flex-col gap-4 rounded-2xl border p-6 shadow-xl backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between ${darkPanel}`}>
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-500">
              <Sparkles size={14} /> MaamulX Platform
            </div>
            <h1 className="text-2xl font-black sm:text-3xl">{copy.title}</h1>
            <p className={`mt-1 text-sm ${muted}`}>{copy.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className={buttonSecondary} onClick={() => void fetchPlans()} disabled={loading}>
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              {copy.refresh}
            </button>
            <button
              className={buttonPrimary}
              onClick={() => {
                setEditingPlan(null);
                setPlanForm(emptyPlan);
                setPlanModal(true);
              }}
            >
              <Plus size={16} />
              {copy.addPlan}
            </button>
          </div>
        </header>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-emerald-500" size={36} />
          </div>
        ) : (
          <div className="space-y-6">
            {plans.length === 0 ? (
              <div className={`rounded-2xl border p-12 text-center backdrop-blur-xl ${darkPanel} ${muted}`}>
                <Layers size={36} className="mx-auto mb-3 opacity-50" />
                {copy.noPlans}
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {plans.map((p) => (
                  <div key={p.id} className={`rounded-2xl border p-5 backdrop-blur-xl shadow-lg ${darkPanel}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-black">{p.plan_name}</h3>
                        <p className={`text-xs ${muted}`}>
                          {p.plan_code || "—"} · {p.billing_period}
                        </p>
                      </div>
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-bold ${
                          p.is_active
                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                            : "border-rose-500/20 bg-rose-500/10 text-rose-500"
                        }`}
                      >
                        {p.is_active ? copy.active : copy.inactive}
                      </span>
                    </div>
                    <p className="mt-4 text-2xl font-black text-emerald-500">
                      {Number(p.amount).toLocaleString()} {p.currency || "ETB"}{" "}
                      <span className={`text-xs font-medium ${muted}`}>/ {p.billing_period}</span>
                    </p>
                    <p className={`mt-3 min-h-10 text-sm ${muted}`}>{p.description || "—"}</p>
                    <div className={`mt-3 grid grid-cols-2 gap-2 text-xs ${muted}`}>
                      <span>{copy.maxUsers}: {p.max_users ?? "∞"}</span>
                      <span>{copy.maxBranches}: {p.max_branches ?? "∞"}</span>
                      <span>{copy.maxStudents}: {p.max_students ?? "∞"}</span>
                      <span>{copy.maxStaff}: {p.max_staff ?? "∞"}</span>
                    </div>
                    <div className="mt-5 flex gap-2 border-t border-slate-500/10 pt-4">
                      <button className={`${buttonSecondary} flex-1`} onClick={() => openEditPlan(p)}>
                        <Edit2 size={14} />
                        {copy.edit}
                      </button>
                      <button className={buttonSecondary} onClick={() => void togglePlan(p)}>
                        <Power size={14} />
                        {p.is_active ? copy.disable : copy.enable}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={saveLifetimeSettings} className={`rounded-2xl border p-5 backdrop-blur-xl shadow-lg ${darkPanel}`}>
              <div className="mb-4 flex items-center gap-2">
                <FileText size={18} className="text-emerald-500" />
                <div>
                  <h3 className="font-black">Lifetime Contract & Transfer Fee Settings</h3>
                  <p className={`text-xs ${muted}`}>
                    Changes apply to newly generated contracts. Existing contract snapshots remain unchanged.
                  </p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-bold">
                  Transfer Fee Amount
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className={`${inputClass} mt-1`}
                    value={lifetimeSettings.transfer_fee_amount}
                    onChange={(e) =>
                      setLifetimeSettings({ ...lifetimeSettings, transfer_fee_amount: e.target.value })
                    }
                    placeholder="Set transfer fee"
                  />
                </label>
                <label className="text-xs font-bold">
                  Transfer Fee Currency
                  <input
                    className={`${inputClass} mt-1`}
                    value={lifetimeSettings.transfer_fee_currency || "ETB"}
                    onChange={(e) =>
                      setLifetimeSettings({
                        ...lifetimeSettings,
                        transfer_fee_currency: e.target.value.toUpperCase(),
                      })
                    }
                  />
                </label>
                <label className="text-xs font-bold">
                  Contract Version
                  <input
                    required
                    className={`${inputClass} mt-1`}
                    value={lifetimeSettings.contract_version || "1.0"}
                    onChange={(e) =>
                      setLifetimeSettings({ ...lifetimeSettings, contract_version: e.target.value })
                    }
                  />
                </label>
                <label className="text-xs font-bold sm:col-span-2">
                  Digital Lifetime Contract Terms
                  <textarea
                    required
                    rows={7}
                    className={`${inputClass} mt-1`}
                    value={lifetimeSettings.contract_text || ""}
                    onChange={(e) =>
                      setLifetimeSettings({ ...lifetimeSettings, contract_text: e.target.value })
                    }
                  />
                </label>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className={`text-xs ${muted}`}>
                  A blank fee means the transfer fee has not yet been configured.
                </p>
                <button className={buttonPrimary} disabled={busy}>
                  {busy && <Loader2 size={15} className="animate-spin" />}
                  {copy.save} Settings
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {planModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm">
          <form onSubmit={savePlan} className={`max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border p-5 shadow-2xl ${darkPanel}`}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-black">{editingPlan ? copy.edit : copy.addPlan}</h2>
              <button type="button" onClick={() => setPlanModal(false)}>
                <X />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-bold">
                {copy.name}
                <input required className={`${inputClass} mt-1`} value={planForm.plan_name} onChange={(e) => setPlanForm({ ...planForm, plan_name: e.target.value })} />
              </label>
              <label className="text-xs font-bold">
                {copy.amount}
                <input required type="number" min="0" step="0.01" className={`${inputClass} mt-1`} value={planForm.amount} onChange={(e) => setPlanForm({ ...planForm, amount: e.target.value })} />
              </label>
              <label className="text-xs font-bold">
                {copy.billing}
                <select className={`${inputClass} mt-1`} value={planForm.billing_period} onChange={(e) => setPlanForm({ ...planForm, billing_period: e.target.value })}>
                  <option value="monthly">{copy.monthly}</option>
                  <option value="yearly">{copy.yearly}</option>
                  <option value="lifetime">{copy.lifetime}</option>
                </select>
              </label>
              <label className="text-xs font-bold">
                {copy.duration}
                <input
                  type="number"
                  min="0"
                  className={`${inputClass} mt-1`}
                  disabled={planForm.billing_period === "lifetime"}
                  value={planForm.billing_period === "lifetime" ? "0" : planForm.duration_days}
                  onChange={(e) => setPlanForm({ ...planForm, duration_days: e.target.value })}
                />
              </label>
              <label className="text-xs font-bold">
                {copy.currency}
                <input className={`${inputClass} mt-1`} value={planForm.currency} onChange={(e) => setPlanForm({ ...planForm, currency: e.target.value.toUpperCase() })} />
              </label>
              <label className="text-xs font-bold">
                {copy.planCode}
                <input className={`${inputClass} mt-1`} value={planForm.plan_code} onChange={(e) => setPlanForm({ ...planForm, plan_code: e.target.value })} />
              </label>
              <label className="text-xs font-bold">
                {copy.maxUsers}
                <input type="number" min="1" className={`${inputClass} mt-1`} value={planForm.max_users} onChange={(e) => setPlanForm({ ...planForm, max_users: e.target.value })} placeholder="Unlimited" />
              </label>
              <label className="text-xs font-bold">
                {copy.maxBranches}
                <input type="number" min="1" className={`${inputClass} mt-1`} value={planForm.max_branches} onChange={(e) => setPlanForm({ ...planForm, max_branches: e.target.value })} placeholder="Unlimited" />
              </label>
              <label className="text-xs font-bold">
                {copy.maxStudents}
                <input type="number" min="1" className={`${inputClass} mt-1`} value={planForm.max_students} onChange={(e) => setPlanForm({ ...planForm, max_students: e.target.value })} placeholder="Unlimited" />
              </label>
              <label className="text-xs font-bold">
                {copy.maxStaff}
                <input type="number" min="1" className={`${inputClass} mt-1`} value={planForm.max_staff} onChange={(e) => setPlanForm({ ...planForm, max_staff: e.target.value })} placeholder="Unlimited" />
              </label>
              <label className="text-xs font-bold sm:col-span-2">
                {copy.description}
                <textarea rows={3} className={`${inputClass} mt-1`} value={planForm.description} onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })} />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className={buttonSecondary} onClick={() => setPlanModal(false)}>
                {copy.cancel}
              </button>
              <button className={buttonPrimary} disabled={busy}>
                {busy && <Loader2 size={15} className="animate-spin" />}
                {copy.save}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Plans;
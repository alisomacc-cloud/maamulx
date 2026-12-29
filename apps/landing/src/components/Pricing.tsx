
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  MessageCircle,
  Loader2,
  ShieldCheck,
  Zap,
  Crown,
  Building2,
  Infinity,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Check,
} from "lucide-react";
import { supabase } from "../lib/supabase";

type PricingPlan = {
  id: string;
  plan_name: string;
  amount: number;
  description: string | null;
  features: any;
  is_active: boolean;
  billing_period: string;
  duration_days: number;
  trial_days: number;
  is_popular: boolean;
  sort_order: number;
  currency: string;
  max_users?: number | null;
  max_branches?: number | null;
  max_students?: number | null;
  max_staff?: number | null;
};

const SCHOOL_APP_URL =
  import.meta.env.VITE_SCHOOL_APP_URL || "http://localhost:5171";

const formatAmount = (amount: number) =>
  Number(amount || 0).toLocaleString("en-US");

const getBillingLabel = (period: string) => {
  switch (period?.toLowerCase()) {
    case "monthly":
      return "/ month";
    case "yearly":
    case "annual":
      return "/ year";
    case "lifetime":
      return "one-time payment";
    case "custom":
      return "Tailored pricing";
    default:
      return period ? `/ ${period}` : "";
  }
};

const getPlanIcon = (planName: string) => {
  const name = planName.toLowerCase();

  if (name.includes("lifetime")) return Infinity;
  if (name.includes("premium")) return Crown;
  if (name.includes("medium")) return Zap;
  if (name.includes("standard")) return Building2;

  return ShieldCheck;
};

export default function Pricing() {
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectingPlan, setSelectingPlan] = useState<string | null>(null);
  const [businessId, setBusinessId] = useState<string | null>(null);

  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadPlans = useCallback(async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("system_subscription_plans")
        .select(`
          id,
          plan_name,
          amount,
          description,
          features,
          is_active,
          billing_period,
          duration_days,
          trial_days,
          is_popular,
          sort_order,
          currency,
          max_users,
          max_branches,
          max_students,
          max_staff
        `)
        .eq("is_active", true)
        .eq("is_school_plan", true)
        .order("sort_order", { ascending: true })
        .order("amount", { ascending: true });

      if (error) throw error;

      const formattedPlans: PricingPlan[] = (data || []).map((plan: any) => ({
        ...plan,
        amount: Number(plan.amount || 0),
        billing_period: plan.billing_period || "monthly",
        duration_days: Number(plan.duration_days || 0),
        trial_days: Number(plan.trial_days || 0),
        is_popular: Boolean(plan.is_popular),
        sort_order: Number(plan.sort_order || 0),
        currency: plan.currency || "ETB",
      }));

      setPlans(formattedPlans);
      setMessage(null);
    } catch (error: any) {
      console.error("Failed to load subscription plans:", error);

      setMessage({
        type: "error",
        text:
          error?.message ||
          "We couldn't load the available plans. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const loadBusiness = useCallback(async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data, error } = await supabase
        .from("users")
        .select("business_id")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Business lookup error:", error);
        return;
      }

      setBusinessId(data?.business_id || null);
    } catch (error) {
      console.error("Business loading error:", error);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      await Promise.all([loadPlans(), loadBusiness()]);
    };

    void initialize();

    return () => {
      mounted = false;
    };
  }, [loadPlans, loadBusiness]);

  const getBusinessId = async (): Promise<string | null> => {
    if (businessId) return businessId;

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const { data, error } = await supabase
      .from("users")
      .select("business_id")
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Business lookup error:", error);
      return null;
    }

    const id = data?.business_id || null;

    if (id) setBusinessId(id);

    return id;
  };

  const handleSelectPlan = async (plan: PricingPlan) => {
    setMessage(null);

    try {
      setSelectingPlan(plan.id);

      if (plan.billing_period === "custom") {
        window.location.href = "/contact";
        return;
      }

      const selectedBusinessId = await getBusinessId();

      const planParams = new URLSearchParams({
        plan: plan.plan_name,
        plan_id: plan.id,
      });

      if (!selectedBusinessId) {
        window.location.href = `/school/setup?${planParams.toString()}`;
        return;
      }

      // Payment and subscription activation remain in the
      // official manual payment and platform approval workflow.
      window.location.href =
        `${SCHOOL_APP_URL}/subscription?${planParams.toString()}`;
    } catch (error) {
      console.error("Plan selection error:", error);

      setMessage({
        type: "error",
        text: "Something went wrong. Please try again.",
      });

      setSelectingPlan(null);
    }
  };

  const maxTrialDays = Math.max(
    0,
    ...plans.map((plan) => plan.trial_days || 0)
  );

  if (loading) {
    return (
      <section className="flex min-h-[350px] items-center justify-center bg-slate-50 px-5">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <Loader2 className="animate-spin text-blue-600" size={20} />
          <span className="text-sm font-semibold text-slate-600">
            Loading subscription plans...
          </span>
        </div>
      </section>
    );
  }

  return (
    <section
      id="pricing"
      className="relative isolate overflow-hidden bg-[#F8FAFC] py-12 sm:py-16 lg:py-20"
    >
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[450px] w-[750px] -translate-x-1/2 rounded-full bg-blue-100/70 blur-[120px]" />

        <div className="absolute bottom-0 right-0 h-[300px] w-[300px] rounded-full bg-orange-100/40 blur-[100px]" />

        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(rgba(37,99,235,0.035) 1px, transparent 1px), linear-gradient(90deg,rgba(37,99,235,0.035) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8">

        {/* Compact Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-4 py-2 text-[11px] font-extrabold uppercase tracking-wider text-blue-700 shadow-sm">
            <Sparkles size={14} className="text-orange-500" />
            MaamulX Subscription Plans
          </div>

          <h2 className="text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
            Simple plans.
            <span className="ml-2 bg-gradient-to-r from-blue-600 to-orange-500 bg-clip-text text-transparent">
              Bigger growth.
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
            Choose the right plan and manage your organization with confidence.
          </p>

          {maxTrialDays > 0 && (
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
              <Sparkles size={14} />
              Up to {maxTrialDays} days free trial
            </div>
          )}
        </motion.div>

        {/* Error Message */}
        {message && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto mt-6 flex max-w-2xl items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
          >
            <AlertCircle size={18} className="shrink-0" />
            <span className="flex-1">{message.text}</span>
            <button
              type="button"
              onClick={() => setMessage(null)}
              aria-label="Close message"
            >
              ×
            </button>
          </motion.div>
        )}

        {/* No Plans */}
        {plans.length === 0 ? (
          <div className="mx-auto mt-10 max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <ShieldCheck size={32} className="mx-auto text-blue-500" />

            <h3 className="mt-4 text-lg font-extrabold text-slate-900">
              Plans are being updated
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Our subscription plans are currently unavailable.
            </p>

            <button
              onClick={() => void loadPlans()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        ) : (
          <>
            {/* Compact Plan Cards */}
            <div
              className={`mx-auto mt-10 grid w-full items-stretch gap-4 ${
                plans.length === 1
                  ? "max-w-sm grid-cols-1"
                  : plans.length === 2
                  ? "max-w-3xl grid-cols-1 sm:grid-cols-2"
                  : plans.length === 3
                  ? "max-w-6xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                  : "max-w-[1500px] grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              }`}
            >
              {plans.map((plan, index) => {
                const isCustom = plan.billing_period === "custom";
                const isLifetime = plan.billing_period === "lifetime";
                const isPopular = plan.is_popular;
                const isSelecting = selectingPlan === plan.id;
                const PlanIcon = getPlanIcon(plan.plan_name);

                const limits = [
                  { label: "Users", value: plan.max_users },
                  { label: "Branches", value: plan.max_branches },
                  { label: "Students", value: plan.max_students },
                  { label: "Staff", value: plan.max_staff },
                ];

                return (
                  <motion.article
                    key={plan.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.06,
                    }}
                    className={`group relative flex min-w-0 flex-col rounded-2xl bg-white p-5 transition-all duration-300 hover:-translate-y-1 sm:p-6 ${
                      isPopular
                        ? "border-2 border-blue-600 shadow-xl shadow-blue-600/10"
                        : "border border-slate-200 shadow-md shadow-slate-200/50 hover:border-blue-300 hover:shadow-lg"
                    }`}
                  >
                    {/* Popular */}
                    {isPopular && (
                      <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap">
                        <div className="flex items-center gap-1 rounded-full bg-blue-600 px-4 py-1.5 text-[9px] font-black tracking-wider text-white shadow-lg">
                          <Zap size={11} />
                          MOST POPULAR
                        </div>
                      </div>
                    )}

                    {/* Header */}
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="min-w-0 break-words text-lg font-black text-slate-950 sm:text-xl">
                        {plan.plan_name}
                      </h3>

                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          isPopular
                            ? "bg-blue-600 text-white"
                            : "bg-blue-50 text-blue-600"
                        }`}
                      >
                        <PlanIcon size={20} />
                      </div>
                    </div>

                    {/* Short Description */}
                    {plan.description && (
                      <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">
                        {plan.description}
                      </p>
                    )}

                    {/* Price */}
                    <div className="mt-4">
                      {isCustom ? (
                        <div className="text-3xl font-black text-slate-950">
                          Custom
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="text-xs font-bold text-slate-500">
                              {plan.currency}
                            </span>

                            <span className="text-3xl font-black tracking-tight text-slate-950">
                              {formatAmount(plan.amount)}
                            </span>
                          </div>

                          <p className="mt-1 text-[11px] font-semibold text-slate-500">
                            {getBillingLabel(plan.billing_period)}
                          </p>
                        </>
                      )}

                      {isLifetime && (
                        <div className="mt-2 inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1.5 text-[10px] font-bold text-orange-700">
                          <Infinity size={13} />
                          Pay once. Own for life.
                        </div>
                      )}
                    </div>

                    {/* Compact Limits */}
                    <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3">
                      {limits.map(({ label, value }) => (
                        <div
                          key={label}
                          className="flex items-center justify-between gap-2 border-b border-slate-200/70 py-1.5 last:border-0"
                        >
                          <span className="text-[11px] text-slate-500">
                            {label}
                          </span>

                          <strong className="text-xs font-extrabold text-slate-900">
                            {value == null
                              ? "Unlimited"
                              : Number(value).toLocaleString()}
                          </strong>
                        </div>
                      ))}
                    </div>

                    {/* Trial */}
                    {plan.trial_days > 0 && (
                      <div className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                        <Check size={13} />
                        {plan.trial_days}-day free trial
                      </div>
                    )}

                    {/* CTA */}
                    <button
                      type="button"
                      onClick={() => void handleSelectPlan(plan)}
                      disabled={Boolean(selectingPlan)}
                      className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs font-extrabold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                        isPopular
                          ? "bg-blue-600 text-white shadow-md shadow-blue-600/20 hover:bg-blue-700"
                          : "border border-slate-200 bg-slate-50 text-slate-900 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                      }`}
                    >
                      {isSelecting ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          Redirecting...
                        </>
                      ) : (
                        <>
                          {isCustom ? "Talk to our team" : "Choose plan"}
                          <ArrowRight
                            size={15}
                            className="transition-transform group-hover:translate-x-1"
                          />
                        </>
                      )}
                    </button>

                    {/* Small Trust Footer */}
                    <div className="mt-4 flex items-center justify-center gap-1.5 border-t border-slate-100 pt-3 text-[10px] font-medium text-slate-400">
                      <ShieldCheck size={13} className="text-emerald-500" />
                      Secure payments & support
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {/* Short Contact */}
            <div className="mt-8 text-center">
              <p className="text-xs text-slate-500">
                Need help choosing a plan?
              </p>

              <a
                href="mailto:hello@maamulx.com"
                className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-blue-600 transition hover:text-blue-800"
              >
                <MessageCircle size={16} />
                Talk to our team
                <ArrowRight size={14} />
              </a>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Sparkles,
  ArrowRight,
  MessageCircle,
  Loader2,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { supabase } from "../lib/supabase";

type PricingPlan = {
  id: string;
  plan_name: string;
  amount: number;
  description: string | null;
  features: string[];
  is_active: boolean;
  billing_period: string;
  trial_days: number;
  is_popular: boolean;
  sort_order: number;
  currency: string;
};

type Business = {
  id: string;
  name: string;
  business_type: string;
  subscription_plan: string | null;
  subscription_expires_at: string | null;
};

export default function Pricing() {
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectingPlan, setSelectingPlan] = useState<string | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  /*
   * -------------------------------------------------------
   * LOAD PLANS
   * -------------------------------------------------------
   */

  useEffect(() => {
    loadPlans();
    loadBusiness();
  }, []);

  const loadPlans = async () => {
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
          trial_days,
          is_popular,
          sort_order,
          currency
        `)
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (error) {
        console.error("Failed to load pricing plans:", error);
        setMessage({
          type: "error",
          text: "Unable to load pricing plans.",
        });
        return;
      }

      const formattedPlans: PricingPlan[] = (data || []).map((plan) => ({
        ...plan,
        features: Array.isArray(plan.features) ? plan.features : [],
        billing_period: plan.billing_period || "monthly",
        trial_days: plan.trial_days ?? 60,
        is_popular: plan.is_popular ?? false,
        sort_order: plan.sort_order ?? 0,
        currency: plan.currency || "ETB",
      }));

      setPlans(formattedPlans);
    } catch (error) {
      console.error(error);

      setMessage({
        type: "error",
        text: "Something went wrong while loading pricing.",
      });
    } finally {
      setLoading(false);
    }
  };

  /*
   * -------------------------------------------------------
   * LOAD BUSINESS
   * -------------------------------------------------------
   *
   * We first check the authenticated user's users table.
   */

  const loadBusiness = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return;
      }

      const { data, error } = await supabase
        .from("users")
        .select(`
          business_id,
          businesses (
            id,
            name,
            business_type,
            subscription_plan,
            subscription_expires_at
          )
        `)
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Failed to load business:", error);
        return;
      }

      if (data?.businesses) {
        setBusiness(data.businesses as unknown as Business);
      }
    } catch (error) {
      console.error("Business loading error:", error);
    }
  };

  /*
   * -------------------------------------------------------
   * GET BUSINESS ID
   * -------------------------------------------------------
   *
   * Supports your existing school setup flow as well.
   */

  const getBusinessId = async (): Promise<string | null> => {
    if (business?.id) {
      return business.id;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return null;
    }

    const { data, error } = await supabase
      .from("users")
      .select("business_id")
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      console.error(error);
      return null;
    }

    return data?.business_id || null;
  };

  /*
   * -------------------------------------------------------
   * ADD MONTHS
   * -------------------------------------------------------
   */

  const addDays = (date: Date, days: number) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  };

  /*
   * -------------------------------------------------------
   * SELECT PLAN
   * -------------------------------------------------------
   */

  const handleSelectPlan = async (plan: PricingPlan) => {
    setMessage(null);

    /*
     * Enterprise
     */

    if (plan.billing_period === "custom") {
      window.location.href = "/contact";

      return;
    }

    try {
      setSelectingPlan(plan.id);

      const businessId = await getBusinessId();

      /*
       * No business yet
       *
       * Send user to school setup.
       */

      if (!businessId) {
        window.location.href = `/school/setup?plan=${encodeURIComponent(
          plan.plan_name
        )}&plan_id=${encodeURIComponent(plan.id)}`;

        return;
      }

      /*
       * Check if business already has an active subscription.
       */

      const now = new Date();

      const { data: existingSubscription, error: subscriptionCheckError } =
        await supabase
          .from("subscriptions")
          .select(`
            id,
            plan_name,
            status,
            end_date
          `)
          .eq("business_id", businessId)
          .eq("status", "approved")
          .gt("end_date", now.toISOString())
          .order("end_date", { ascending: false })
          .limit(1)
          .maybeSingle();

      if (subscriptionCheckError) {
        console.error(subscriptionCheckError);
      }

      /*
       * If already subscribed, don't create duplicate trial.
       */

      if (existingSubscription) {
        setMessage({
          type: "error",
          text: `Your business already has an active ${existingSubscription.plan_name} subscription.`,
        });

        return;
      }

      /*
       * ---------------------------------------------------
       * 2 MONTH FREE TRIAL
       * ---------------------------------------------------
       */

      const startDate = new Date();

      const trialDays =
        plan.trial_days && plan.trial_days > 0
          ? plan.trial_days
          : 60;

      const endDate = addDays(startDate, trialDays);

      /*
       * Create subscription
       */

      const { error: insertError } = await supabase
        .from("subscriptions")
        .insert({
          business_id: businessId,
          plan_name: plan.plan_name,
          amount: plan.amount,
          payment_method: "trial",
          transaction_id: `TRIAL-${Date.now()}`,
          status: "approved",
          start_date: startDate.toISOString(),
          end_date: endDate.toISOString(),
        });

      if (insertError) {
        console.error("Subscription creation error:", insertError);

        setMessage({
          type: "error",
          text: insertError.message || "Unable to start your free trial.",
        });

        return;
      }

      /*
       * Update business
       */

      const { error: businessUpdateError } = await supabase
        .from("businesses")
        .update({
          subscription_plan: plan.plan_name,
          subscription_expires_at: endDate.toISOString(),
          status: "active",
        })
        .eq("id", businessId);

      if (businessUpdateError) {
        console.error(
          "Business subscription update error:",
          businessUpdateError
        );

        setMessage({
          type: "error",
          text: "Trial created, but business subscription status could not be updated.",
        });

        return;
      }

      /*
       * Success
       */

      setMessage({
        type: "success",
        text: `${plan.plan_name} selected successfully. Your first ${Math.round(
          trialDays / 30
        )} months are FREE.`,
      });

      setBusiness((previous) =>
        previous
          ? {
              ...previous,
              subscription_plan: plan.plan_name,
              subscription_expires_at: endDate.toISOString(),
            }
          : previous
      );

      /*
       * Redirect to School ERP
       */

      setTimeout(() => {
        window.location.href =
          import.meta.env.VITE_SCHOOL_APP_URL ||
          "http://localhost:5171";
      }, 1200);
    } catch (error) {
      console.error("Plan selection error:", error);

      setMessage({
        type: "error",
        text: "Something went wrong. Please try again.",
      });
    } finally {
      setSelectingPlan(null);
    }
  };

  /*
   * -------------------------------------------------------
   * LOADING
   * -------------------------------------------------------
   */

  if (loading) {
    return (
      <section className="relative overflow-hidden bg-slate-50 py-28 sm:py-32">
        <div className="mx-auto flex max-w-7xl items-center justify-center px-6">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-sm">
            <Loader2 className="animate-spin text-blue-600" size={20} />

            <span className="text-sm font-semibold text-slate-600">
              Loading plans...
            </span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="pricing"
      className="relative overflow-hidden bg-slate-50 py-28 sm:py-32"
    >
      {/* =====================================================
          BACKGROUND
      ====================================================== */}

      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[450px] w-[800px] -translate-x-1/2 rounded-full bg-blue-100/60 blur-3xl" />

        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "linear-gradient(rgba(37,99,235,0.03) 1px, transparent 1px), linear-gradient(90deg,rgba(37,99,235,0.03) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">

        {/* =====================================================
            HEADING
        ====================================================== */}

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-4 py-2 text-sm font-bold text-orange-600">
            <Sparkles size={15} />

            Launch offer
          </div>

          <h2 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
            Simple pricing.

            <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-orange-500 bg-clip-text text-transparent">
              Powerful possibilities.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            Choose the plan that fits your school and start managing smarter
            with MaamulX.
          </p>

          {/* =================================================
              FREE TRIAL
          ================================================= */}

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mx-auto mt-7 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-extrabold text-emerald-700 shadow-sm"
          >
            <Sparkles size={16} />

            Get your first 2 months FREE
          </motion.div>
        </motion.div>

        {/* =====================================================
            MESSAGE
        ====================================================== */}

        {message && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mx-auto mt-8 max-w-2xl rounded-2xl border px-5 py-4 text-center text-sm font-semibold ${
              message.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {message.text}
          </motion.div>
        )}

        {/* =====================================================
            PRICING CARDS
        ====================================================== */}

        <div className="mx-auto mt-16 grid max-w-6xl gap-6 lg:grid-cols-3">

          {plans.map((plan, index) => {
            const isEnterprise =
              plan.billing_period === "custom";

            const isSelecting =
              selectingPlan === plan.id;

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.1,
                }}
                className={`relative rounded-3xl bg-white p-7 ${
                  plan.is_popular
                    ? "border-2 border-blue-600 shadow-2xl shadow-blue-600/10"
                    : "border border-slate-200 shadow-sm"
                }`}
              >

                {/* =================================================
                    POPULAR
                ================================================== */}

                {plan.is_popular && (
                  <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
                    <div className="flex items-center gap-1 rounded-full bg-blue-600 px-4 py-2 text-xs font-black text-white shadow-lg shadow-blue-600/25">
                      <Zap size={12} />

                      MOST POPULAR
                    </div>
                  </div>
                )}

                {/* =================================================
                    PLAN NAME
                ================================================== */}

                <div className="pt-2">

                  <h3 className="text-xl font-extrabold text-slate-950">
                    {plan.plan_name}
                  </h3>

                  <p className="mt-2 min-h-[48px] text-sm leading-6 text-slate-500">
                    {plan.description}
                  </p>

                </div>

                {/* =================================================
                    PRICE
                ================================================== */}

                <div className="mt-7">

                  {isEnterprise ? (
                    <div className="text-4xl font-black text-slate-950">
                      Custom
                    </div>
                  ) : (
                    <div className="flex items-end gap-1">

                      <span className="text-sm font-semibold text-slate-500">
                        {plan.currency}
                      </span>

                      <span className="text-4xl font-black text-slate-950">
                        {Number(plan.amount).toLocaleString()}
                      </span>

                      <span className="mb-1 text-sm text-slate-500">
                        / month
                      </span>

                    </div>
                  )}

                  {/* =================================================
                      TRIAL BADGE
                  ================================================== */}

                  {plan.trial_days > 0 && (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                      <Sparkles size={13} />

                      {plan.trial_days >= 60
                        ? "2 months free to start"
                        : `${plan.trial_days} days free to start`}
                    </div>
                  )}

                </div>

                {/* =================================================
                    BUTTON
                ================================================== */}

                <button
                  onClick={() => handleSelectPlan(plan)}
                  disabled={isSelecting}
                  className={`group mt-7 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold transition-all disabled:cursor-not-allowed disabled:opacity-70 ${
                    plan.is_popular
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
                      : "border border-slate-200 bg-white text-slate-900 hover:border-blue-200 hover:bg-blue-50"
                  }`}
                >

                  {isSelecting ? (
                    <>
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />

                      Starting...
                    </>
                  ) : (
                    <>
                      {isEnterprise
                        ? "Talk to us"
                        : "Start for free"}

                      <ArrowRight
                        size={17}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </>
                  )}

                </button>

                {/* =================================================
                    DIVIDER
                ================================================== */}

                <div className="my-7 h-px bg-slate-100" />

                <p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                  What's included
                </p>

                {/* =================================================
                    FEATURES
                ================================================== */}

                <div className="space-y-3.5">

                  {plan.features.map((feature, featureIndex) => (
                    <div
                      key={`${plan.id}-${featureIndex}`}
                      className="flex items-start gap-3 text-sm text-slate-600"
                    >

                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50">
                        <Check
                          size={12}
                          strokeWidth={3}
                          className="text-emerald-600"
                        />
                      </span>

                      <span>
                        {feature}
                      </span>

                    </div>
                  ))}

                </div>

                {/* =================================================
                    SECURITY
                ================================================== */}

                <div className="mt-7 flex items-center gap-2 border-t border-slate-100 pt-5 text-xs font-medium text-slate-400">
                  <ShieldCheck
                    size={15}
                    className="text-emerald-500"
                  />

                  Secure setup & support
                </div>

              </motion.div>
            );
          })}

        </div>

        {/* =====================================================
            BOTTOM REASSURANCE
        ====================================================== */}

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mx-auto mt-12 flex max-w-4xl flex-col items-center justify-center gap-4 text-center sm:flex-row"
        >

          <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
            <Check
              size={16}
              className="text-emerald-500"
            />

            No credit card required
          </div>

          <span className="hidden text-slate-300 sm:block">
            •
          </span>

          <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
            <Check
              size={16}
              className="text-emerald-500"
            />

            2 months free
          </div>

          <span className="hidden text-slate-300 sm:block">
            •
          </span>

          <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
            <Check
              size={16}
              className="text-emerald-500"
            />

            Setup support included
          </div>

          <span className="hidden text-slate-300 sm:block">
            •
          </span>

          <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
            <MessageCircle
              size={16}
              className="text-blue-500"
            />

            Local support
          </div>

        </motion.div>

      </div>
    </section>
  );
}
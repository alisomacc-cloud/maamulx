import React, { useState, useEffect, useMemo } from "react";
import { Sparkles, RefreshCw, Plus, Layers, X, Loader2, Trash2, Edit2, CheckCircle2, AlertCircle, Building2 } from "lucide-react";
import { useApp } from "../../contexts/appContext";
import { supabase } from "../../lib/supabase";

interface SystemPlan {
  id: string;
  plan_name: string;
  amount: number;
  description: string | null;
  is_active: boolean;
  subscriber_count?: number;
}

interface BusinessSubscription {
  id: string;
  business_id: string;
  plan_name: string;
  amount: number;
  status: "pending" | "approved" | "rejected" | "expired" | "cancelled";
  start_date: string;
  end_date: string | null;
  created_at?: string;

  businesses?: {
    name: string;
    email: string;
    slug: string;
  };
}
export const Plans: React.FC = () => {
  const { darkMode, language } = useApp();
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState<SystemPlan[]>([]);
  const [activeSubscriptions, setActiveSubscriptions] = useState<BusinessSubscription[]>([]);
  const [activeTab, setActiveTab] = useState<'plans' | 'subscriptions'>('plans');
 const [processingSubscriptionId, setProcessingSubscriptionId] =
  useState<string | null>(null);

  const [confirmationModal, setConfirmationModal] = useState<{
  open: boolean;
  subscription: BusinessSubscription | null;
  action: "approved" | "rejected" | null;
}>({
  open: false,
  subscription: null,
  action: null,
});

  const [searchTerm, setSearchTerm] = useState("");
const [statusFilter, setStatusFilter] = useState("all");
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPlan, setNewPlan] = useState({ plan_name: "", amount: "", description: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
   
  const [stats, setStats] = useState({
  totalPlans: 0,
  activePlans: 0,
  totalSubscriptions: 0,
  pendingSubscriptions: 0,
  approvedSubscriptions: 0,
  rejectedSubscriptions: 0,
  totalRevenue: 0,
});
  

  // Turjumaadaha nidaamka (Multi-language support: English, Somali, Amharic)
  const t = {
    en: {
      platformConfig: "Platform Configuration",
      title: "Subscription & Plans Management",
      subtitle: "Define pricing offers and monitor business subscriptions directly.",
      plansTab: "Subscription Plans",
      subsTab: "Business Subscriptions",
      addOffer: "Add New Offer",
      refresh: "Refresh Data",
      noPlans: "No subscription plans found",
      noPlansDesc: "You haven't added any subscription offers yet.",
      noSubs: "No active or pending subscriptions found.",
      addFirst: "Add Your First Offer",
      perMonth: "/ mo",
      noDesc: "No description provided.",
      edit: "Edit",
      deleteTitle: "Delete plan",
      editOffer: "Edit Offer",
      addOfferModal: "Add Subscription Offer",
      planName: "Plan Name",
      amountLabel: "Amount (ETB)",
      descLabel: "Description",
      cancel: "Cancel",
      updatePlan: "Update Plan",
      savePlan: "Save Plan",
      confirmDelete: "Are you sure you want to delete the plan:",
      errorAmount: "Please enter a valid amount.",
      errorName: "Please enter the plan name.",
      errorSave: "Failed to save the plan. Please check your connection.",
      errorDelete: "Failed to delete. This plan might be in use by active subscribers.",
      duplicateError: "This plan name already exists. Please choose another one.",
      freePlanLimitError: "A free plan (0 ETB) already exists. You can only have one free trial plan.",
      business: "Business",
      status: "Status",
      amount: "Amount",
      startDate: "Start Date",
      actions: "Actions",
      approve: "Approve",
      reject: "Reject",
      totalPlans: "Total Plans",
      activePlans: "Active Plans",
subscriptions: "Subscriptions",
pending: "Pending",
approved: "Approved",
rejected: "Rejected",
revenue: "Total Revenue",
active: "Active",
inactive: "Inactive",
activate: "Activate",
disable: "Disable",
    },
    so: {
      platformConfig: "Habaynta Nidaamka",
      title: "Maareynta Rukunka & Qorshayaasha",
      subtitle: "Qeex qiimaha rukunka oo si toos ah u maaree rukunka ganacsiyada.",
      plansTab: "Qorshayaasha Rukunka",
      subsTab: "Rukunka Ganacsiyada",
      addOffer: "Ku Dar Qorshe Cusub",
      refresh: "Cusbooneysii",
      noPlans: "Ma jiraan qorshayaal rukun ah",
      noPlansDesc: "Wali ma aadan darin wax qorshayaal ah.",
      noSubs: "Ma jiraan rukun ay ganacsiyadu dalbadeen ama haystaan.",
      addFirst: "Ku Dar Qorshahaaga Koowaad",
      perMonth: "/ bishii",
      noDesc: "Ma jiro sharaxaad kooban.",
      edit: "Wax ka beddel",
      deleteTitle: "Tirtir qorshaha",
      editOffer: "Wax ka beddel Qorshaha",
      addOfferModal: "Ku Dar Qorshe Rukun",
      planName: "Magaca Qorshaha",
      amountLabel: "Lacagta (ETB)",
      descLabel: "Sharaxaad",
      cancel: "Jooji",
      updatePlan: "Cusbooneysii",
      savePlan: "Keydso",
      confirmDelete: "Ma hubtaa inaad tirtirto qorshaha:",
      errorAmount: "Fadlan geli lacag (amount) sax ah.",
      errorName: "Fadlan geli magaca qorshaha.",
      errorSave: "Waa la waayay in la keydiyo qorshaha. Fadlan hubi xiriirka.",
      errorDelete: "Kuma guuleysan in la tirtiro sababtoo ah waxaa isticmaalaya macaamiil.",
      duplicateError: "Magacan qorshaha horey ayuu u jiray. Fadlan dooro mid kale.",
      freePlanLimitError: "Qorshe bilaash ah (0 ETB) horey ayuu u jiray. Waxaad heli kartaa hal qorshe oo bilaash ah oo keliya.",
      business: "Ganacsiga",
      status: "Xaaladda",
      amount: "Lacagta",
      startDate: "Taariikhda Bilowga",
      actions: "Tallaabooyinka",
      approve: "Ansixi",
      reject: "Diid",
      totalPlans: "Qorshayaasha oo dhan",
activePlans: "Qorshayaasha Firfircoon",
subscriptions: "Rukunnada",
pending: "Sugaya",
approved: "La Ansixiyay",
rejected: "La Diiday",
revenue: "Dakhliga Guud",
active: "Firfircoon",
inactive: "Aan Firfircoonayn",
activate: "Dhaqaaji",
disable: "Dami",
    },
    am: {
      platformConfig: "የስርዓት ማዋቀር",
      title: "የደንበኝነት ምዝገባ እና እቅዶች አስተዳደር",
      subtitle: "የዋጋ አቅርቦቶችን ይግለጹ እና የንግድ ምዝገባዎችን በቀጥታ ይቆጣጠሩ።",
      plansTab: "የምዝገባ እቅዶች",
      subsTab: "የንግድ ምዝገባዎች",
      addOffer: "አዲስ እቅድ ጨምር",
      refresh: "አድስ",
      noPlans: "ምንም የደንበኝነት ምዝገባ እቅዶች የሉም",
      noPlansDesc: "እስካሁን ምንም እቅድ አልጨመሩም።",
      noSubs: "ምንም ንቁ ወይም በመጠባበቅ ላይ ያሉ ምዝገባዎች አልተገኙም።",
      addFirst: "የመጀመሪያዎን እቅድ ይጨምሩ",
      perMonth: "/ በወር",
      noDesc: "ምንም መግለጫ የለም።",
      edit: "አስተካክል",
      deleteTitle: "እቅዱን ሰርዝ",
      editOffer: "እቅዱን ማስተካከል",
      addOfferModal: "የምዝገባ እቅድ ማከል",
      planName: "የእቅድ ስም",
      amountLabel: "መጠን (ETB)",
      descLabel: "መግለጫ",
      cancel: "ተወው",
      updatePlan: "አሻሽል",
      savePlan: "አስቀምጥ",
      confirmDelete: "እርግጠኛ  ነዎት እቅዱን መሰረዝ ይፈልጋሉ:",
      errorAmount: "እባክዎ ትክክለኛ መጠን ያስገቡ።",
      errorName: "እባክዎ የእቅዱን ስም ያስገቡ።",
      errorSave: "እቅዱን ማስቀመጥ አልተቻለም።",
      errorDelete: "መሰረዝ አልተቻለም።",
      duplicateError: "ይህ የእቅድ ስም አስቀድሞ አለ።",
      freePlanLimitError: "የነጻ እቅድ (0 ETB) አስቀድሞ አለ።",
      business: "ንግድ",
      status: "ሁኔታ",
      amount: "መጠን",
      startDate: "የተጀመረበት ቀን",
      actions: "ድርጊቶች",
      approve: "አጽድቅ",
      reject: "አባር",
      totalPlans: "ጠቅላላ እቅዶች",
activePlans: "ንቁ እቅዶች",
subscriptions: "ምዝገባዎች",
pending: "በመጠባበቅ ላይ",
approved: "የጸደቁ",
rejected: "የተከለከሉ",
revenue: "ጠቅላላ ገቢ",
active: "ንቁ",
inactive: "ንቁ ያልሆነ",
activate: "አንቃ",
disable: "አሰናክል",
    }
  };

  const currentLang = (language && t[language as keyof typeof t]) ? t[language as keyof typeof t] : t.so;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: plansData, error: plansError } = await supabase
        .from("system_subscription_plans")
        .select("*")
        .order("amount", { ascending: true });
        
      if (plansError) throw plansError;
      if (plansData) setPlans(plansData);

      const { data: subsData, error: subsError } = await supabase
        .from("subscriptions")
        .select(`
          id,
          business_id,
          plan_name,
          amount,
          status,
          start_date,
          end_date,
          businesses (
            name,
            email,
            slug
          )
        `)
        .order("created_at", { ascending: false });

      if (subsError) throw subsError;
      if (subsData) setActiveSubscriptions(subsData as any);
      if (plansData && subsData) {
  const activePlans = plansData.filter(
    (plan) => plan.is_active
  ).length;

  const pendingSubscriptions = subsData.filter(
    (sub) => sub.status === "pending"
  ).length;

  const approvedSubscriptions = subsData.filter(
    (sub) => sub.status === "approved"
  ).length;

  const rejectedSubscriptions = subsData.filter(
    (sub) => sub.status === "rejected"
  ).length;

  const totalRevenue = subsData
    .filter((sub) => sub.status === "approved")
    .reduce((total, sub) => total + Number(sub.amount || 0), 0);

  setStats({
    totalPlans: plansData.length,
    activePlans,
    totalSubscriptions: subsData.length,
    pendingSubscriptions,
    approvedSubscriptions,
    rejectedSubscriptions,
    totalRevenue,
  });
}

    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const openConfirmationModal = (
  subscription: BusinessSubscription,
  action: "approved" | "rejected"
) => {
  setConfirmationModal({
    open: true,
    subscription,
    action,
  });
};
const closeConfirmationModal = () => {
  if (processingSubscriptionId) return;

  setConfirmationModal({
    open: false,
    subscription: null,
    action: null,
  });
};

const handleUpdateSubscriptionStatus = async (
  subId: string,
  newStatus: "approved" | "rejected"
) => {
  setProcessingSubscriptionId(subId);

  try {
    const updateData: any = {
      status: newStatus,
    };

    if (newStatus === "approved") {
      const startDate = new Date();

      const durationDays = plan.duration_days;
      const endDate = new Date(startDate);
endDate.setDate(endDate.getDate() + durationDays);

      updateData.start_date = startDate.toISOString();
      updateData.end_date = endDate.toISOString();
    }

    const { error } = await supabase
      .from("subscriptions")
      .update(updateData)
      .eq("id", subId);

    if (error) throw error;

    setActiveSubscriptions((prev) =>
      prev.map((sub) =>
        sub.id === subId
          ? {
              ...sub,
              status: newStatus,
              ...(newStatus === "approved"
                ? {
                    start_date: updateData.start_date,
                    end_date: updateData.end_date,
                  }
                : {}),
            }
          : sub
      )
    );

    await fetchData();

    return true;

  } catch (error) {
    console.error(
      "Error updating subscription status:",
      error
    );

    alert(
      "Cusbooneysiinta xaaladda way guuldareysatay."
    );

    return false;

  } finally {
    setProcessingSubscriptionId(null);
  }
};

  const handleAddOrUpdatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const amountNum = parseFloat(newPlan.amount);
      if (isNaN(amountNum) || amountNum < 0) {
        alert(currentLang.errorAmount);
        setIsSubmitting(false);
        return;
      }

      if (!newPlan.plan_name.trim()) {
        alert(currentLang.errorName);
        setIsSubmitting(false);
        return;
      }

      // Xakamayn: Hubi inaan la gelin laba qorshe oo bilaash ah (0 ETB)
      if (amountNum === 0) {
        const existingFreePlan = plans.find(p => p.amount === 0 && p.id !== editingPlanId);
        if (existingFreePlan) {
          alert(currentLang.freePlanLimitError);
          setIsSubmitting(false);
          return;
        }
      }

      const planData = {
        plan_name: newPlan.plan_name.trim(),
        amount: amountNum,
        description: newPlan.description.trim() || null,
        is_active: true,
      };

      let data, error;

      if (editingPlanId) {
        ({ data, error } = await supabase
          .from("system_subscription_plans")
          .update(planData)
          .eq('id', editingPlanId)
          .select());
      } else {
        ({ data, error } = await supabase
          .from("system_subscription_plans")
          .insert([planData])
          .select());
      }

      if (error) throw error;

      if (data) {
        if (editingPlanId) {
          setPlans(prev => prev.map(p => p.id === editingPlanId ? data[0] : p));
        } else {
          setPlans(prev => [...prev, data[0]]);
        }
      }
      
      closeModal();
    } catch (error: any) {
      console.error("Error saving plan:", error);
      if (error.code === '23505') {
        alert(currentLang.duplicateError);
      } else {
        alert(currentLang.errorSave);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditPlan = (plan: SystemPlan) => {
    setEditingPlanId(plan.id);
    setNewPlan({
      plan_name: plan.plan_name,
      amount: plan.amount.toString(),
      description: plan.description || ""
    });
    setIsModalOpen(true);
  };

  const handleTogglePlan = async (
  id: string,
  currentStatus: boolean
) => {
  try {
    const { error } = await supabase
      .from("system_subscription_plans")
      .update({
        is_active: !currentStatus,
      })
      .eq("id", id);

    if (error) throw error;

    setPlans(prev =>
      prev.map(plan =>
        plan.id === id
          ? { ...plan, is_active: !currentStatus }
          : plan
      )
    );
  } catch (error) {
    console.error("Error toggling plan:", error);
    alert("Failed to update plan status.");
  }
};

  const handleDeletePlan = async (id: string, planName: string) => {
    if (!window.confirm(`${currentLang.confirmDelete} "${planName}"?`)) return;

    try {
      const { error } = await supabase
        .from("system_subscription_plans")
        .delete()
        .eq('id', id);

      if (error) throw error;

      setPlans(prev => prev.filter(plan => plan.id !== id));
    } catch (error: any) {
      console.error("Error deleting plan:", error);
      if (error.code === '23503') {
        alert(currentLang.errorDelete);
      } else {
        alert("Tirtiridii wuu guuldareystay.");
      }
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setNewPlan({ plan_name: "", amount: "", description: "" });
    setEditingPlanId(null);
  };

  const cardBg = darkMode ? 'bg-slate-900/50' : 'bg-white/80';
  const borderColor = darkMode ? 'border-slate-800' : 'border-slate-200';
  const inputStyle = `w-full border rounded-xl px-4 py-3 text-sm bg-transparent transition ${borderColor} ${darkMode ? 'focus:border-emerald-500 text-white' : 'focus:border-emerald-600 text-slate-900'}`;

  const filteredSubscriptions = useMemo(() => {
    return activeSubscriptions.filter(sub => {
      const matchesSearch = searchTerm === '' || 
        sub.businesses?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.businesses?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.plan_name?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [activeSubscriptions, searchTerm, statusFilter]);

  return (
       <div className={`relative min-h-screen p-6 md:p-8 transition-colors duration-300 overflow-hidden font-sans ${
      darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
    }`}>
      
      {/* Background Ambient Layers with Enhanced Emerald Glowing Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && (
          <>
            {/* Primary Intense Glowing Orb (Emerald) */}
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
            {/* Secondary Accent Neon Glow (Emerald & Violet/Blue balance) */}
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

      <div className="relative z-10 space-y-8 max-w-7xl mx-auto">
        {/* Header */}
        <header className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 backdrop-blur-xl border p-6 rounded-2xl shadow-xl ${cardBg} ${borderColor}`}>
          <div>
            <div className="flex items-center gap-2 text-emerald-500 text-xs font-semibold tracking-wider uppercase mb-1">
              <Sparkles size={14} /> {currentLang.platformConfig}
            </div>
            <h1 className={`text-3xl font-black tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              {currentLang.title}
            </h1>
            <p className='text-slate-500 mt-1 text-sm max-w-md'>{currentLang.subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={fetchData}
              disabled={loading}
              className={`p-3 rounded-xl border transition-all ${darkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-slate-200 hover:bg-slate-100 text-slate-700'}`}
              title={currentLang.refresh}
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 text-white text-sm font-semibold shadow-lg shadow-emerald-500/20 transition-all"
            >
              <Plus size={18} /> {currentLang.addOffer}
            </button>
          </div>
        </header>

        {/* Super Admin Statistics */}
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

  {/* Total Plans */}
  <div className={`relative overflow-hidden rounded-2xl border p-5 backdrop-blur-xl ${cardBg} ${borderColor}`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {currentLang.totalPlans}
        </p>

        <h3 className={`mt-2 text-3xl font-black ${
          darkMode ? "text-white" : "text-slate-900"
        }`}>
          {stats.totalPlans}
        </h3>

        <p className="mt-1 text-xs text-emerald-500">
          {stats.activePlans} {currentLang.activePlans}
        </p>
      </div>

      <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500">
        <Layers size={22} />
      </div>
    </div>
  </div>


  {/* Total Subscriptions */}
  <div className={`relative overflow-hidden rounded-2xl border p-5 backdrop-blur-xl ${cardBg} ${borderColor}`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {currentLang.subscriptions}
        </p>

        <h3 className={`mt-2 text-3xl font-black ${
          darkMode ? "text-white" : "text-slate-900"
        }`}>
          {stats.totalSubscriptions}
        </h3>

        <p className="mt-1 text-xs text-amber-500">
          {stats.pendingSubscriptions} {currentLang.pending}
        </p>
      </div>

      <div className="p-3 rounded-xl bg-amber-500/10 text-amber-500">
        <Building2 size={22} />
      </div>
    </div>
  </div>


  {/* Approved */}
  <div className={`relative overflow-hidden rounded-2xl border p-5 backdrop-blur-xl ${cardBg} ${borderColor}`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {currentLang.approved}
        </p>

        <h3 className={`mt-2 text-3xl font-black ${
          darkMode ? "text-white" : "text-slate-900"
        }`}>
          {stats.approvedSubscriptions}
        </h3>

        <p className="mt-1 text-xs text-rose-500">
          {stats.rejectedSubscriptions} {currentLang.rejected}
        </p>
      </div>

      <div className="p-3 rounded-xl bg-green-500/10 text-green-500">
        <CheckCircle2 size={22} />
      </div>
    </div>
  </div>


  {/* Revenue */}
  <div className={`relative overflow-hidden rounded-2xl border p-5 backdrop-blur-xl ${cardBg} ${borderColor}`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {currentLang.revenue}
        </p>

        <h3 className={`mt-2 text-2xl font-black ${
          darkMode ? "text-white" : "text-slate-900"
        }`}>
          {stats.totalRevenue.toLocaleString()} ETB
        </h3>

        <p className="mt-1 text-xs text-emerald-500">
          {stats.approvedSubscriptions} {currentLang.approved}
        </p>
      </div>

      <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500">
        <Sparkles size={22} />
      </div>
    </div>
  </div>

</div>

        {/* Tab Switcher */}
        <div className="flex gap-2 border-b border-slate-700/30 pb-2">
          <button
            onClick={() => setActiveTab('plans')}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'plans' 
                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20' 
                : darkMode ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {currentLang.plansTab}
          </button>
          <button
            onClick={() => setActiveTab('subscriptions')}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'subscriptions' 
                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20' 
                : darkMode ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {currentLang.subsTab}
          </button>
        </div>

        {/* Tab Content: Plans */}
        {activeTab === 'plans' && (
          loading ? (
            <div className="flex justify-center py-20"><Loader2 size={40} className="animate-spin text-emerald-500" /></div>
          ) : plans.length === 0 ? (
            <div className={`text-center py-20 px-6 rounded-2xl border-2 border-dashed ${borderColor}`}>
              <Layers size={50} className='mx-auto text-slate-400 mb-4' />
              <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{currentLang.noPlans}</h3>
              <p className="text-slate-400 mt-2 mb-6">{currentLang.noPlansDesc}</p>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold mx-auto"
              >
                <Plus size={18} /> {currentLang.addFirst}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plans.map((plan) => (
                <div key={plan.id} className={`backdrop-blur-xl border p-6 rounded-2xl shadow-lg flex flex-col justify-between transition-all ${cardBg} ${borderColor}`}>
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className={`p-3 rounded-xl ${darkMode ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                        <Layers size={22} />
                      </span>
                      <span className="text-3xl font-black text-emerald-500">
                        {plan.amount === 0 ? "FREE" : plan.amount.toLocaleString()} <span className='text-lg font-semibold'>{plan.amount === 0 ? "" : "ETB"}</span> <span className='text-xs font-normal text-slate-400'>{currentLang.perMonth}</span>
                      </span>
                    </div>
                    <h3 className={`text-xl font-bold mb-2 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                      {plan.plan_name}
                    </h3>
                    <div className="flex items-center gap-2 mb-4">
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
      plan.is_active
        ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
        : "bg-slate-500/10 text-slate-400 border border-slate-500/20"
    }`}
  >
    <span
      className={`w-1.5 h-1.5 rounded-full ${
        plan.is_active ? "bg-emerald-500" : "bg-slate-500"
      }`}
    />

    {plan.is_active ? currentLang.active : currentLang.inactive}
  </span>
</div>
                    <p className="text-sm text-slate-400 mb-6 min-h-[40px]">{plan.description || currentLang.noDesc}</p>
                  </div>
                  
                  <div className={`flex gap-3 mt-auto pt-4 border-t ${borderColor}`}>
                      <button
                    onClick={() => handleTogglePlan(plan.id, plan.is_active)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    plan.is_active
                    ? "bg-amber-500/10 text-amber-500 hover:bg-amber-500 hover:text-white"
                    : "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white"
                      }`}
                     >
                    {plan.is_active? currentLang.disable: currentLang.activate}
                   </button>
                    <button 
                      onClick={() => handleEditPlan(plan)}
                      className={`flex-1 py-2.5 rounded-xl border text-sm font-semibold transition-all flex items-center justify-center gap-2 ${darkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300' : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-700'}`}
                    >
                      <Edit2 size={16} /> {currentLang.edit}
                    </button>
                    <button 
                      onClick={() => handleDeletePlan(plan.id, plan.plan_name)}
                      className="p-2.5 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-500 transition-all"
                      title={currentLang.deleteTitle}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* Tab Content: Business Subscriptions Management */}
        {activeTab === 'subscriptions' && (
          loading ? (
            <div className="flex justify-center py-20"><Loader2 size={40} className="animate-spin text-emerald-500" /></div>
          ) : activeSubscriptions.length === 0 ? (
            <div className={`text-center py-20 px-6 rounded-2xl border-2 border-dashed ${borderColor}`}>
              <Building2 size={50} className='mx-auto text-slate-400 mb-4' />
              <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{currentLang.noSubs}</h3>
            </div>
          ) : (
            <div className={`border rounded-2xl overflow-hidden backdrop-blur-md ${cardBg} ${borderColor}`}>
              <div className="overflow-x-auto">
                <div className={`flex flex-col md:flex-row gap-3 p-4 border rounded-2xl ${cardBg} ${borderColor}`}>
 <input
  type="text"
  value={searchTerm}
  onChange={(e) => setSearchTerm(e.target.value)}
  placeholder="Search business or plan..."
  className={inputStyle}
/>

  <select
  value={statusFilter}
  onChange={(e) => setStatusFilter(e.target.value)}
  className={inputStyle}
>
    <option value="all">All Status</option>
    <option value="pending">Pending</option>
    <option value="approved">Approved</option>
    <option value="rejected">Rejected</option>
  </select>
</div>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={`border-b text-xs font-semibold uppercase tracking-wider ${darkMode ? 'border-slate-800 bg-slate-950/50 text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
                      <th className="py-4 px-6">{currentLang.business}</th>
                      <th className="py-4 px-6">{currentLang.planName}</th>
                      <th className="py-4 px-6">{currentLang.amount}</th>
                      <th className="py-4 px-6">{currentLang.status}</th>
                      <th className="py-4 px-6">{currentLang.startDate}</th>
                      <th className="py-4 px-6">End Date</th>
                      <th className="py-4 px-6 text-right">{currentLang.actions}</th>
                    </tr>
                  </thead>
                 <tbody
  className={`divide-y text-sm ${
    darkMode ? "divide-slate-800/60" : "divide-slate-200"
  }`}
>
  {filteredSubscriptions.length === 0 ? (
    <tr>
      <td
        colSpan={7}
        className="py-16 px-6 text-center"
      >
        <div className="flex flex-col items-center justify-center">
          <Building2
            size={42}
            className="text-slate-400 mb-3"
          />

          <h3
            className={`text-base font-semibold ${
              darkMode ? "text-white" : "text-slate-900"
            }`}
          >
            No subscriptions found
          </h3>

          <p className="text-sm text-slate-400 mt-1">
            No subscriptions match your search or selected status.
          </p>

          <button
            onClick={() => {
              setSearchTerm("");
              setStatusFilter("all");
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white text-sm font-semibold transition"
          >
            Clear Filters
          </button>
        </div>
      </td>
    </tr>
  ) : (
    filteredSubscriptions.map((sub) => (
      <tr
        key={sub.id}
        className={`transition-colors ${
          darkMode
            ? "hover:bg-slate-800/20"
            : "hover:bg-slate-50"
        }`}
      >
        <td className="py-4 px-6 font-medium">
          <div
            className={`font-semibold ${
              darkMode ? "text-white" : "text-slate-900"
            }`}
          >
            {sub.businesses?.name || "Unknown Business"}
          </div>

          <div className="text-xs text-slate-400">
            {sub.businesses?.email}
          </div>
        </td>

        <td className="py-4 px-6">
          <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
            {sub.plan_name}
          </span>
        </td>

        <td className="py-4 px-6 font-semibold">
          {sub.amount === 0
            ? "FREE"
            : `${sub.amount.toLocaleString()} ETB`}
        </td>

        <td className="py-4 px-6">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
              sub.status === "approved"
                ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                : sub.status === "pending"
                ? "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
            }`}
          >
            {sub.status === "approved" && (
              <CheckCircle2 size={12} />
            )}

            {sub.status === "pending" && (
              <AlertCircle size={12} />
            )}

            {sub.status}
          </span>
        </td>

        <td className="py-4 px-6 text-xs text-slate-400">
          {new Date(sub.start_date).toLocaleDateString()}
        </td>

        <td className="py-4 px-6 text-xs text-slate-400">
          {sub.end_date
            ? new Date(sub.end_date).toLocaleDateString()
            : "—"}
        </td>

        <td className="py-4 px-6 text-right">
          <div className="flex items-center justify-end gap-2">

       {/* APPROVE */}
{sub.status === "pending" && (
  <button
    onClick={() => openConfirmationModal(sub, "approved")}
    disabled={processingSubscriptionId === sub.id}
    className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500 hover:text-white text-emerald-500 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
  >
    <CheckCircle2 size={13} />
    {currentLang.approve}
  </button>
)}

{/* REJECT */}
{sub.status === "pending" && (
  <button
    onClick={() => openConfirmationModal(sub, "rejected")}
    disabled={processingSubscriptionId === sub.id}
    className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-500 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
  >
    <AlertCircle size={13} />
    {currentLang.reject}
  </button>
)}
          </div>
        </td>
      </tr>
    ))
  )}
</tbody>
                </table>
              </div>
            </div>
          )
        )}
      </div>

      {/* Modal for Plans */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className={`w-full max-w-md p-6 rounded-2xl shadow-2xl border ${darkMode ? 'bg-slate-900 border-emerald-500/30 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/50 mb-4">
              <h3 className="text-lg font-bold">{editingPlanId ? currentLang.editOffer : currentLang.addOfferModal}</h3>
              <button onClick={closeModal}><X size={20} /></button>
            </div>
            <form onSubmit={handleAddOrUpdatePlan} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase mb-1 text-slate-400">{currentLang.planName}</label>
                <input 
                  type="text" 
                  required 
                  value={newPlan.plan_name} 
                  onChange={e => setNewPlan({...newPlan, plan_name: e.target.value})} 
                  className={inputStyle}
                  placeholder="e.g. Free Trial or Gold Plan"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase mb-1 text-slate-400">{currentLang.amountLabel}</label>
                <input 
                  type="number" 
                  required 
                  min="0"
                  step="any"
                  value={newPlan.amount} 
                  onChange={e => setNewPlan({...newPlan, amount: e.target.value})} 
                  className={inputStyle}
                  placeholder="e.g. 0 for Free Plan or 1500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase mb-1 text-slate-400">{currentLang.descLabel}</label>
                <textarea 
                  value={newPlan.description} 
                  onChange={e => setNewPlan({...newPlan, description: e.target.value})} 
                  className={inputStyle}
                  rows={3}
                  placeholder="Short description..."
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-700/50">
                <button type="button" onClick={closeModal} className="px-4 py-2 rounded-xl border text-sm">{currentLang.cancel}</button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold flex items-center gap-2"
                >
                  {isSubmitting && <Loader2 size={16} className="animate-spin" />}
                  {editingPlanId ? currentLang.updatePlan : currentLang.savePlan}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Subscription Confirmation Modal */}
{confirmationModal.open &&
  confirmationModal.subscription &&
  confirmationModal.action && (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={closeConfirmationModal}
    >
      <div
        className={`w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden ${
          darkMode
            ? "bg-slate-900 border-slate-700"
            : "bg-white border-slate-200"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-6">
          <div className="flex items-start gap-4">
            
            {/* Icon */}
            <div
              className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${
                confirmationModal.action === "approved"
                  ? "bg-emerald-500/10 text-emerald-500"
                  : "bg-rose-500/10 text-rose-500"
              }`}
            >
              {confirmationModal.action === "approved" ? (
                <CheckCircle2 size={25} />
              ) : (
                <AlertCircle size={25} />
              )}
            </div>

            {/* Title */}
            <div className="flex-1">
              <h3
                className={`text-lg font-bold ${
                  darkMode
                    ? "text-white"
                    : "text-slate-900"
                }`}
              >
                {confirmationModal.action === "approved"
                  ? "Approve Subscription?"
                  : "Reject Subscription?"}
              </h3>

              <p className="text-sm text-slate-400 mt-1">
                Please confirm this action before continuing.
              </p>
            </div>

            {/* Close */}
            <button
              onClick={closeConfirmationModal}
              disabled={!!processingSubscriptionId}
              className={`p-2 rounded-lg transition ${
                darkMode
                  ? "hover:bg-slate-800 text-slate-400"
                  : "hover:bg-slate-100 text-slate-500"
              } disabled:opacity-50`}
            >
              <X size={18} />
            </button>
          </div>

          {/* Business Information */}
          <div
            className={`mt-6 p-4 rounded-xl border ${
              darkMode
                ? "bg-slate-950/50 border-slate-800"
                : "bg-slate-50 border-slate-200"
            }`}
          >
            <p className="text-xs uppercase tracking-wider font-semibold text-slate-400">
              Business
            </p>

            <p
              className={`mt-1 font-bold ${
                darkMode
                  ? "text-white"
                  : "text-slate-900"
              }`}
            >
              {confirmationModal.subscription.businesses?.name ||
                "Unknown Business"}
            </p>

            <p className="text-xs text-slate-400 mt-1">
              {confirmationModal.subscription.businesses?.email}
            </p>

            <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-800/50">
              <div>
                <p className="text-xs text-slate-400">
                  Plan
                </p>
                <p className="text-sm font-semibold mt-1">
                  {confirmationModal.subscription.plan_name}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-slate-400">
                  Amount
                </p>
                <p className="text-sm font-bold text-emerald-500 mt-1">
                  {confirmationModal.subscription.amount === 0
                    ? "FREE"
                    : `${confirmationModal.subscription.amount.toLocaleString()} ETB`}
                </p>
              </div>
            </div>
          </div>

          {/* Warning */}
          <div
            className={`mt-4 p-3 rounded-xl text-xs ${
              confirmationModal.action === "approved"
                ? "bg-emerald-500/10 text-emerald-500"
                : "bg-rose-500/10 text-rose-500"
            }`}
          >
            {confirmationModal.action === "approved"
              ? "Approving this subscription will activate the business plan for one month."
              : "Rejecting this subscription will prevent it from becoming active."}
          </div>
        </div>

        {/* Footer */}
        <div
          className={`px-6 py-4 border-t flex items-center justify-end gap-3 ${
            darkMode
              ? "border-slate-800 bg-slate-950/30"
              : "border-slate-200 bg-slate-50/50"
          }`}
        >
          <button
            type="button"
            onClick={closeConfirmationModal}
            disabled={!!processingSubscriptionId}
            className={`px-4 py-2.5 rounded-xl border text-sm font-semibold transition ${
              darkMode
                ? "border-slate-700 text-slate-300 hover:bg-slate-800"
                : "border-slate-200 text-slate-700 hover:bg-white"
            } disabled:opacity-50`}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!!processingSubscriptionId}
            onClick={async () => {
  if (
    !confirmationModal.subscription ||
    !confirmationModal.action
  ) {
    return;
  }

  const success =
    await handleUpdateSubscriptionStatus(
      confirmationModal.subscription.id,
      confirmationModal.action
    );

  if (success) {
    setConfirmationModal({
      open: false,
      subscription: null,
      action: null,
    });
  }
}}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center gap-2 transition disabled:opacity-60 ${
              confirmationModal.action === "approved"
                ? "bg-emerald-500 hover:bg-emerald-600"
                : "bg-rose-500 hover:bg-rose-600"
            }`}
          >
            {processingSubscriptionId ? (
              <>
                <Loader2
                  size={15}
                  className="animate-spin"
                />
                Processing...
              </>
            ) : confirmationModal.action === "approved" ? (
              <>
                <CheckCircle2 size={15} />
                Confirm Approval
              </>
            ) : (
              <>
                <AlertCircle size={15} />
                Confirm Rejection
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )}
    </div>
  );
};

export default Plans;
import React, { useState, useEffect } from "react";
import { Sparkles, RefreshCw, CreditCard, Building2, CheckCircle2 } from "lucide-react";
import { useApp } from "../../contexts/appContext";
import { supabase } from "../../lib/supabase";

interface BillingRow {
  id: number;
  plan_name: string;
  amount: number;
  status: string;
  payment_method: string;
  created_at: string;
  businesses?: {
    name: string;
    email: string;
  };
}

export const Billing: React.FC = () => {
  const { darkMode } = useApp();
  const [loading, setLoading] = useState(false);
  const [billings, setBillings] = useState<BillingRow[]>([]);

  const fetchBillings = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*, businesses!subscriptions_business_id_fkey(name, email)')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching billings:', error.message);
    }

    if (data) {
      setBillings(data as BillingRow[]);
    }
    setLoading(false);
  };

  useEffect(() => { 
    fetchBillings(); 
  }, []);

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

      {/* Content Container */}
      <div className="relative z-10 space-y-6 max-w-7xl mx-auto">
        <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 backdrop-blur-xl border p-6 rounded-2xl shadow-2xl ${
          darkMode ? 'bg-slate-900/60 border-emerald-500/20' : 'bg-white/80 border-emerald-500/30'
        }`}>
          <div>
            <div className="flex items-center gap-2 text-emerald-500 text-xs font-semibold tracking-wider uppercase mb-1">
              <Sparkles size={14} /> Financial Transactions
            </div>
            <h1 className={`text-2xl font-black tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              Billing & Payments
            </h1>
          </div>
          <button 
            onClick={fetchBillings} 
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm transition-all ${
              darkMode ? 'border-emerald-500/30 hover:bg-emerald-500/10 text-emerald-400' : 'border-emerald-500/30 hover:bg-emerald-50 text-emerald-700'
            }`}
          >
            <RefreshCw size={15} className={loading ? "animate-spin text-emerald-500" : ""} /> Refresh
          </button>
        </div>

        <div className={`backdrop-blur-xl border rounded-2xl overflow-hidden shadow-2xl ${
          darkMode ? 'bg-slate-900/50 border-emerald-500/15' : 'bg-white/80 border-emerald-500/20'
        }`}>
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className={`border-b text-xs font-semibold uppercase ${darkMode ? 'border-slate-800 bg-slate-950/40 text-slate-400' : 'border-slate-200 bg-slate-100 text-slate-600'}`}>
                <th className="py-4 px-6">Business Name</th>
                <th className="py-4 px-6">Plan</th>
                <th className="py-4 px-6">Amount</th>
                <th className="py-4 px-6">Method</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6">Date</th>
              </tr>
            </thead>
            <tbody className={`divide-y text-sm ${darkMode ? 'divide-slate-800/60' : 'divide-slate-200'}`}>
              {billings.length > 0 ? billings.map(bill => (
                <tr key={bill.id} className={`transition-colors ${darkMode ? 'hover:bg-slate-800/30' : 'hover:bg-slate-50'}`}>
                  <td className="py-4 px-6 font-semibold flex items-center gap-2">
                    <Building2 size={16} className="text-emerald-500" />
                    <div>
                      <div>{bill.businesses?.name || "Unknown Business"}</div>
                      <div className={`text-xs font-normal ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        {bill.businesses?.email || ""}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">{bill.plan_name}</td>
                  <td className="py-4 px-6 text-emerald-500 font-bold">{bill.amount} ETB</td>
                  <td className="py-4 px-6 text-xs flex items-center gap-1.5 pt-5">
                    <CreditCard size={14} className="text-slate-400" />
                    {bill.payment_method || "N/A"}
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs border ${
                      bill.status === 'approved' 
                        ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30' 
                        : 'bg-amber-500/15 text-amber-500 border-amber-500/30'
                    }`}>
                      <CheckCircle2 size={12} /> {bill.status}
                    </span>
                  </td>
                  <td className={`py-4 px-6 text-xs ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {bill.created_at ? new Date(bill.created_at).toLocaleDateString() : 'N/A'}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    {loading ? "Loading billing records..." : "No billing records found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Billing;
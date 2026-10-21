import React, { useState, useEffect } from "react";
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
  Plus
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useApp } from "../../contexts/appContext";

export default function AllBusinesses() {
  // Laga soo wada qaaday useApp hook-ga (darkMode iyo language labadaba)
  const { darkMode, language } = useApp();

  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Turjumaadaha ku xidhan luuqadda App-ka (Soomaali, Amharic, ama English)
  const t = {
    title: language === 'Soomaali' ? 'Dhammaan Ganacsiyada' : language === 'Amharic' ? 'ሁሉም ንግዶች' : 'All Businesses',
    subtitle: language === 'Soomaali' ? 'Kormeero oo maamul dhammaan ganacsiyada ku diiwaangashan platform-ka.' : language === 'Amharic' ? 'በፕላትፎርሙ ላይ የተመዝገቡትን ሁሉንም ንግዶች ይቆጣጠሩ እና ያስተዳድሩ።' : 'Manage and monitor all registered businesses on the platform.',
    searchPlaceholder: language === 'Soomaali' ? 'Ku raadi magaca ganacsiga ama email-ka...' : language === 'Amharic' ? 'በንግድ ስም ወይም በኢሜል ይፈልጉ...' : 'Search by business name or email...',
    addBusiness: language === 'Soomaali' ? 'Ku Dar Ganacsi Cusub' : language === 'Amharic' ? 'አዲስ ንግድ ጨምር' : 'Add New Business',
    noData: language === 'Soomaali' ? 'Wax ganacsi ah lama helin' : language === 'Amharic' ? 'ምንም ንግዶች አልተገኙም' : 'No businesses found',
    loadingText: language === 'Soomaali' ? 'Soo xirashada xogta database-ka...' : language === 'Amharic' ? 'የመረጃ ቋቱን በመጫን ላይ...' : 'Loading database records...',
    actions: language === 'Soomaali' ? 'Tallaabooyinka' : language === 'Amharic' ? 'ድርጊቶች' : 'Actions',
    status: language === 'Soomaali' ? 'Xaaladda' : language === 'Amharic' ? 'ሁኔታ' : 'Status',
    plan: language === 'Soomaali' ? 'Qorshaha' : language === 'Amharic' ? 'እቅድ' : 'Subscription Plan',
    type: language === 'Soomaali' ? 'Nooca' : language === 'Amharic' ? 'አይነት' : 'Type',
  };

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const fetchBusinesses = async () => {
    try {
      setLoading(true);
      // Waxaa laga saaray wax kasta oo xannibayay si ay u soo wada saarto dhammaan ganacsiyada
      const { data, error } = await supabase
        .from('businesses')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBusinesses(data || []);
    } catch (error) {
      console.error('Error fetching businesses:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredBusinesses = businesses.filter((b) => {
    const matchesSearch = b.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          b.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (b.phone && b.phone.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === "All" || b.status?.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <div className={`relative min-h-screen p-3 sm:p-6 md:p-8 transition-colors duration-300 overflow-x-hidden font-sans ${
      darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
    }`}>
      
      {/* Background Ambient Layers (Dynamic based on darkMode) */}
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

      {/* Main Content Wrapper */}
      <div className="relative z-10 space-y-6">
        
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Building2 className="w-7 h-7 text-emerald-500" />
              {t.title}
            </h1>
            <p className={`text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              {t.subtitle}
            </p>
          </div>
          <div>
            <button 
              onClick={() => alert("Feature-ka lagu darayo ganacsiga cusub wuu furmi doonaa")}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm rounded-xl transition-colors shadow-lg shadow-emerald-900/20"
            >
              <Plus className="w-4 h-4" />
              {t.addBusiness}
            </button>
          </div>
        </div>

        {/* Filters & Search Bar */}
        <div className={`flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl border backdrop-blur-md ${
          darkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white/80 border-slate-200 shadow-sm'
        }`}>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full border rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-emerald-500 transition-colors ${
                darkMode ? 'bg-slate-950/80 border-slate-800 text-slate-200 placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400'
              }`}
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            {["All", "Active", "Suspended", "Expired"].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                  statusFilter === status
                    ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                    : darkMode ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Businesses Table */}
        <div className={`border rounded-2xl overflow-hidden backdrop-blur-md ${
          darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white/70 border-slate-200 shadow-xl'
        }`}>
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
              <p className="text-sm">{t.loadingText}</p>
            </div>
          ) : filteredBusinesses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-3">
              <Store className="w-12 h-12 stroke-1 text-slate-400" />
              <p className="text-base font-medium">{t.noData}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className={`border-b text-xs font-semibold uppercase tracking-wider ${
                    darkMode ? 'border-slate-800 bg-slate-950/50 text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}>
                    <th className="py-4 px-6">Business Name</th>
                    <th className="py-4 px-6">{t.type}</th>
                    <th className="py-4 px-6">Contact Info</th>
                    <th className="py-4 px-6">{t.status}</th>
                    <th className="py-4 px-6">{t.plan}</th>
                    <th className="py-4 px-6">Joined Date</th>
                    <th className="py-4 px-6 text-right">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className={`divide-y text-sm ${darkMode ? 'divide-slate-800/60' : 'divide-slate-200'}`}>
                  {filteredBusinesses.map((business) => (
                    <tr key={business.id} className={`transition-colors ${darkMode ? 'hover:bg-slate-800/20' : 'hover:bg-slate-50'}`}>
                      <td className="py-4 px-6 font-medium">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 shrink-0">
                            <Store className="w-4 h-4" />
                          </div>
                          <div>
                            <div className={`font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{business.name}</div>
                            <div className="text-xs text-slate-400 font-mono">@{business.slug || 'business'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium capitalize border ${
                          darkMode ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          {business.business_type || 'General'}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className={`text-xs ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>{business.email || 'N/A'}</div>
                        {business.phone && (
                          <div className="text-xs text-slate-400 mt-0.5">{business.phone}</div>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                            business.status === "active"
                              ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                              : business.status === "suspended"
                              ? "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                              : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                          }`}
                        >
                          {business.status === "active" && <CheckCircle2 className="w-3 h-3" />}
                          {business.status === "suspended" && <AlertCircle className="w-3 h-3" />}
                          {business.status === "expired" && <XCircle className="w-3 h-3" />}
                          {business.status || 'Active'}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 capitalize">
                          {business.subscription_plan || 'Standard'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-xs text-slate-400">
                        {business.created_at ? new Date(business.created_at).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => alert(`Viewing details for: ${business.name}`)}
                            className={`p-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-slate-200' : 'hover:bg-slate-100 text-slate-600 hover:text-slate-900'}`}
                            title="View Details"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => alert(`More options for: ${business.name}`)}
                            className={`p-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-slate-200' : 'hover:bg-slate-100 text-slate-600 hover:text-slate-900'}`}
                            title="More Options"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
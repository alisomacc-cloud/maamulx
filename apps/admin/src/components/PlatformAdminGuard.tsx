import { Navigate, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function PlatformAdminGuard({ children, darkMode = true }) {
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    async function checkAdmin() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setAllowed(false);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("users")
        .select(`
          id,
          name,
          is_super_admin,
          roles(
            id,
            name
          )
        `)
        .eq("id", user.id)
        .single();

      console.log("ADMIN DATA:", data);
      console.log("ADMIN ERROR:", error);

      if (error || !data) {
        setAllowed(false);
      } else if (data.is_super_admin === true) {
        setAllowed(true);
      } else {
        setAllowed(false);
      }

      setLoading(false);
    }

    checkAdmin();
  }, []);

  if (loading) {
    return (
      <div className={`relative min-h-screen flex items-center justify-center font-sans ${darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'}`}>
        <div className="flex flex-col items-center gap-4 z-10">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium tracking-wide animate-pulse">Checking permissions...</p>
        </div>
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className={`relative min-h-screen p-6 md:p-8 flex items-center justify-center transition-colors duration-300 overflow-hidden font-sans ${
        darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
      }`}>
        
        {/* Background Ambient Layers with Enhanced Emerald Glowing Effects */}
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

          <svg className="w-full h-full absolute inset-0" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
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

        {/* Access Denied Card Content */}
        <div className={`relative z-10 max-w-lg w-full p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl flex flex-col items-center text-center transition-all ${
          darkMode ? 'bg-slate-900/70 border-slate-700/50 shadow-emerald-950/20' : 'bg-white/70 border-white/40 shadow-slate-200/50'
        }`}>
          
          {/* Main Icon */}
          <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mb-6 text-red-500 shadow-lg shadow-red-500/10">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 5.636l-12.728 12.728M5.636 5.636l12.728 12.728" />
            </svg>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight mb-3 text-red-500">
            Access Denied
          </h1>

          {/* Fariinta oo ku qoran sedexda luqaad */}
          <div className="space-y-1.5 mb-8 opacity-90">
            <p className="font-semibold text-base">Laguuma Ogola Inaad horay Usocotid. Fadlan ku noqo bogaggii Hore ama u soco qaybaha kale.</p>
            <p className="italic text-xs opacity-75">You are not allowed to proceed further. Please return to the previous pages or navigate to other sections.</p>
            <p className="font-medium text-xs opacity-75">ከዚህ በላይ መቀጠል አይፈቀድልዎትም። እባክዎ ወደ ቀድሞዎቹ ገጾች ይመለሱ ወይም ወደ ሌሎች ክፍሎች ይሂዱ።</p>
          </div>

          {/* Sadexda Badhan */}
          <div className="w-full flex flex-col gap-3">
            
            {/* Badhanka Dheer - Dib u Noqo */}
            <button
              onClick={() => navigate(-1)}
              className="w-full py-3.5 px-5 rounded-2xl font-medium transition-all duration-300 flex items-center justify-center gap-2.5 backdrop-blur-md bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:text-emerald-300 shadow-lg shadow-emerald-950/20 active:scale-[0.98]"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
              </svg>
              <span>Dib u Noqo / Go Back / ተመለስ</span>
            </button>

            {/* Labada badhan ee yaryar */}
            <div className="grid grid-cols-2 gap-3 w-full">
              
              {/* School Button */}
              <button
                onClick={() => navigate('/school')}
                className="py-3 px-4 rounded-2xl font-medium transition-all duration-300 flex items-center justify-center gap-2 backdrop-blur-md bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-400 hover:text-blue-300 shadow-md shadow-blue-950/20 text-sm active:scale-[0.98]"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <span>School Portal</span>
              </button>
              
              {/* Restaurant Button - Spoon & Plate (Fork, Knife & Plate Icon) */}
              <button
                onClick={() => navigate('/restaurant')}
                className="py-3 px-4 rounded-2xl font-medium transition-all duration-300 flex items-center justify-center gap-2 backdrop-blur-md bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 text-orange-400 hover:text-orange-300 shadow-md shadow-orange-950/20 text-sm active:scale-[0.98]"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 4v3m0 0v9a3 3 0 01-3 3H8a3 3 0 01-3-3V7m11 0h2a1 1 0 011 1v2a3 3 0 01-3 3h-1m-7-6H5a1 1 0 00-1 1v2a3 3 0 003 3h1m3-6V3m0 3v3m4-3v6M4 21h16" />
                </svg>
                <span>Restaurant</span>
              </button>

            </div>
          </div>

        </div>
      </div>
    );
  }

  return children;
}
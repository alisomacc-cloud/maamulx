import { supabase } from "../lib/supabase";
import React, { useState, useMemo } from 'react';
import { Mail, Lock, Eye, EyeOff, Sun, Moon, ShieldCheck } from 'lucide-react';
import { useNavigate } from "react-router-dom";


export const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isDark, setIsDark] = useState(true);
  const navigate = useNavigate();

  // Fixed set of floating embers (generated once so they don't reshuffle on re-render)
  const embers = useMemo(
    () =>
      Array.from({ length: 18 }).map((_, i) => ({
        id: i,
        left: Math.random() * 40,
        top: 10 + Math.random() * 30,
        delay: Math.random() * 6,
        duration: 4 + Math.random() * 4,
      })),
    []
  );

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark', !isDark);
  };

const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();

  setLoading(true);
  setError("");

  try {
    // 1. Supabase Auth Login
    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (authError) {
      setError(authError.message);
      return;
    }

    if (!authData.user) {
      setError("User not found.");
      return;
    }


    // 2. Get User Profile
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select(`
        id,
        name,
        status,
        is_super_admin,
        role_id,
        business_id,
        branch_id,
        roles (
          id,
          name
        )
      `)
      .eq("id", authData.user.id)
      .single();


    console.log("PROFILE:", userData);


    if (userError || !userData) {
      await supabase.auth.signOut();
      setError("User profile not found.");
      return;
    }


    // 3. Account Status
    if (userData.status !== "active") {
      await supabase.auth.signOut();
      setError("Account inactive.");
      return;
    }


    // 4. Super Admin Check
    if (!userData.is_super_admin) {
      await supabase.auth.signOut();
      setError("Access denied.");
      return;
    }


    // 5. Save profile
    localStorage.setItem(
      "profile",
      JSON.stringify(userData)
    );


    // 6. Go Dashboard
    navigate("/dashboard", {
      replace: true
    });


  } catch (err) {
    console.error(err);
    setError("Something went wrong.");
  } finally {
    setLoading(false);
  }
};
  return (
    <div
      className={`relative min-h-screen flex items-center justify-center p-4 overflow-hidden transition-colors duration-300 ${
        isDark ? 'bg-[#0A1410] text-white' : 'bg-[#F8FAFC] text-slate-900'
      }`}
    >
      {/* ---------------- Background layer ---------------- */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* dot-grid (dark mode only) */}
        <div
          className="absolute top-0 left-0 w-[160px] h-[260px] transition-opacity duration-500"
          style={{
            opacity: isDark ? 1 : 0,
            backgroundImage: 'radial-gradient(rgba(16,185,129,0.55) 1px, transparent 1.5px)',
            backgroundSize: '15px 15px',
            WebkitMaskImage: 'linear-gradient(140deg, black 0%, transparent 65%)',
            maskImage: 'linear-gradient(140deg, black 0%, transparent 65%)',
          }}
        />

        {/* floating embers (dark mode only) */}
        <div className="absolute inset-0 transition-opacity duration-500" style={{ opacity: isDark ? 1 : 0 }}>
          {embers.map((e) => (
            <span
              key={e.id}
              className="absolute w-[2px] h-[2px] rounded-full"
              style={{
                left: `${e.left}%`,
                top: `${e.top}%`,
                background: '#6ee7b7',
                boxShadow: '0 0 5px 1px rgba(16,185,129,0.7)',
                animation: `ember-drift ${e.duration}s ease-in-out ${e.delay}s infinite`,
              }}
            />
          ))}
        </div>

        {/* diagonal glowing ribbon + mesh threads (dark mode only) */}
        <svg
          className="absolute -left-[8%] -bottom-[10%] w-[125%] h-[62%] transition-opacity duration-500"
          style={{ opacity: isDark ? 1 : 0 }}
          viewBox="0 0 600 340"
          fill="none"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="ribbonGrad1" x1="0" y1="0" x2="600" y2="0">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0" />
              <stop offset="35%" stopColor="#10B981" stopOpacity="0.9" />
              <stop offset="65%" stopColor="#059669" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#064e3b" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="ribbonGrad2" x1="0" y1="0" x2="600" y2="0">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0" />
              <stop offset="45%" stopColor="#34d399" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="ribbonCore" x1="0" y1="0" x2="600" y2="0">
              <stop offset="0%" stopColor="#ecfdf5" stopOpacity="0" />
              <stop offset="30%" stopColor="#d1fae5" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#6ee7b7" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </linearGradient>
            <filter id="ribbonBlur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>

          <path d="M-20 180 C 100 240, 180 60, 300 130 S 500 260, 640 150" stroke="url(#ribbonGrad1)" strokeWidth="30" filter="url(#ribbonBlur)" />
          <path d="M-20 190 C 100 250, 180 70, 300 140 S 500 270, 640 160" stroke="url(#ribbonGrad2)" strokeWidth="11" />
          <path d="M20 205 C 120 245, 175 95, 270 145 S 420 235, 560 165" stroke="url(#ribbonCore)" strokeWidth="3.5" opacity="0.9" />

          <g stroke="#34d399" strokeWidth="1.4" fill="none">
            <path d="M-20 220 C 100 275, 190 110, 300 175 S 500 300, 640 195" opacity="0.55" />
            <path d="M-20 235 C 100 285, 200 130, 300 195 S 500 310, 640 210" opacity="0.48" />
            <path d="M-20 250 C 110 295, 210 150, 300 210 S 500 320, 640 225" opacity="0.42" />
            <path d="M-20 265 C 110 300, 220 170, 300 225 S 500 330, 640 240" opacity="0.36" />
            <path d="M-20 280 C 110 310, 230 190, 300 245 S 510 340, 640 260" opacity="0.3" />
            <path d="M-20 295 C 115 320, 240 210, 300 260 S 520 345, 640 280" opacity="0.24" />
            <path d="M-20 150 C 100 200, 170 40, 300 100 S 490 230, 640 120" opacity="0.36" />
            <path d="M-20 130 C 100 175, 160 20, 300 80 S 480 210, 640 100" opacity="0.3" />
            <path d="M-20 110 C 100 155, 150 5, 300 60 S 470 190, 640 80" opacity="0.22" />
          </g>

          <g fill="#fff">
            <circle cx="60" cy="30" r="1" opacity="0.6" />
            <circle cx="140" cy="65" r="0.8" opacity="0.4" />
            <circle cx="220" cy="20" r="1.1" opacity="0.5" />
            <circle cx="380" cy="45" r="0.9" opacity="0.35" />
            <circle cx="470" cy="15" r="1" opacity="0.5" />
            <circle cx="540" cy="55" r="0.8" opacity="0.4" />
            <circle cx="30" cy="90" r="0.7" opacity="0.3" />
            <circle cx="590" cy="90" r="1" opacity="0.45" />
          </g>
        </svg>

        {/* light-mode corner orbs */}
        <div
          className="absolute rounded-full w-[240px] h-[240px] top-[6%] -left-[7%] transition-opacity duration-500"
          style={{ opacity: isDark ? 0 : 1, background: 'radial-gradient(circle, rgba(16,185,129,0.20) 0%, transparent 72%)' }}
        />
        <div
          className="absolute rounded-full w-[240px] h-[240px] top-[6%] -right-[7%] transition-opacity duration-500"
          style={{ opacity: isDark ? 0 : 1, background: 'radial-gradient(circle, rgba(16,185,129,0.20) 0%, transparent 72%)' }}
        />

        {/* light-mode wave lines */}
        <svg
          className="absolute -left-[5%] -bottom-[8%] w-[115%] h-[55%] transition-opacity duration-500"
          style={{ opacity: isDark ? 0 : 1 }}
          viewBox="0 0 600 300"
          fill="none"
          preserveAspectRatio="none"
        >
          <g stroke="#10B981" fill="none">
            <path d="M-20 220 C 100 260, 200 150, 320 200 S 520 280, 640 210" strokeWidth="1.8" opacity="0.4" />
            <path d="M-20 195 C 110 235, 210 130, 330 180 S 510 255, 640 190" strokeWidth="1.6" opacity="0.34" />
            <path d="M-20 170 C 120 205, 220 110, 340 160 S 500 230, 640 170" strokeWidth="1.4" opacity="0.28" />
            <path d="M-20 145 C 130 180, 230 90, 350 140 S 490 205, 640 150" strokeWidth="1.2" opacity="0.22" />
            <path d="M-20 245 C 100 280, 210 175, 330 220 S 530 300, 640 235" strokeWidth="1.4" opacity="0.26" />
          </g>
        </svg>
      </div>

      {/* Theme Switcher Button */}
      <button
        onClick={toggleTheme}
        className="absolute top-6 right-6 z-20 p-3 rounded-full border border-emerald-800/50 bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-400 transition shadow-md"
      >
        {isDark ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      {/* ---------------- Card ---------------- */}
      <form
        onSubmit={handleLogin}
        className={`relative z-10 w-[400px] p-8 rounded-2xl border transition-all duration-300 ${
          isDark ? 'bg-[#0F1E19] border-emerald-500/35' : 'bg-white border-slate-200 shadow-2xl'
        }`}
        style={
          isDark
            ? {
                boxShadow:
                  '0 0 0 1px rgba(16,185,129,0.15), 0 0 24px rgba(16,185,129,0.25), 0 0 60px rgba(16,185,129,0.15), 0 10px 40px rgba(0,0,0,0.4)',
                animation: 'card-border-pulse 4s ease-in-out infinite',
              }
            : undefined
        }
      >
        {/* Logo & Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center text-[#0A1410] font-black text-2xl shadow-[0_0_20px_rgba(16,185,129,0.4)] mb-3">
            <ShieldCheck size={28} />
          </div>
          <h2 className={`text-xl font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>MaamulX</h2>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Super Admin Control Center</p>
        </div>

        {error && (
          <p className="mb-4 text-xs text-red-500 bg-red-500/10 p-3 rounded-xl border border-red-500/20">{error}</p>
        )}

        <div className="mb-4">
          <label className={`block text-xs font-semibold mb-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-3.5 text-slate-500" size={16} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@maamulx.com"
              className={`w-full pl-10 pr-3 p-3 rounded-xl border text-sm outline-none transition focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                isDark ? 'bg-[#0A1410] border-emerald-900/50 text-white placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
              }`}
              required
            />
          </div>
        </div>

        <div className="mb-4">
          <label className={`block text-xs font-semibold mb-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-3.5 text-slate-500" size={16} />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={`w-full pl-10 pr-10 p-3 rounded-xl border text-sm outline-none transition focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                isDark ? 'bg-[#0A1410] border-emerald-900/50 text-white placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
              }`}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-3.5 text-slate-500 hover:text-emerald-500 transition"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {/* Remember me & Forgot password */}
        <div className="flex items-center justify-between text-xs mb-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-emerald-900 text-emerald-500 focus:ring-emerald-500 bg-transparent"
            />
            <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Remember me</span>
          </label>
          <a href="#forgot" onClick={(e) => e.preventDefault()} className="text-emerald-500 hover:underline">
            Forgot password?
          </a>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-[#0A1410] font-bold rounded-xl text-xs transition-all shadow-[0_0_20px_rgba(16,185,129,0.4)] mb-6"
        >
          {loading ? 'Waa la gelayaa...' : 'Sign In'}
        </button>

        {/* Powered by Footer */}
        <div className="text-center pt-4 border-t border-emerald-500/10">
          <p className={`text-[10px] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            Powered by <span className="text-emerald-500 font-semibold">MaamulX</span>
          </p>
          <p className={`text-[9px] mt-0.5 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>Version 1.0.0</p>
        </div>
      </form>

      {/* keyframes for embers + card glow pulse */}
      <style>{`
        @keyframes ember-drift {
          0%, 100% { transform: translateY(0) translateX(0); opacity: 0.85; }
          50% { transform: translateY(-16px) translateX(5px); opacity: 0.25; }
        }
        @keyframes card-border-pulse {
          0%, 100% { filter: brightness(1); }
          50% { filter: brightness(1.15); }
        }
      `}</style>
    </div>
  );
};
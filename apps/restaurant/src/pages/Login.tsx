import React, { useState, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Sun, Moon } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [loading, setLoading] = useState(false);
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
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      navigate('/');
    } catch (error: any) {
      alert(error.message || 'Khalad ayaa dhacay');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`relative min-h-screen flex items-center justify-center p-4 overflow-hidden transition-colors duration-300 ${
        isDark ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
      }`}
    >
      {/* ---------------- Background layer ---------------- */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* dot-grid (dark mode only) */}
        <div
          className="absolute top-0 left-0 w-[160px] h-[260px] transition-opacity duration-500"
          style={{
            opacity: isDark ? 1 : 0,
            backgroundImage: 'radial-gradient(rgba(249,115,22,0.55) 1px, transparent 1.5px)',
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
                background: '#ffb066',
                boxShadow: '0 0 5px 1px rgba(255,140,50,0.7)',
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
              <stop offset="0%" stopColor="#F97316" stopOpacity="0" />
              <stop offset="35%" stopColor="#F97316" stopOpacity="0.9" />
              <stop offset="65%" stopColor="#EF4444" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#7c1d0a" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="ribbonGrad2" x1="0" y1="0" x2="600" y2="0">
              <stop offset="0%" stopColor="#F97316" stopOpacity="0" />
              <stop offset="45%" stopColor="#fb923c" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="ribbonCore" x1="0" y1="0" x2="600" y2="0">
              <stop offset="0%" stopColor="#fff7ed" stopOpacity="0" />
              <stop offset="30%" stopColor="#ffedd5" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#fdba74" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
            </linearGradient>
            <filter id="ribbonBlur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>

          <path d="M-20 180 C 100 240, 180 60, 300 130 S 500 260, 640 150" stroke="url(#ribbonGrad1)" strokeWidth="30" filter="url(#ribbonBlur)" />
          <path d="M-20 190 C 100 250, 180 70, 300 140 S 500 270, 640 160" stroke="url(#ribbonGrad2)" strokeWidth="11" />
          <path d="M20 205 C 120 245, 175 95, 270 145 S 420 235, 560 165" stroke="url(#ribbonCore)" strokeWidth="3.5" opacity="0.9" />

          <g stroke="#fb923c" strokeWidth="1.4" fill="none">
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
          style={{ opacity: isDark ? 0 : 1, background: 'radial-gradient(circle, rgba(249,115,22,0.20) 0%, transparent 72%)' }}
        />
        <div
          className="absolute rounded-full w-[240px] h-[240px] top-[6%] -right-[7%] transition-opacity duration-500"
          style={{ opacity: isDark ? 0 : 1, background: 'radial-gradient(circle, rgba(249,115,22,0.20) 0%, transparent 72%)' }}
        />

        {/* light-mode wave lines */}
        <svg
          className="absolute -left-[5%] -bottom-[8%] w-[115%] h-[55%] transition-opacity duration-500"
          style={{ opacity: isDark ? 0 : 1 }}
          viewBox="0 0 600 300"
          fill="none"
          preserveAspectRatio="none"
        >
          <g stroke="#F97316" fill="none">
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
        className="absolute top-6 right-6 z-20 p-3 rounded-full border border-slate-700 bg-slate-800/50 hover:bg-slate-800 text-orange-500 transition shadow-md"
      >
        {isDark ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      {/* ---------------- Card ---------------- */}
      <div
        className={`relative z-10 max-w-md w-full rounded-2xl p-8 border transition-all duration-300 ${
          isDark ? 'bg-[#111827] border-orange-500/35' : 'bg-white border-[#E2E8F0] shadow-2xl'
        }`}
        style={
          isDark
            ? {
                boxShadow:
                  '0 0 0 1px rgba(249,115,22,0.15), 0 0 24px rgba(249,115,22,0.25), 0 0 60px rgba(249,115,22,0.15), 0 10px 40px rgba(0,0,0,0.4)',
                animation: 'card-border-pulse 4s ease-in-out infinite',
              }
            : undefined
        }
      >
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 text-white font-black text-3xl shadow-lg shadow-orange-500/30 mb-3">
            M
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Maamul<span className="text-orange-500">X</span></h1>
          <p className={`text-xs mt-1 ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>Restaurant Management Platform</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@restaurant.com"
                className={`w-full pl-11 pr-4 py-3 rounded-xl border text-sm outline-none transition focus:ring-2 focus:ring-[#F97316] ${isDark ? 'bg-[#1F2937] border-[#334155] text-white' : 'bg-slate-50 border-[#E2E8F0] text-slate-900'}`}
              />
            </div>
          </div>

          <div>
            <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full pl-11 pr-11 py-3 rounded-xl border text-sm outline-none transition focus:ring-2 focus:ring-[#F97316] ${isDark ? 'bg-[#1F2937] border-[#334155] text-white' : 'bg-slate-50 border-[#E2E8F0] text-slate-900'}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-slate-400 hover:text-orange-500 transition"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded accent-[#F97316] w-4 h-4"
              />
              <span className={isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}>Remember me</span>
            </label>
            <a href="#forgot" className="text-orange-500 hover:underline font-medium">Forgot password?</a>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3.5 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold rounded-xl shadow-lg shadow-orange-500/20 transition duration-200 text-sm"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center"><div className={`w-full border-t ${isDark ? 'border-[#334155]' : 'border-[#E2E8F0]'}`}></div></div>
          <div className="relative flex justify-center text-xs uppercase"><span className={`px-2 ${isDark ? 'bg-[#111827] text-[#94A3B8]' : 'bg-white text-[#64748B]'}`}>or continue with</span></div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button className={`flex items-center justify-center py-2.5 px-4 rounded-xl border text-xs font-medium transition ${isDark ? 'bg-[#1F2937] border-[#334155] text-slate-200 hover:bg-slate-800' : 'bg-white border-[#E2E8F0] text-slate-700 hover:bg-slate-50'}`}>
            Google
          </button>
          <button className={`flex items-center justify-center py-2.5 px-4 rounded-xl border text-xs font-medium transition ${isDark ? 'bg-[#1F2937] border-[#334155] text-slate-200 hover:bg-slate-800' : 'bg-white border-[#E2E8F0] text-slate-700 hover:bg-slate-50'}`}>
            Microsoft
          </button>
        </div>

        <div className="text-center mt-8 space-y-1">
          <p className={`text-[11px] ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>Powered by <span className="text-orange-500 font-semibold">MaamulX</span></p>
          <p className={`text-[10px] ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>Version 1.0.0</p>
        </div>
      </div>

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
}
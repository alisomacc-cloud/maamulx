import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import softvanceLogo from '../assets/softvancelogo.png';
import { Mail, Lock, Eye, EyeOff, Sun, Moon, GraduationCap, Users2, BarChart3, Globe, ArrowLeft, CheckCircle2 } from 'lucide-react';

export type Language = 'en' | 'so' | 'am';

const translations = {
  en: {
    badge: "Next-Gen School Enterprise Platform",
    title: "MaamulX ERP",
    desc: "The ultimate platform for schools and universities management. Seamlessly handle students, teachers, attendance, exams, and fees in one unified space.",
    feat1Title: "Students & Classes Management",
    feat1Desc: "Register students, organize classes, and track academic progress.",
    feat2Title: "Parents & Attendance",
    feat2Desc: "Monitor daily attendance and connect easily with student parents.",
    feat3Title: "Fees & Reports",
    feat3Desc: "Manage billing, fee collections, and comprehensive reporting.",
    welcome: "Welcome Back",
    subWelcome: "Please enter your details to sign in securely",
    emailLabel: "Email Address",
    passwordLabel: "Password",
    rememberMe: "Remember me",
    forgotPass: "Forgot Password?",
    signIn: "Sign In",
    signingIn: "Verifying secure session...",
    version: "Version 1.0.0 • Secured with Supabase Enterprise Auth",
    forgotTitle: "Reset Password",
    forgotDesc: "Enter your registered email address and we'll send you a secure recovery link.",
    sendResetLink: "Send Recovery Link",
    backToLogin: "Back to sign in",
    resetSuccess: "Password reset link has been sent to your email!"
  },
  so: {
    badge: "Nidaamka Maamulka Dugsiyada Casriga ah",
    title: "MaamulX ERP",
    desc: "Nidaamka ugu casrisan ee maamulka dugsiyada iyo jaamacadaha. Fududee maamulka ardayda, macallimiinta, xaadirka, imtixaannada, iyo lacagaha hal meel.",
    feat1Title: "Maamulka Ardayda & Fasallada",
    feat1Desc: "Diiwaangelinta ardayda, kala qeybinta fasallada, iyo dabagalka horumarka.",
    feat2Title: "Xiriirinta Waalidiinta & Xaadirka",
    feat2Desc: "La soco xaadirka maalinlaha ah oo si fudud ula xiriir waalidiinta ardayda.",
    feat3Title: "Lacagaha & Warbixinada",
    feat3Desc: "Maaree biilasha, diiwaanka lacagaha soo xarooday, iyo warbixinno dhammaystiran.",
    welcome: "Soo Dhawoow",
    subWelcome: "Fadlan geli xogtaada si aad si ammaan ah ugu gasho nidaamka",
    emailLabel: "Cinwaanka Emailka",
    passwordLabel: "Erayga Sirta ah (Password)",
    rememberMe: "I xasuusnow",
    forgotPass: "Ma Illowday Password-ka?",
    signIn: "Gal Nidaamka",
    signingIn: "Fadlan sug, waa la xaqiijinayaa...",
    version: "Nooca 1.0.0 • Waxaa ilaaliya Supabase Auth (High Security)",
    forgotTitle: "Dib u deji Password-ka",
    forgotDesc: "Geli emailkaaga diiwaangashan si aan kuu soo dirno xiriiriye ammaan ah.",
    sendResetLink: "Dir Xiriiriyaha Soo-celinta",
    backToLogin: "Ku noqo bogga gelitaanka",
    resetSuccess: "Xiriiriyaha dib-u-dejinta waxaa loo diray emailkaaga!"
  },
  am: {
    badge: "ዘመናዊ የትምህርት ቤት አስተዳደር መድረክ",
    title: "MaamulX ERP",
    desc: "ለ ትምህርት ቤቶች እና ዩኒቨርሲቲዎች የተዘጋጀ ዘመናዊ አስተዳደር ስርዓት።",
    feat1Title: "የተማሪዎች እና ክፍሎች አስተዳደር",
    feat1Desc: "ተማሪዎችን መመዝገብ፣ ክፍሎችን ማደራጀት እና ክትትል ማድረግ።",
    feat2Title: "የወላጆች እና መገኘት",
    feat2Desc: "የዕለት ተዕለት መገኘትን መከታተል እና ከወላጆች ጋር መገናኘት።",
    feat3Title: "ክፍያዎች እና ሪፖርቶች",
    feat3Desc: "ክፍያዎች እና አጠቃላይ ሪፖርቶችን ማስተዳደር።",
    welcome: "እንኳን ደህና መጡ",
    subWelcome: "እባክዎ ደህንነቱ በተጠበቀ ሁኔታ ለመግቢያ መረጃዎን ያስገቡ",
    emailLabel: "ኢሜል አድራሻ",
    passwordLabel: "የይለፍ ቃል",
    rememberMe: "አስታውሰኝ",
    forgotPass: "የይለፍ ቃል ረሳዎት?",
    signIn: "ይግቡ",
    signingIn: "እባክዎ ይጠብቁ...",
    version: "እትም 1.0.0 • በ Supabase የተጠበቀ",
    forgotTitle: "የይለፍ ቃል ማስተካከያ",
    forgotDesc: "ኢሜልዎን ያስገቡ ደህንነቱ የተጠበቀ ማስተካከያ ሊንክ እንልክልዎታለን።",
    sendResetLink: "ሊንክ ላክ",
    backToLogin: "ወደ መግቢያ ተመለስ",
    resetSuccess: "የይለፍ ቃል ማስተካከያ ተልኳል!"
  }
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [lang, setLang] = useState<Language>('so');
  const [view, setView] = useState<'login' | 'forgot'>('login');
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const navigate = useNavigate();

  const t = translations[lang];

  // Reliability & UX: Load saved email if 'Remember Me' was used previously
  useEffect(() => {
    const savedEmail = localStorage.getItem('maamulx_remembered_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const [embers] = useState(() =>
    Array.from({ length: 15 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      duration: 3 + Math.random() * 5,
      delay: Math.random() * 3,
    }))
  );

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark', !isDark);
  };

  // ==========================================
  // SECURITY & SCALABILITY AUTH HANDLER
  // ==========================================
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      alert(
        lang === 'so'
          ? 'Fadlan geli email iyo password sax ah.'
          : lang === 'am'
          ? 'እባክዎ ትክክለኛ ኢሜል እና የይለፍ ቃል ያስገቡ።'
          : 'Please enter a valid email and password.'
      );
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;

      // Remember Me logic implementation: Storage handling
      if (rememberMe) {
        localStorage.setItem('maamulx_remembered_email', email.trim());
      } else {
        localStorage.removeItem('maamulx_remembered_email');
      }

      navigate('/', { replace: true });

    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Login failed. Please check your credentials.';
      alert(message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      alert(lang === 'so' ? 'Fadlan hore u geli email-kaaga sanduuqa ku habboon.' : 'Please enter your email first.');
      return;
    }
    
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setResetSent(true);
    } catch (error: any) {
      alert(error.message || 'Khalad ayaa dhacay, fadlan dib u day.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`relative min-h-screen w-full flex items-center justify-center p-4 overflow-hidden transition-colors duration-300 ${
        isDark ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
      }`}
    >
        {/* Background and UI components remain unchanged */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          className="absolute top-0 left-0 w-[160px] h-[260px] transition-opacity duration-500"
          style={{
            opacity: isDark ? 1 : 0,
            backgroundImage: 'radial-gradient(rgba(59,130,246,0.55) 1px, transparent 1.5px)',
            backgroundSize: '15px 15px',
            WebkitMaskImage: 'linear-gradient(140deg, black 0%, transparent 65%)',
            maskImage: 'linear-gradient(140deg, black 0%, transparent 65%)',
          }}
        />
        
        <div className="absolute inset-0 transition-opacity duration-500" style={{ opacity: isDark ? 1 : 0 }}>
          {embers.map((e) => (
            <span
              key={e.id}
              className="absolute w-[2px] h-[2px] rounded-full"
              style={{
                left: `${e.left}%`,
                top: `${e.top}%`,
                background: '#93C5FD',
                boxShadow: '0 0 5px 1px rgba(59,130,246,0.7)',
                animation: `ember-drift ${e.duration}s ease-in-out ${e.delay}s infinite`,
              }}
            />
          ))}
        </div>
      </div>
      

      <div className={`relative z-10 w-full max-w-5xl rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border-2 shadow-[0_0_35px_rgba(59,130,246,0.35)] transition-all duration-300 ${
        isDark ? 'bg-[#111827]/95 border-blue-500/60 backdrop-blur-xl' : 'bg-white/95 border-blue-500/50 backdrop-blur-xl'
      }`}>
        
        {/* LEFT SECTION (ERP Showcase - Scalability & School Context) */}
        <div className={`lg:col-span-6 p-8 md:p-12 flex flex-col justify-between relative overflow-hidden ${
          isDark
            ? 'bg-gradient-to-br from-[#0F172A]/90 via-[#1E3A8A]/40 to-[#0B1120]/90 text-white border-r border-slate-800/80'
            : 'bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white'
        }`}>
          <div className="relative z-10">
            <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-semibold tracking-wide mb-6">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
              {t.badge}
            </div>
            <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-3">
              Maamul<span className="text-blue-400">X</span> ERP
            </h2>
            <p className="text-slate-300 text-sm md:text-base leading-relaxed">
              {t.desc}
            </p>
          </div>

          <div className="relative z-10 my-8 space-y-4">
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
              <div className="p-2.5 rounded-xl bg-blue-500/20 text-blue-400 shrink-0"><GraduationCap size={20} /></div>
              <div>
                <h4 className="text-sm font-bold text-white">{t.feat1Title}</h4>
                <p className="text-xs text-slate-300 mt-0.5">{t.feat1Desc}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
              <div className="p-2.5 rounded-xl bg-blue-500/20 text-blue-400 shrink-0"><Users2 size={20} /></div>
              <div>
                <h4 className="text-sm font-bold text-white">{t.feat2Title}</h4>
                <p className="text-xs text-slate-300 mt-0.5">{t.feat2Desc}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
              <div className="p-2.5 rounded-xl bg-blue-500/20 text-blue-400 shrink-0"><BarChart3 size={20} /></div>
              <div>
                <h4 className="text-sm font-bold text-white">{t.feat3Title}</h4>
                <p className="text-xs text-slate-300 mt-0.5">{t.feat3Desc}</p>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
            <div><p>© 2026 MaamulX. All rights reserved.</p></div>
            <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
              <span className="text-[10px] uppercase tracking-wider text-slate-300 font-medium">Dev by</span>
              <img src={softvanceLogo} alt="Softvance Technologies" className="h-5 w-auto object-contain" />
            </div>
          </div>
        </div>

        {/* RIGHT SECTION (Polished Form Layout & Accessibility) */}
        <div className="lg:col-span-6 p-8 md:p-12 flex flex-col justify-center relative">
          <div className="absolute top-6 right-6 flex items-center gap-2 z-20">
            <div className={`flex items-center rounded-xl border p-1 ${isDark ? 'border-slate-800 bg-slate-900/80 text-slate-300' : 'border-slate-200 bg-slate-100 text-slate-700'}`}>
              <Globe size={14} className="ml-2 text-blue-500" />
              <select
                aria-label="Select Language"
                value={lang}
                onChange={(e) => setLang(e.target.value as Language)}
                className="bg-transparent text-xs font-medium px-2 py-1 outline-none cursor-pointer"
              >
                <option value="so" className={isDark ? 'bg-slate-900' : 'bg-white'}>Soomaali</option>
                <option value="en" className={isDark ? 'bg-slate-900' : 'bg-white'}>English</option>
                <option value="am" className={isDark ? 'bg-slate-900' : 'bg-white'}>አማርኛ</option>
              </select>
            </div>

            <button
              aria-label="Toggle Theme"
              onClick={toggleTheme}
              className={`p-2 rounded-xl border transition shadow-sm cursor-pointer ${isDark ? 'border-slate-800 bg-slate-900/80 text-blue-400 hover:bg-slate-800' : 'border-slate-200 bg-white text-blue-600 hover:bg-slate-100'}`}
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>

          {view === 'login' ? (
            <>
              <div className="mb-6 mt-4">
                <h3 className="text-2xl font-bold tracking-tight">{t.welcome}</h3>
                <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{t.subWelcome}</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {t.emailLabel}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@school.com"
                      className={`w-full pl-11 pr-4 py-3 rounded-xl border text-sm outline-none transition focus:ring-2 focus:ring-blue-500 ${isDark ? 'bg-slate-900/60 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                    />
                  </div>
                </div>

                <div>
                  <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {t.passwordLabel}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`w-full pl-11 pr-11 py-3 rounded-xl border text-sm outline-none transition focus:ring-2 focus:ring-blue-500 ${isDark ? 'bg-slate-900/60 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                    />
                    <button
                      type="button"
                      aria-label="Toggle Password Visibility"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3.5 text-slate-400 hover:text-blue-500 transition cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center space-x-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded accent-blue-600 w-4 h-4 cursor-pointer"
                    />
                    <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>{t.rememberMe}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => { setView('forgot'); setResetSent(false); }}
                    className="text-blue-500 hover:underline font-medium cursor-pointer"
                  >
                    {t.forgotPass}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-3 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25 transition duration-200 text-sm cursor-pointer disabled:opacity-50"
                >
                  {loading ? t.signingIn : t.signIn}
                </button>
              </form>

              <div className="text-center mt-8 space-y-1">
                <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{t.version}</p>
              </div>
            </>
          ) : (
            <div className="mt-4">
              <button
                onClick={() => setView('login')}
                className="inline-flex items-center gap-1.5 text-xs text-blue-500 font-semibold mb-6 hover:underline cursor-pointer"
              >
                <ArrowLeft size={14} /> {t.backToLogin}
              </button>

              <div className="mb-6">
                <h3 className="text-2xl font-bold tracking-tight">{t.forgotTitle}</h3>
                <p className={`text-xs mt-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{t.forgotDesc}</p>
              </div>

              {resetSent ? (
                <div className={`p-4 rounded-2xl border flex items-center gap-3 ${isDark ? 'bg-blue-950/30 border-blue-800 text-blue-300' : 'bg-blue-50 border-blue-200 text-blue-800'}`}>
                  <CheckCircle2 size={22} className="shrink-0 text-blue-500" />
                  <p className="text-xs font-medium">{t.resetSuccess}</p>
                </div>
              ) : (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      {t.emailLabel}
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@school.com"
                        className={`w-full pl-11 pr-4 py-3 rounded-xl border text-sm outline-none transition focus:ring-2 focus:ring-blue-500 ${isDark ? 'bg-slate-900/60 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full mt-2 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25 transition duration-200 text-sm cursor-pointer disabled:opacity-50"
                  >
                    {loading ? t.signingIn : t.sendResetLink}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
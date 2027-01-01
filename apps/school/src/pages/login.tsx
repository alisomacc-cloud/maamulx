import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import softvanceLogo from '../assets/softvancelogo.webp';
import schoolNight from '../assets/school-night1.webp';
import schoolDay from '../assets/school-day.webp';
import logoBlack from '../assets/blacklogo.webp';
import logoWhite from '../assets/whitelogo.webp';
import { useApp } from "../contexts/appContext";
import { useAuthStore } from "../lib/authStore";
import {
  Mail, Lock, Eye, EyeOff, Sun, Moon, GraduationCap, Users2,
  BarChart3, Globe, ArrowLeft, CheckCircle2,
  AlertCircle, Loader2, ShieldCheck, X, LogIn, KeyRound,
} from 'lucide-react';

export type Language = 'en' | 'so' | 'am';
type ToastType = 'success' | 'error' | 'info';
interface ToastState { message: string; type: ToastType }

const translations = {
  en: {
    slogan: 'Smart School Management. Brighter Future.',
    desc: 'A complete platform for schools and universities. Manage students, teachers, attendance, exams, and fees in one unified space.',
    feat1Title: 'Students & Classes Management', feat1Desc: 'Register students and track academic progress.',
    feat2Title: 'Parents & Attendance', feat2Desc: 'Monitor attendance and connect with parents.',
    feat3Title: 'Fees & Reports', feat3Desc: 'Manage payments and comprehensive reports.',
    welcome: 'Welcome Back', subWelcome: 'Please enter your details to sign in securely.',
    emailLabel: 'Email Address', passwordLabel: 'Password', rememberMe: 'Remember me',
    forgotPass: 'Forgot Password?', signIn: 'Sign In', signingIn: 'Verifying secure session...',
    version: 'Version 1.0.0 • Secured with Supabase Auth', forgotTitle: 'Reset Password',
    forgotDesc: 'Enter your registered email address and we will send you a secure recovery link.',
    sendResetLink: 'Send Recovery Link', backToLogin: 'Back to sign in',
    resetSuccess: 'Password reset link has been sent to your email!',
    invalidCredentials: 'Incorrect email or password. Please check your credentials and try again.',
    emailRequired: 'Please enter your email address.', passwordRequired: 'Please enter your password.',
    emailInvalid: 'Please enter a valid email address.', loginSuccess: 'Login successful! Redirecting...',
    networkError: 'Network error. Please check your internet connection.',
    genericError: 'Something went wrong. Please try again.', emailNotConfirmed: 'Your email address has not been verified. Check your inbox or contact your school administrator.', tooManyAttempts: 'Too many login attempts. Please wait a few minutes and try again.', accountBanned: 'Your account is disabled. Contact your school administrator.', roleMissing: 'Your account has no assigned school role. Contact your school administrator.', resetError: 'Unable to send recovery link. Please try again.',
    googleLogin: 'Sign in with Google', or: 'or', close: 'Close notification',
    build: 'Build a Brighter Future',
    schoolOnly: 'This login is for school accounts only.',
    profileMissing: 'Access denied: no school user profile was found for this account. Contact your school administrator.',
    profileCheckFailed: 'Access denied: we could not verify your school account. Please try again or contact support.',
    platformAccountDenied: 'Access denied: this is a platform Agent or Super Admin account. Please use the Platform Admin login page.',
    roleNotAllowed: 'Access denied: your account role is not permitted on the School portal. Allowed roles: School Owner, Teacher, Manager, Registrar, Cashier.',
    accountSuspended: 'Access denied: your account is suspended or inactive. Contact your school administrator.',
  },
  so: {
    slogan: 'Maamul Casri ah. Mustaqbal Wanaagsan.',
    desc: 'Nidaam dhammaystiran oo loogu talagalay maamulka dugsiyada iyo jaamacadaha. Maamul ardayda, macallimiinta, xaadirka, imtixaannada iyo lacagaha hal meel.',
    feat1Title: 'Maamulka Ardayda & Fasallada', feat1Desc: 'Diiwaangeli ardayda lana soco horumarkooda.',
    feat2Title: 'Waalidiinta & Xaadirka', feat2Desc: 'La soco xaadirka oo xiriir la yeelo waalidiinta.',
    feat3Title: 'Lacagaha & Warbixinnada', feat3Desc: 'Maamul lacagaha iyo warbixinnada dugsiga.',
    welcome: 'Soo Dhawoow', subWelcome: 'Fadlan geli xogtaada si aad si ammaan ah ugu gasho nidaamka.',
    emailLabel: 'Cinwaanka Emailka', passwordLabel: 'Erayga Sirta ah', rememberMe: 'I xasuusnow',
    forgotPass: 'Ma Illowday Password-ka?', signIn: 'Gal Nidaamka', signingIn: 'Fadlan sug, waa la xaqiijinayaa...',
    version: 'Nooca 1.0.0 • Waxaa ilaaliya Supabase Auth', forgotTitle: 'Dib u deji Password-ka',
    forgotDesc: 'Geli emailkaaga si aan kuugu dirno xiriiriyaha dib-u-dejinta.',
    sendResetLink: 'Dir Xiriiriyaha Soo-celinta', backToLogin: 'Ku noqo bogga gelitaanka',
    resetSuccess: 'Xiriiriyaha dib-u-dejinta waxaa loo diray emailkaaga!',
    invalidCredentials: 'Email-ka ama Password-ku waa khalad. Fadlan hubi xogtaada.',
    emailRequired: 'Fadlan geli email-kaaga.', passwordRequired: 'Fadlan geli password-kaaga.',
    emailInvalid: 'Fadlan geli email sax ah.', loginSuccess: 'Waad ku guulaysatay gelitaanka! Waa lagu gudbinayaa...',
    networkError: 'Internet-kaaga ayaa cilad leh. Fadlan hubi xiriirka.',
    genericError: 'Cilad ayaa dhacday. Fadlan mar kale isku day.', emailNotConfirmed: 'Email-kaaga weli lama xaqiijin. Hubi email-kaaga ama la xiriir maamulka dugsiga.', tooManyAttempts: 'Isku-dayo badan ayaa dhacay. Sug dhowr daqiiqo ka hor intaadan mar kale isku dayin.', accountBanned: 'Akoonkaaga waa la damiyey. La xiriir maamulka dugsiga.', roleMissing: 'Akoonkaaga looma qoondeyn role dugsi. La xiriir maamulka dugsiga.', resetError: 'Lama diri karin xiriiriyaha. Fadlan mar kale isku day.',
    googleLogin: 'Ku gal Google', or: 'ama', close: 'Xir ogeysiiska',
    build: 'Dhiso Mustaqbal Wanaagsan',
    schoolOnly: 'Gelitaankan waxaa loogu talagalay akoonnada dugsiga oo keliya.',
    profileMissing: 'Gelitaanka waa la diiday: akoonkan lagama helin profile isticmaale dugsi. La xiriir maamulka dugsiga.',
    profileCheckFailed: 'Gelitaanka waa la diiday: lama xaqiijin karin akoonkaaga dugsiga. Mar kale isku day ama la xiriir taageerada.',
    platformAccountDenied: 'Gelitaanka waa la diiday: kani waa akoon Platform Agent ama Super Admin ah. Isticmaal bogga gelitaanka Platform Admin.',
    roleNotAllowed: 'Gelitaanka waa la diiday: doorka akoonkaaga looma oggola School Portal. Doorarka la oggol yahay: School Owner, Teacher, Manager, Registrar iyo Cashier.',
    accountSuspended: 'Gelitaanka waa la diiday: akoonkaagu waa la hakiyey ama ma shaqaynayo. La xiriir maamulka dugsiga.',
  },
  am: {
    slogan: 'ዘመናዊ አስተዳደር። ብሩህ የወደፊት ጊዜ።',
    desc: 'ለትምህርት ቤቶች እና ለዩኒቨርሲቲዎች የተሟላ የአስተዳደር ስርዓት።',
    feat1Title: 'የተማሪዎች እና ክፍሎች አስተዳደር', feat1Desc: 'ተማሪዎችን ይመዝግቡ እና እድገታቸውን ይከታተሉ።',
    feat2Title: 'ወላጆች እና መገኘት', feat2Desc: 'መገኘትን ይከታተሉ እና ከወላጆች ጋር ይገናኙ።',
    feat3Title: 'ክፍያዎች እና ሪፖርቶች', feat3Desc: 'ክፍያዎችን እና ሪፖርቶችን ያስተዳድሩ።',
    welcome: 'እንኳን ደህና መጡ', subWelcome: 'በደህንነት ለመግባት መረጃዎን ያስገቡ።',
    emailLabel: 'ኢሜል አድራሻ', passwordLabel: 'የይለፍ ቃል', rememberMe: 'አስታውሰኝ',
    forgotPass: 'የይለፍ ቃል ረሳዎት?', signIn: 'ይግቡ', signingIn: 'እባክዎ ይጠብቁ...',
    version: 'ስሪት 1.0.0 • በ Supabase የተጠበቀ', forgotTitle: 'የይለፍ ቃል ማስተካከያ',
    forgotDesc: 'የተመዘገበውን ኢሜል ያስገቡ።', sendResetLink: 'ሊንክ ላክ',
    backToLogin: 'ወደ መግቢያ ተመለስ', resetSuccess: 'የማስተካከያ ሊንክ ወደ ኢሜልዎ ተልኳል!',
    invalidCredentials: 'የኢሜል ወይም የይለፍ ቃል ስህተት ነው።',
    emailRequired: 'እባክዎ ኢሜል ያስገቡ።', passwordRequired: 'እባክዎ የይለፍ ቃል ያስገቡ።',
    emailInvalid: 'ትክክለኛ ኢሜል ያስገቡ።', loginSuccess: 'በተሳካ ሁኔታ ገብተዋል!',
    networkError: 'የኢንተርኔት ችግር አለ።', genericError: 'ስህተት ተፈጥሯል። እንደገና ይሞክሩ።',
    emailNotConfirmed: 'ኢሜልዎ ገና አልተረጋገጠም። ኢሜልዎን ይፈትሹ ወይም የትምህርት ቤቱን አስተዳዳሪ ያነጋግሩ።',
    tooManyAttempts: 'ብዙ የመግቢያ ሙከራዎች ተደርገዋል። ጥቂት ደቂቃዎች ይጠብቁ።',
    accountBanned: 'መለያዎ ተዘግቷል። የትምህርት ቤቱን አስተዳዳሪ ያነጋግሩ።',
    roleMissing: 'ለመለያዎ የትምህርት ቤት ሚና አልተመደበም። አስተዳዳሪውን ያነጋግሩ።',
    resetError: 'ሊንኩን መላክ አልተቻለም።', googleLogin: 'በ Google ይግቡ', or: 'ወይም',
    close: 'ዝጋ', build: 'ብሩህ የወደፊት ጊዜ ይገንቡ',
    schoolOnly: 'ይህ መግቢያ ለትምህርት ቤት መለያዎች ብቻ ነው።',
    profileMissing: 'መግቢያ ተከልክሏል፦ ለዚህ መለያ የትምህርት ቤት የተጠቃሚ መገለጫ አልተገኘም። የትምህርት ቤቱን አስተዳዳሪ ያነጋግሩ።',
    profileCheckFailed: 'መግቢያ ተከልክሏል፦ መለያዎን ማረጋገጥ አልተቻለም። እንደገና ይሞክሩ።',
    platformAccountDenied: 'መግቢያ ተከልክሏል፦ ይህ የPlatform Agent ወይም Super Admin መለያ ነው። የPlatform Admin መግቢያን ይጠቀሙ።',
    roleNotAllowed: 'መግቢያ ተከልክሏል፦ የመለያዎ ሚና በSchool Portal ላይ አይፈቀድም።',
    accountSuspended: 'መግቢያ ተከልክሏል፦ መለያዎ ታግዷል ወይም ንቁ አይደለም። የትምህርት ቤቱን አስተዳዳሪ ያነጋግሩ።',
  },
} as const;

const GoogleIcon = () => (
  <svg width="19" height="19" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.5 6.1 29.5 4 24 4 13 4 4 13 4 24s9 20 20 20c11 0 19.5-8 19.5-20 0-1.3-.1-2.6-.4-3.9z"/>
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.5 6.1 29.5 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.6 39.6 16.2 44 24 44z"/>
    <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C40.9 35.5 44 30.3 44 24c0-1.3-.1-2.6-.4-3.9z"/>
  </svg>
);

interface LoginProps {
  logoutTransition?: boolean;
}

export default function LoginPage({
  logoutTransition = false,
}: LoginProps) {
  const { darkMode, language, toggleTheme, setLanguage } = useApp();

  const isDark = darkMode;
  const lang = language;

  const t = translations[lang];
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const signIn = useAuthStore((state) => state.signIn);

  const [view, setView] = useState<'login' | 'forgot'>('login');
  const [loading, setLoading] = useState(false);
  const [gateAnimation, setGateAnimation] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const brandLogo = isDark ? logoWhite : logoBlack;

  useEffect(() => {
    const savedEmail = localStorage.getItem('maamulx_remembered_email');
    if (savedEmail) { setEmail(savedEmail); setRememberMe(true); }
  }, []);
  useEffect(() => {
  if (!gateAnimation) return;

  const timer = window.setTimeout(() => {
    navigate("/dashboard", {
      replace: true,
    });
  }, 2400);

  return () => window.clearTimeout(timer);
}, [gateAnimation, navigate]);

  const showToast = (message: string, type: ToastType = 'error') => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 4500);
  };
  const closeToast = () => setToast(null);

  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const getLoginErrorMessage = (error: unknown): string => {
    const message = String(
      typeof error === 'string'
        ? error
        : (error as any)?.message || error || ''
    ).toLowerCase();

    if (
      message.includes('invalid login credentials') ||
      message.includes('invalid_credentials') ||
      message.includes('user not found') ||
      message.includes('invalid password')
    ) return t.invalidCredentials;

    if (message.includes('email not confirmed') || message.includes('email_not_confirmed')) {
      return t.emailNotConfirmed;
    }

    if (message.includes('too many requests') || message.includes('rate limit') || message.includes('too_many_attempts')) {
      return t.tooManyAttempts;
    }

    if (message.includes('user is banned') || message.includes('user_banned') || message.includes('account disabled')) {
      return t.accountBanned;
    }

    if (message.includes('network') || message.includes('fetch') || message.includes('timeout') || message.includes('network_error')) {
      return t.networkError;
    }

    if (message.includes('profile not found') || message.includes('user profile not found') || message.includes('pgrst116')) {
      return t.profileMissing;
    }

    if (message.includes('agent') || message.includes('super admin') || message.includes('platform admin')) {
      return t.platformAccountDenied;
    }

    if (message.includes('suspended') || message.includes('inactive') || message.includes('disabled') || message.includes('blocked')) {
      return t.accountSuspended;
    }

    if (message.includes('role') && (message.includes('not allowed') || message.includes('looma oggola') || message.includes('not defined') || message.includes('not assigned') || message.includes('laguma qeexin') || message.includes('role-ka user-ka'))) {
      return message.includes('not defined') || message.includes('not assigned') || message.includes('laguma qeexin') || message.includes('role-ka user-ka')
        ? t.roleMissing
        : t.roleNotAllowed;
    }

    if (message.includes('profile_lookup_error') || message.includes('profile_access') || message.includes('permission denied') || message.includes('database') || message.includes('schema') || message.includes('42501') || message.includes('42p01') || message.includes('42703')) {
      return t.profileCheckFailed;
    }

    if (message.includes('profile') || message.includes('school account')) {
      return t.profileCheckFailed;
    }

    return t.genericError;
  };

const handleLogin = async (
  e: React.FormEvent<HTMLFormElement>
) => {
  e.preventDefault();

  if (gateAnimation || loading) return;

  if (!email.trim()) {
    return showToast(t.emailRequired);
  }

  if (!isValidEmail(email.trim())) {
    return showToast(t.emailInvalid);
  }

  if (!password) {
    return showToast(t.passwordRequired);
  }

  setLoading(true);
  setToast(null);

  try {
    const result = await signIn(
      email.trim(),
      password
    );

    if (!result.success || !result.profile) {
      showToast(getLoginErrorMessage(result.error || ''));
      setLoading(false);
      return;
    }

    /* REMEMBER EMAIL ONLY */

    if (rememberMe) {
      localStorage.setItem(
        "maamulx_remembered_email",
        email.trim()
      );
    } else {
      localStorage.removeItem(
        "maamulx_remembered_email"
      );
    }

    /* SUCCESS MESSAGE */

    setToast({
      message: t.loginSuccess,
      type: "success",
    });

    /* START GATE ANIMATION */

    setGateAnimation(true);

  } catch (error: unknown) {
    console.error("Login page error:", error);

    showToast(getLoginErrorMessage(error));
    setLoading(false);
  }
};

  const handleForgotPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return showToast(t.emailRequired);
    if (!isValidEmail(email.trim())) return showToast(t.emailInvalid);
    setLoading(true); setToast(null);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setResetSent(true); showToast(t.resetSuccess, 'success');
    } catch {
      showToast(t.resetError, 'error');
    } finally { setLoading(false); }
  };

  const switchView = (nextView: 'login' | 'forgot') => {
    setView(nextView); setResetSent(false); setToast(null);
  };

  const inputClass = `w-full h-[50px] sm:h-[52px] pl-12 pr-12 rounded-2xl border outline-none text-sm transition-all duration-300 focus:ring-4 focus:ring-blue-500/25 focus:border-blue-500 ${
    isDark
      ? 'bg-[#06152c]/80 border-blue-400/30 text-white placeholder:text-slate-400 focus:shadow-[0_0_22px_rgba(59,130,246,.25)]'
      : 'bg-white/85 border-blue-300/60 text-slate-900 placeholder:text-slate-500 focus:shadow-[0_0_22px_rgba(59,130,246,.2)]'
  }`;

  const featureItems = [
    { icon: GraduationCap, title: t.feat1Title, desc: t.feat1Desc },
    { icon: Users2, title: t.feat2Title, desc: t.feat2Desc },
    { icon: BarChart3, title: t.feat3Title, desc: t.feat3Desc },
  ];

  return (
    <div
      className={`login-shell relative min-h-screen lg:h-screen w-full lg:w-screen overflow-x-hidden lg:overflow-hidden transition-colors duration-500 ${
        isDark ? 'bg-[#020817] text-white' : 'bg-[#dbeeff] text-[#091e42]'
      }`}
    >
      <style>{`
        @media (min-width: 1024px) {
          html,
          body,
          #root {
            height: 100%;
            overflow: hidden;
          }
        }

        /* =====================================
           EXISTING LOGIN DESIGN ANIMATIONS
        ===================================== */

        @keyframes login-float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @keyframes login-pulse {
          0%, 100% {
            opacity: 0.5;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.05);
          }
        }

        @keyframes login-shimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }

        @keyframes login-border {
          0%, 100% {
            opacity: 0.5;
          }
          50% {
            opacity: 1;
          }
        }

        @keyframes login-entrance {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* =====================================
           GATE OPEN — LOGIN SUCCESS
           LEFT → LEFT
           RIGHT → RIGHT
        ===================================== */

        @keyframes gate-left-open {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-105%);
          }
        }

        @keyframes gate-right-open {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(105%);
          }
        }

        .gate-left-out {
          animation: gate-left-open 2.4s cubic-bezier(0.76, 0, 0.24, 1) forwards;
        }

        .gate-right-out {
          animation: gate-right-open 2.4s cubic-bezier(0.76, 0, 0.24, 1) forwards;
        }

        /* =====================================
           GATE CLOSE — LOGOUT
           LEFT → CENTER
           RIGHT → CENTER
        ===================================== */

        @keyframes gate-left-close {
          from {
            transform: translateX(-105%);
          }
          to {
            transform: translateX(0);
          }
        }

        @keyframes gate-right-close {
          from {
            transform: translateX(105%);
          }
          to {
            transform: translateX(0);
          }
        }

        .gate-left-close {
          animation: gate-left-close 2.4s cubic-bezier(0.76, 0, 0.24, 1) forwards;
        }

        .gate-right-close {
          animation: gate-right-close 2.4s cubic-bezier(0.76, 0, 0.24, 1) forwards;
        }

        /* =====================================
           SHARED GATE STYLES
        ===================================== */

        .gate-moving {
          position: relative;
          overflow: hidden !important;
          isolation: isolate;
        }

        .login-gate-panel {
          position: relative;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          transform: translateZ(0);
          will-change: transform;
        }

        .gate-left-out,
        .gate-right-out,
        .gate-left-close,
        .gate-right-close {
          will-change: transform;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }

        /* =====================================
           REDUCED MOTION
        ===================================== */

        @media (prefers-reduced-motion: reduce) {
          .gate-left-out,
          .gate-right-out,
          .gate-left-close,
          .gate-right-close {
            animation-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* Background layers */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <img
          src={isDark ? schoolNight : schoolDay}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            isDark ? 'opacity-65' : 'opacity-75'
          }`}
        />
        <div
          className={`absolute inset-0 transition-colors duration-500 ${
            isDark
              ? 'bg-gradient-to-br from-[#020817]/55 via-[#061936]/35 to-[#020817]/50'
              : 'bg-gradient-to-br from-[#e8f4ff]/35 via-[#d8ecff]/20 to-[#bde0ff]/35'
          }`}
        />
        <div
          className={`login-pulse absolute -left-48 -top-48 h-[520px] w-[520px] rounded-full blur-[120px] ${
            isDark ? 'bg-blue-600/25' : 'bg-blue-400/25'
          }`}
        />
        <div
          className={`login-pulse absolute -bottom-56 -right-48 h-[600px] w-[600px] rounded-full blur-[130px] ${
            isDark ? 'bg-blue-500/20' : 'bg-sky-400/25'
          }`}
        />
        <div
          className="absolute inset-0 opacity-[.12]"
          style={{
            backgroundImage: 'radial-gradient(circle, #3b82f6 1px, transparent 1.5px)',
            backgroundSize: '24px 24px',
          }}
        />
      </div>

      {/* Language and theme controls */}
      <div className="fixed right-3 top-3 z-50 flex items-center gap-2 sm:right-6 sm:top-6 sm:gap-3">
        <div
          className={`flex items-center gap-1 rounded-full border px-3 py-2 backdrop-blur-xl transition-colors sm:py-2.5 ${
            isDark
              ? 'border-blue-300/25 bg-[#071a35]/80 text-blue-100 shadow-[0_0_18px_rgba(59,130,246,.15)]'
              : 'border-blue-300/60 bg-white/80 text-slate-800 shadow-sm'
          }`}
        >
          <Globe size={15} className="text-blue-500" />
          <select
            aria-label="Select language"
            value={language}
            onChange={(e) =>
              setLanguage(e.target.value as Language)
            }
            className="cursor-pointer bg-transparent text-xs font-bold outline-none"
          >
            <option value="so" className="text-slate-900">SO</option>
            <option value="en" className="text-slate-900">EN</option>
            <option value="am" className="text-slate-900">AM</option>
          </select>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className={`relative flex h-10 w-[76px] items-center rounded-full border p-1 backdrop-blur-xl transition-all duration-500 ${
            isDark
              ? 'border-blue-300/25 bg-[#071a35]/80 shadow-[0_0_18px_rgba(59,130,246,.18)]'
              : 'border-blue-300/60 bg-white/80 shadow-sm'
          }`}
        >
          <span
            className={`absolute h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg transition-all duration-500 ${
              isDark ? 'translate-x-[36px]' : 'translate-x-0'
            }`}
          />
          <Sun size={16} className={`relative ml-2 transition-colors ${!isDark ? 'text-white' : 'text-blue-300/60'}`} />
          <Moon size={16} className={`relative ml-auto mr-2 transition-colors ${isDark ? 'text-white' : 'text-blue-500/60'}`} />
        </button>
      </div>

    <main className="relative z-10 flex min-h-screen w-full items-stretch justify-center px-0 pb-0 pt-16 sm:pt-20 lg:h-full lg:overflow-hidden lg:pt-0">
        <div className="gate-moving relative grid min-h-[calc(100vh-4rem)] w-full grid-cols-1 sm:min-h-[calc(100vh-5rem)] lg:h-full lg:grid-cols-[1.08fr_.92fr]">
          {/* Left welcome panel (Desktop split panel) */}
          <section
            className={`login-gate-panel ${
              logoutTransition
                ? "gate-left-close"
                : gateAnimation
                ? "gate-left-out"
                : ""
            } hidden lg:flex lg:order-1 lg:h-full relative flex-col justify-between overflow-hidden lg:px-14 lg:py-8 ${
              isDark ? "text-white" : "text-[#091e42]"
            }`}
          >
            <div className="absolute -right-40 -top-40 h-[450px] w-[450px] rounded-full border border-blue-500/20" />
            <div className="absolute -right-24 -top-24 h-[330px] w-[330px] rounded-full border border-blue-500/25" />

            <div className="relative z-10 flex shrink-0 items-center gap-4">
              <img
                src={brandLogo}
                alt="MaamulX ERP"
                className="h-[68px] w-[68px] shrink-0 object-contain drop-shadow-[0_0_16px_rgba(59,130,246,.28)]"
              />
              <div className="min-w-0">
                <h1 className="text-3xl font-black tracking-tight">
                  MaamulX <span className="text-blue-500">ERP</span>
                </h1>
                <p
                  className={`mt-1 line-clamp-1 text-sm font-medium ${
                    isDark ? "text-blue-100/85" : "text-slate-800/90"
                  }`}
                >
                  {t.slogan}
                </p>
                <div className="mt-3 h-[2px] w-32 rounded-full bg-gradient-to-r from-blue-500 to-transparent" />
              </div>
            </div>

            <div className="relative z-10 mt-6 min-w-0">
              <h2 className="text-[2.65rem] font-black leading-[1.13] tracking-tight">
                {lang === "so"
                  ? "Ku soo dhawoow"
                  : lang === "am"
                  ? "እንኳን ደህና መጡ"
                  : "Welcome to"}
                <br />
                <span className="bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 bg-clip-text text-transparent">
                  MaamulX ERP
                </span>
              </h2>
              <p
                className={`mt-3 line-clamp-3 max-w-lg text-[15px] font-medium leading-6 ${
                  isDark ? "text-blue-50/85" : "text-slate-800/90"
                }`}
              >
                {t.desc}
              </p>
            </div>

            <div className="relative z-10 mt-5 min-w-0 space-y-4">
              {featureItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div
                    key={index}
                    className="group flex min-w-0 items-center gap-4"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border backdrop-blur-md transition-all duration-300 group-hover:scale-105 ${
                        isDark
                          ? "border-blue-500/30 bg-gradient-to-br from-blue-600/35 to-blue-500/15 text-blue-300 shadow-[0_0_25px_rgba(59,130,246,.22)]"
                          : "border-blue-400/40 bg-white/75 text-blue-700 shadow-[0_8px_24px_rgba(37,99,235,.15)]"
                      }`}
                    >
                      <Icon size={22} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-[15px] font-bold">
                        {item.title}
                      </h3>
                      <p
                        className={`mt-0.5 line-clamp-1 text-xs ${
                          isDark ? "text-blue-100/75" : "text-slate-700"
                        }`}
                      >
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="login-float relative z-10 mt-4 max-w-[340px] shrink-0">
              <div
                className={`relative h-14 ${
                  isDark ? "text-blue-300" : "text-blue-900"
                }`}
              >
                <span
                  className="absolute left-2 top-0 truncate text-[26px] font-bold italic tracking-wide"
                  style={{ fontFamily: "Brush Script MT, cursive" }}
                >
                  {t.build}
                </span>
                <svg
                  className="absolute bottom-0 left-0 w-full"
                  viewBox="0 0 340 32"
                  fill="none"
                >
                  <path
                    d="M10 27 C 95 0, 235 0, 330 17"
                    stroke={isDark ? "#3b82f6" : "#0284c7"}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            <div
              className={`relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4 ${
                isDark ? "border-white-900/15" : "border-blue/15"
              }`}
            >
              <p
                className={`text-xs ${
                  isDark
                    ? "text-blue-100/65"
                    : "font-bold text-slate-950 drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)]"
                }`}
              >
                © 2026 MaamulX ERP. All rights reserved.
              </p>
              <div
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 backdrop-blur-md transition-all duration-300 ${
                  isDark
                    ? "border-blue-400/70 bg-[#06152c]/65 shadow-[0_0_18px_rgba(59,130,246,0.55),inset_0_0_10px_rgba(59,130,246,0.2)]"
                    : "border-blue-500/50 bg-blue-600 text-white shadow-md"
                }`}
              >
                <span
                  className={`text-[9px] font-bold uppercase tracking-wider ${
                    isDark ? "text-blue-100/65" : "text-white/90"
                  }`}
                >
                  Powered by
                </span>
                <img
                  src={softvanceLogo}
                  alt="Softvance Technologies"
                  className="h-5 w-auto object-contain"
                />
              </div>
            </div>
          </section>

          {/* Right sign-in panel + Mobile curated overview */}
          <section
            className={`login-gate-panel ${
              logoutTransition
                ? "gate-right-close"
                : gateAnimation
                ? "gate-right-out"
                : ""
            } lg:order-2 lg:h-full lg:overflow-hidden lg:px-12 lg:py-6 relative flex flex-col items-center justify-center px-4 pb-8 pt-2 sm:px-8 sm:py-5`}
          >
            <div className="w-full max-w-[430px] space-y-5 lg:max-h-full lg:max-w-[440px] lg:space-y-0">
              {/* Sign-in / Forgot Card */}
              <div
                className={`login-entrance relative w-full rounded-[28px] border p-5 sm:p-7 lg:max-h-full lg:overflow-hidden ${
                  isDark
                    ? "border-blue-500/55 bg-[#061a36]/85 shadow-[0_0_65px_rgba(59,130,246,.32),0_0_24px_rgba(37,99,235,.18),inset_0_0_30px_rgba(59,130,246,.09)] backdrop-blur-2xl"
                    : "border-blue-400/55 bg-white/90 shadow-[0_20px_60px_rgba(30,100,180,.2),0_0_28px_rgba(59,130,246,.14)] backdrop-blur-2xl"
                }`}
              >
                <div
                  className={`login-glow-border absolute left-[18%] right-[18%] top-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-blue-500 to-transparent ${
                    isDark
                      ? "shadow-[0_0_18px_rgba(37,99,235,.8)]"
                      : "shadow-[0_0_12px_rgba(59,130,246,.45)]"
                  }`}
                />

                <div className="mb-3.5 text-center sm:mb-4">
                  <img
                    src={brandLogo}
                    alt="MaamulX ERP"
                    className="mx-auto mb-1.5 h-11 w-11 object-contain drop-shadow-[0_0_14px_rgba(59,130,246,.25)] sm:h-14 sm:w-14"
                  />
                  <h2
                    className={`text-lg font-black tracking-tight sm:text-xl ${
                      isDark ? "text-white" : "text-[#091e42]"
                    }`}
                  >
                    MaamulX <span className="text-blue-500">ERP</span>
                  </h2>
                  <p
                    className={`mt-0.5 text-[11px] font-medium lg:hidden ${
                      isDark ? "text-blue-200/75" : "text-slate-600"
                    }`}
                  >
                    {t.slogan}
                  </p>
                </div>

                {view === "login" ? (
                  <>
                    <div className="mb-4 text-center">
                      <h3
                        className={`text-xl font-bold sm:text-2xl ${
                          isDark ? "text-white" : "text-slate-900"
                        }`}
                      >
                        {t.welcome}
                      </h3>
                      <p
                        className={`mt-1 text-xs sm:text-[13px] ${
                          isDark ? "text-slate-300" : "text-slate-600"
                        }`}
                      >
                        {t.subWelcome}
                      </p>
                      <div className="mx-auto mt-3 h-[2px] w-20 rounded-full bg-gradient-to-r from-blue-600 to-blue-400" />
                    </div>

                    <form onSubmit={handleLogin} className="space-y-3.5">
                      <div>
                        <label
                          className={`mb-1.5 block truncate text-xs font-bold ${
                            isDark ? "text-blue-100/90" : "text-slate-700"
                          }`}
                        >
                          {t.emailLabel}
                        </label>
                        <div className="relative">
                          <Mail
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500"
                            size={18}
                          />
                          <input
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@school.com"
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          className={`mb-1.5 block truncate text-xs font-bold ${
                            isDark ? "text-blue-100/90" : "text-slate-700"
                          }`}
                        >
                          {t.passwordLabel}
                        </label>
                        <div className="relative">
                          <Lock
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500"
                            size={18}
                          />
                          <input
                            type={showPassword ? "text" : "password"}
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className={inputClass}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label="Toggle password visibility"
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-500"
                          >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs">
                        <label className="flex min-w-0 cursor-pointer select-none items-center gap-2">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="h-4 w-4 shrink-0 cursor-pointer rounded accent-blue-600"
                          />
                          <span
                            className={`truncate ${
                              isDark ? "text-slate-300" : "text-slate-700"
                            }`}
                          >
                            {t.rememberMe}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() => switchView("forgot")}
                          className="shrink-0 font-semibold text-blue-500 transition hover:text-blue-600 hover:underline"
                        >
                          {t.forgotPass}
                        </button>
                      </div>

                      {toast && (
                        <div
                          role="alert"
                          aria-live="assertive"
                          className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs font-semibold leading-relaxed ${
                            toast.type === "success"
                              ? "border-emerald-300/70 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : toast.type === "error"
                              ? "border-red-300/70 bg-red-500/15 text-red-700 dark:text-red-300"
                              : "border-blue-300/70 bg-blue-500/15 text-blue-700 dark:text-blue-300"
                          }`}
                        >
                          <span className="mt-0.5 shrink-0">
                            {toast.type === "success" ? (
                              <CheckCircle2 size={16} />
                            ) : (
                              <AlertCircle size={16} />
                            )}
                          </span>
                          <span className="flex-1">{toast.message}</span>
                          <button
                            type="button"
                            onClick={closeToast}
                            aria-label={t.close}
                            className="rounded p-0.5 opacity-70 hover:opacity-100"
                          >
                            <X size={15} />
                          </button>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading || gateAnimation}
                        className="login-button-shimmer mt-1 flex h-[50px] w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 text-sm font-bold text-white shadow-[0_8px_28px_rgba(59,130,246,.35)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_38px_rgba(59,130,246,.5)] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 sm:h-[52px]"
                      >
                        {loading ? (
                          <>
                            <Loader2 size={18} className="animate-spin" />
                            <span className="truncate">{t.signingIn}</span>
                          </>
                        ) : (
                          <>
                            <LogIn size={18} />
                            <span className="truncate">{t.signIn}</span>
                          </>
                        )}
                      </button>
                    </form>

                    <div className="my-4 flex items-center gap-4">
                      <div
                        className={`h-px flex-1 ${
                          isDark ? "bg-blue-300/15" : "bg-slate-300/80"
                        }`}
                      />
                      <span
                        className={`text-xs ${
                          isDark ? "text-slate-400" : "text-slate-500"
                        }`}
                      >
                        {t.or}
                      </span>
                      <div
                        className={`h-px flex-1 ${
                          isDark ? "bg-blue-300/15" : "bg-slate-300/80"
                        }`}
                      />
                    </div>

                    <button
                      type="button"
                      disabled
                      title="Google authentication is not configured"
                      className={`flex h-[46px] w-full cursor-not-allowed items-center justify-center gap-3 rounded-2xl border text-sm font-semibold opacity-80 ${
                        isDark
                          ? "border-blue-300/20 bg-[#0b1b36]/80 text-slate-200"
                          : "border-slate-300/80 bg-white/80 text-slate-700"
                      }`}
                    >
                      <GoogleIcon />
                      <span className="truncate">{t.googleLogin}</span>
                    </button>
                  </>
                ) : (
                  <div>
                    <button
                      type="button"
                      onClick={() => switchView("login")}
                      className="mb-4 flex items-center gap-2 text-sm font-semibold text-blue-500 hover:underline"
                    >
                      <ArrowLeft size={16} />
                      <span className="truncate">{t.backToLogin}</span>
                    </button>
                    <div className="mb-4">
                      <div
                        className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl ${
                          isDark
                            ? "bg-blue-500/15 text-blue-400 shadow-[0_0_25px_rgba(59,130,246,.16)]"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        <KeyRound size={24} />
                      </div>
                      <h3
                        className={`truncate text-xl font-bold sm:text-2xl ${
                          isDark ? "text-white" : "text-slate-900"
                        }`}
                      >
                        {t.forgotTitle}
                      </h3>
                      <p
                        className={`mt-1.5 line-clamp-2 text-sm leading-6 ${
                          isDark ? "text-slate-300" : "text-slate-600"
                        }`}
                      >
                        {t.forgotDesc}
                      </p>
                    </div>
                    {resetSent ? (
                      <div
                        className={`flex gap-3 rounded-2xl border p-4 ${
                          isDark
                            ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
                            : "border-emerald-300 bg-emerald-50 text-emerald-800"
                        }`}
                      >
                        <CheckCircle2 size={22} className="shrink-0" />
                        <p className="text-sm font-semibold leading-6">
                          {t.resetSuccess}
                        </p>
                      </div>
                    ) : (
                      <form onSubmit={handleForgotPassword} className="space-y-3.5">
                        <div>
                          <label
                            className={`mb-1.5 block truncate text-xs font-bold ${
                              isDark ? "text-blue-100/90" : "text-slate-700"
                            }`}
                          >
                            {t.emailLabel}
                          </label>
                          <div className="relative">
                            <Mail
                              className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500"
                              size={18}
                            />
                            <input
                              type="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="name@school.com"
                              className={inputClass}
                            />
                          </div>
                        </div>
                        {toast && (
                          <div
                            role="alert"
                            aria-live="assertive"
                            className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs font-semibold leading-relaxed ${
                              toast.type === "success"
                                ? "border-emerald-300/70 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                : "border-red-300/70 bg-red-500/15 text-red-700 dark:text-red-300"
                            }`}
                          >
                            <span className="mt-0.5 shrink-0">
                              {toast.type === "success" ? (
                                <CheckCircle2 size={16} />
                              ) : (
                                <AlertCircle size={16} />
                              )}
                            </span>
                            <span className="flex-1">{toast.message}</span>
                            <button
                              type="button"
                              onClick={closeToast}
                              aria-label={t.close}
                              className="rounded p-0.5 opacity-70 hover:opacity-100"
                            >
                              <X size={15} />
                            </button>
                          </div>
                        )}
                        <button
                          type="submit"
                          disabled={loading}
                          className="flex h-[50px] w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 text-sm font-bold text-white shadow-lg shadow-blue-500/25 transition hover:-translate-y-0.5 disabled:opacity-60 sm:h-[52px]"
                        >
                          {loading ? (
                            <Loader2 size={18} className="animate-spin" />
                          ) : (
                            <Mail size={18} />
                          )}{" "}
                          <span className="truncate">
                            {loading ? t.signingIn : t.sendResetLink}
                          </span>
                        </button>
                      </form>
                    )}
                  </div>
                )}

                <div
                  className={`mt-4 border-t pt-3 text-center ${
                    isDark ? "border-blue-300/15" : "border-slate-300/75"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-center gap-2 text-blue-500">
                    <ShieldCheck size={14} className="shrink-0" />
                    <span className="truncate text-[11px] font-semibold">
                      {t.version}
                    </span>
                  </div>
                  <p
                    className={`truncate text-[10px] ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    © 2026 MaamulX ERP • Powered by Softvance Technologies
                  </p>
                </div>
              </div>

              {/* Mobile-only curated platform showcase & footer */}
              <div
                className={`rounded-[24px] border p-4 backdrop-blur-xl lg:hidden ${
                  isDark
                    ? "border-blue-500/30 bg-[#061a36]/75 text-white shadow-[0_12px_36px_rgba(2,8,23,0.45)]"
                    : "border-blue-300/60 bg-white/80 text-[#091e42] shadow-[0_12px_32px_rgba(30,100,180,0.12)]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <img
                    src={brandLogo}
                    alt="MaamulX ERP"
                    className="h-10 w-10 shrink-0 object-contain"
                  />
                  <div className="min-w-0">
                    <h2 className="text-base font-black leading-tight">
                      {lang === "so"
                        ? "Ku soo dhawoow"
                        : lang === "am"
                        ? "እንኳን ደህና መጡ"
                        : "Welcome to"}{" "}
                      <span className="text-blue-500">MaamulX ERP</span>
                    </h2>
                    <p
                      className={`mt-0.5 line-clamp-2 text-xs leading-5 ${
                        isDark ? "text-blue-100/75" : "text-slate-600"
                      }`}
                    >
                      {t.desc}
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 space-y-2.5">
                  {featureItems.map((item, index) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={`mob-feat-${index}`}
                        className={`flex items-center gap-3 rounded-2xl border p-2.5 ${
                          isDark
                            ? "border-blue-400/15 bg-white/[0.03]"
                            : "border-blue-200/70 bg-blue-50/50"
                        }`}
                      >
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            isDark
                              ? "bg-blue-500/20 text-blue-300"
                              : "bg-blue-600/10 text-blue-700"
                          }`}
                        >
                          <Icon size={17} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-xs font-bold">
                            {item.title}
                          </h3>
                          <p
                            className={`truncate text-[11px] ${
                              isDark ? "text-blue-100/70" : "text-slate-600"
                            }`}
                          >
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div
                  className={`mt-3.5 flex items-center justify-between gap-2 border-t pt-3 ${
                    isDark ? "border-blue-300/15" : "border-slate-200"
                  }`}
                >
                  <span
                    className={`text-[10px] font-medium ${
                      isDark ? "text-blue-100/65" : "text-slate-600"
                    }`}
                  >
                    © 2026 MaamulX ERP
                  </span>
                  <div
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${
                      isDark
                        ? "border-blue-400/50 bg-[#06152c]/80"
                        : "border-blue-500/40 bg-blue-600 text-white"
                    }`}
                  >
                    <span
                      className={`text-[8px] font-bold uppercase tracking-wider ${
                        isDark ? "text-blue-200/70" : "text-white/90"
                      }`}
                    >
                      Powered by
                    </span>
                    <img
                      src={softvanceLogo}
                      alt="Softvance Technologies"
                      className="h-3.5 w-auto object-contain"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
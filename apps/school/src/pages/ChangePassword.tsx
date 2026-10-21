import React, { useState, useEffect } from 'react';
import {
  Lock,
  KeyRound,
  CheckCircle2,
  WifiOff,
  ShieldCheck,
  HelpCircle,
  ArrowLeft,
  Sun,
  Moon,
  Globe,
  ShieldAlert,
  CheckCircle,
  Key,
  LogOut,
  Loader2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useApp, Language } from '../contexts/appContext';
import { useAuthStore } from '../lib/authStore';

// ============================================================
// TRANSLATIONS
// ============================================================

const translations = {
  so: {
    offline:
      'Qalabkaagu waa offline. Isbeddellada waxaa lagu keydin doonaa maxalli ahaan.',

    setupTitle: 'Dejinta Erayga Sirta & PIN-ka',

    setupDesc:
      'Fadlan beddel eraygaaga sirta ah ee ku meel gaarka ah si aad u adkayso xisaabtaada, isla markaana deji 4 lambar oo PIN ah.',

    pinChangeTitle: 'Beddelidda PIN-ka Amniga',

    pinChangeDesc:
      'Geli Password-kaaga akoonka si aad u xaqiijiso amniga, ka dibna deji PIN-kaaga cusub.',

    currentPass: 'Erayga Sirta ah ee Hadda (Login Password)',

    newPass: 'Erayga Sirta ah ee Cusub',

    confirmPass: 'Xaqiiji Erayga Sirta ah',

    pinLabel: 'PIN-ka Amniga (4 Lambar)',

    confirmPinLabel: 'Dib u geli PIN-ka Cusub',

    submitSave: 'Keydi oo Sii Soco',

    submitPin: 'Beddel PIN-ka',

    successMsg:
      'Waa lagu guulaystay in la keydiyo! Dashboard-ka ayaa furmaya...',

    mismatch:
      'Erayada sirta ah ee aad gelisay isku mid ma ahan.',

    tooShort:
      'Erayga sirta ah waa inuu ahaadaa ugu yaraan 6 xaraf.',

    pinError:
      'PIN-ku waa inuu noqdaa sax oo 4 lambar ah.',

    pinMismatch:
      'PIN-yada aad gelisay isku mid ma ahan.',

    passHint:
      'Ugu yaraan 6 xaraf oo ka kooban xarfo iyo lambarro.',

    pinHint:
      'Geli 4 lambar oo fudud oo aad xasuusan karto (tusaale: 1234).',

    wrongPass:
      'Erayga sirta ah ee hadda waa khalad. Fadlan dib u hubi.',

    backToLogin:
      'Ka bax oo Login ku laabo',

    infoTitle:
      'Amniga Akoonkaaga',

    infoPoint1:
      'PIN-ku wuxuu kuu sahlayaa inaad akoonka si dhakhso ah ugu furto.',

    infoPoint2:
      'Erayga sirta ah ee cusub waa inuu yahay mid adag oo la isku halayn karo.',

    infoPoint3:
      'Marnaba ha la wadaagin PIN-kaaga ama Password-kaaga dad kale.',

    saving:
      'Fadlan sug...',

    logout:
      'Ka baxaya...',

    sessionMissing:
      'Session-kaaga lama helin. Fadlan mar kale login samee.',

    updateFailed:
      'Password-ka waa la beddelay, laakiin profile-ka lama cusboonaysiin. Fadlan mar kale isku day.',
  },

  en: {
    offline:
      'Your device is offline. Changes will be saved locally.',

    setupTitle:
      'Security & Password Setup',

    setupDesc:
      'Please update your temporary password to secure your account and set a 4-digit security PIN.',

    pinChangeTitle:
      'Change Security PIN',

    pinChangeDesc:
      'Enter your current account password to verify identity, then set your new 4-digit PIN.',

    currentPass:
      'Current Account Password',

    newPass:
      'New Password',

    confirmPass:
      'Confirm New Password',

    pinLabel:
      'Security PIN (4 Digits)',

    confirmPinLabel:
      'Confirm New PIN',

    submitSave:
      'Save & Continue',

    submitPin:
      'Update PIN',

    successMsg:
      'Successfully saved! Opening your dashboard...',

    mismatch:
      'The passwords do not match. Please check again.',

    tooShort:
      'Password must be at least 6 characters long.',

    pinError:
      'PIN must be exactly 4 numeric digits.',

    pinMismatch:
      'The PINs do not match.',

    passHint:
      'At least 6 characters mixing letters and numbers.',

    pinHint:
      'Enter an easy-to-remember 4-digit code (e.g., 1234).',

    wrongPass:
      'Current password is incorrect. Please try again.',

    backToLogin:
      'Logout & Return to Login',

    infoTitle:
      'Account Security',

    infoPoint1:
      'Your PIN grants quick access without re-entering your full password.',

    infoPoint2:
      'Ensure your new password contains a strong mix of characters.',

    infoPoint3:
      'Never share your PIN or account password with anyone.',

    saving:
      'Please wait...',

    logout:
      'Logging out...',

    sessionMissing:
      'Your session could not be found. Please login again.',

    updateFailed:
      'Password was updated, but the profile could not be updated. Please try again.',
  },

  am: {
    offline:
      'መሳሪያዎ ኦፍላይን ነው። ለውጦቹ በአካባቢያዊ ማህደረ ትውስታ ይቀመጣሉ።',

    setupTitle:
      'የደህንነት እና የይለፍ ቃል ማስተካከያ',

    setupDesc:
      'እባክዎን የሂሳብዎን ደህንነት ለመጠበቅ የይለፍ ቃልዎን ያሻሽሉ እና 4 አኃዝ ፒን ኮድ ያዘጋጁ።',

    pinChangeTitle:
      'የፒን ኮድ ለውጥ',

    pinChangeDesc:
      'ደህንነትዎን ለማረጋገጥ የአሁኑን የይለፍ ቃል ያስገቡ እና አዲስ 4 አኃዝ ፒን ያዘጋጁ።',

    currentPass:
      'የአሁኑ የይለፍ ቃል',

    newPass:
      'አዲስ የይለፍ ቃል',

    confirmPass:
      'የይለፍ ቃል ያረጋግጡ',

    pinLabel:
      'የደህንነት ፒን (4 አኃዝ)',

    confirmPinLabel:
      'አዲስ ፒን ያረጋግጡ',

    submitSave:
      'አስቀምጥ እና ቀጥል',

    submitPin:
      'ፒን ቀይር',

    successMsg:
      'በተሳካ ሁኔታ ተቀምጧል! ዳሽቦርዱ እየተከፈተ ነው...',

    mismatch:
      'የይለፍ ቃሎቹ አይዛመዱም።',

    tooShort:
      'የይለፍ ቃል ቢያንስ 6 ፊደላት መሆን አለበት።',

    pinError:
      'ፒኑ በትክክል 4 አኃዝ መሆን አለበት።',

    pinMismatch:
      'ያስገቧቸው ፒኖች አይዛመዱም።',

    passHint:
      'ቢያንስ 6 ፊደላት እና ቁጥሮች ያሉት።',

    pinHint:
      'ለማስታወስ ቀላል የሆነ 4 አኃዝ ያስገቡ (ለምሳሌ 1234)።',

    wrongPass:
      'ያስገቡት የይለፍ ቃል የተሳሳተ ነው።',

    backToLogin:
      'ውጣ እና ወደ Login ተመለስ',

    infoTitle:
      'የመለያዎ ደህንነት',

    infoPoint1:
      'ፒን ኮዱ በቀላሉ እና በፍጥነት ወደ መለያዎ ለመግባት ይረዳዎታል።',

    infoPoint2:
      'አዲሱ የይለፍ ቃልዎ ጠንካራ መሆኑን ያረጋግጡ።',

    infoPoint3:
      'የይለፍ ቃልዎን ወይም ፒንዎን ለማንም አያጋሩ።',

    saving:
      'እባክዎ ይጠብቁ...',

    logout:
      'በመውጣት ላይ...',

    sessionMissing:
      'Session-kaaga lama helin. Fadlan mar kale login samee.',

    updateFailed:
      'Password-ka waa la beddelay laakiin profile-ka lama cusboonaysiin.',
  },
};

// ============================================================
// COMPONENT
// ============================================================

export const ChangePassword: React.FC = () => {
  const {
    darkMode,
    toggleTheme,
    language,
    setLanguage,
  } = useApp();

  const { user } = useAuthStore();

  const navigate = useNavigate();

  const t =
    translations[language as keyof typeof translations] ||
    translations.so;

  // ============================================================
  // STATE
  // ============================================================

  const [isFirstTimeUser, setIsFirstTimeUser] =
    useState<boolean>(true);

  const [currentPassword, setCurrentPassword] =
    useState('');

  const [newPassword, setNewPassword] =
    useState('');

  const [confirmPassword, setConfirmPassword] =
    useState('');

  const [pin, setPin] =
    useState('');

  const [confirmPin, setConfirmPin] =
    useState('');

  const [loading, setLoading] =
    useState(false);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [success, setSuccess] =
    useState(false);

  const [isOnline, setIsOnline] =
    useState<boolean>(navigator.onLine);

  // ============================================================
  // ONLINE / OFFLINE + FIRST TIME CHECK
  // ============================================================

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener(
      'online',
      handleOnline
    );

    window.addEventListener(
      'offline',
      handleOffline
    );

    const existingPin =
      localStorage.getItem(
        'maamulx_user_pin'
      );

    setIsFirstTimeUser(!existingPin);

    return () => {
      window.removeEventListener(
        'online',
        handleOnline
      );

      window.removeEventListener(
        'offline',
        handleOffline
      );
    };
  }, []);

  // ============================================================
  // LOGOUT
  // BACK BUTTON -> LOGOUT -> LOGIN
  // ============================================================

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setError(null);

    try {
      // Remove local security data first
      localStorage.removeItem(
        'maamulx_user_pin'
      );

      localStorage.removeItem(
        'pending_password_change'
      );

      // Clear Supabase session
      await supabase.auth.signOut();
    } catch (err) {
      console.error(
        'Logout error:',
        err
      );
    } finally {
      // ALWAYS return to login
      navigate('/login', {
        replace: true,
      });

      // Extra hard reload to guarantee
      // AuthStore/session is completely fresh
      setTimeout(() => {
        window.location.replace('/login');
      }, 50);
    }
  };

  // ============================================================
  // FINISH PASSWORD UPDATE
  // IMPORTANT:
  // HARD RELOAD PREVENTS OLD AuthStore STATE
  // FROM REDIRECTING BACK TO ChangePassword
  // ============================================================

  const finishPasswordUpdate = () => {
    setSuccess(true);

    setTimeout(() => {
      // React navigate can keep old AuthStore/profile state.
      // Full reload forces the app to initialize again.
      window.location.replace('/');
    }, 1200);
  };

  // ============================================================
  // SUBMIT
  // ============================================================

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (loading) return;

    setError(null);

    // ========================================================
    // PIN VALIDATION
    // ========================================================

    if (!/^\d{4}$/.test(pin)) {
      setError(t.pinError);
      return;
    }

    if (pin !== confirmPin) {
      setError(t.pinMismatch);
      return;
    }

    // ========================================================
    // FIRST TIME USER
    // ========================================================

    if (isFirstTimeUser) {
      if (!newPassword) {
        setError(t.tooShort);
        return;
      }

      if (newPassword !== confirmPassword) {
        setError(t.mismatch);
        return;
      }

      if (newPassword.length < 6) {
        setError(t.tooShort);
        return;
      }
    }

    setLoading(true);

    try {
      // ======================================================
      // FIRST TIME USER
      // ======================================================

      if (isFirstTimeUser) {
        if (!isOnline) {
          // Save locally until online
          localStorage.setItem(
            'maamulx_user_pin',
            pin
          );

          localStorage.setItem(
            'pending_password_change',
            'true'
          );

          finishPasswordUpdate();
          return;
        }

        // ----------------------------------------------------
        // GET CURRENT SESSION
        // ----------------------------------------------------

        const {
          data: sessionData,
          error: sessionError,
        } = await supabase.auth.getSession();

        if (
          sessionError ||
          !sessionData.session?.user
        ) {
          throw new Error(
            t.sessionMissing
          );
        }

        const authUser =
          sessionData.session.user;

        // ----------------------------------------------------
        // UPDATE SUPABASE AUTH PASSWORD
        // ----------------------------------------------------

        const {
          data: authData,
          error: authError,
        } =
          await supabase.auth.updateUser({
            password: newPassword,
          });

        if (authError) {
          throw authError;
        }

        const authUserId =
          authData.user?.id ||
          authUser.id;

        // ----------------------------------------------------
        // UPDATE USERS PROFILE
        // IMPORTANT:
        // must_change_password = false
        // ----------------------------------------------------

        const {
          error: profileError,
        } = await supabase
          .from('users')
          .update({
            must_change_password: false,
          })
          .eq(
            'id',
            authUserId
          );

        if (profileError) {
          throw profileError;
        }

        // ----------------------------------------------------
        // VERIFY DB UPDATE
        // ----------------------------------------------------

        const {
          data: updatedProfile,
          error: verifyError,
        } = await supabase
          .from('users')
          .select(
            'must_change_password'
          )
          .eq(
            'id',
            authUserId
          )
          .maybeSingle();

        if (verifyError) {
          throw verifyError;
        }

        if (
          updatedProfile &&
          updatedProfile.must_change_password ===
            true
        ) {
          throw new Error(
            t.updateFailed
          );
        }

        // ----------------------------------------------------
        // SAVE PIN ONLY AFTER EVERYTHING SUCCEEDS
        // ----------------------------------------------------

        localStorage.setItem(
          'maamulx_user_pin',
          pin
        );

        localStorage.removeItem(
          'pending_password_change'
        );

        // ----------------------------------------------------
        // GO TO DASHBOARD
        // ----------------------------------------------------

        finishPasswordUpdate();

        return;
      }

      // ======================================================
      // EXISTING USER - CHANGE PIN ONLY
      // ======================================================

      if (isOnline) {
        if (!user?.email) {
          throw new Error(
            t.sessionMissing
          );
        }

        // ----------------------------------------------------
        // VERIFY CURRENT PASSWORD
        // ----------------------------------------------------

        const {
          error: signInError,
        } =
          await supabase.auth.signInWithPassword(
            {
              email: user.email,
              password:
                currentPassword,
            }
          );

        if (signInError) {
          setError(t.wrongPass);
          setLoading(false);
          return;
        }
      }

      // ------------------------------------------------------
      // SAVE PIN
      // ------------------------------------------------------

      localStorage.setItem(
        'maamulx_user_pin',
        pin
      );

      localStorage.removeItem(
        'pending_password_change'
      );

      // ------------------------------------------------------
      // DASHBOARD
      // ------------------------------------------------------

      finishPasswordUpdate();
    } catch (err: any) {
      console.error(
        'Change password error:',
        err
      );

      setError(
        err?.message ||
          'Wax khalad ah ayaa dhacay intii la keydinayay.'
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <div
      className={`fixed inset-0 z-[99999] p-4 sm:p-6 md:p-8 flex items-center justify-center transition-colors duration-300 overflow-y-auto font-sans ${
        darkMode
          ? 'bg-[#0B1120] text-[#F8FAFC]'
          : 'bg-[#F8FAFC] text-[#0F172A]'
      }`}
    >
      {/* ======================================================
          BACKGROUND
      ====================================================== */}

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
                background:
                  'radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)',
                boxShadow:
                  'inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)',
              }}
            />

            <div
              className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40"
              style={{
                background:
                  'radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)',
                boxShadow:
                  '0 0 100px rgba(59, 130, 246, 0.4)',
              }}
            />
          </>
        )}

        {!darkMode && (
          <>
            <div className="absolute top-[15%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />

            <div className="absolute top-[18%] -right-[80px] w-[220px] h-[220px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
          </>
        )}

        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59, 130, 246, ${
              darkMode
                ? '0.22'
                : '0.08'
            }), transparent)`,
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${
              darkMode
                ? 'rgba(255, 255, 255, 0.07)'
                : 'rgba(15, 23, 42, 0.035)'
            } 1.4px, transparent 1.4px)`,
            backgroundSize:
              '28px 28px',
          }}
        />

        <svg
          className="w-full h-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient
              id="waveRibbonGrad"
              x1="0%"
              y1="100%"
              x2="100%"
              y2="0%"
            >
              <stop
                offset="0%"
                stopColor="#3B82F6"
                stopOpacity="0.2"
              />

              <stop
                offset="35%"
                stopColor="#60A5FA"
                stopOpacity="1"
              />

              <stop
                offset="70%"
                stopColor="#3B82F6"
                stopOpacity="0.8"
              />

              <stop
                offset="100%"
                stopColor="#1D4ED8"
                stopOpacity="0.2"
              />
            </linearGradient>

            <filter
              id="glow"
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
            >
              <feGaussianBlur
                stdDeviation={
                  darkMode ? '6' : '2'
                }
                result="blur"
              />

              <feComposite
                in="SourceGraphic"
                in2="blur"
                operator="over"
              />
            </filter>
          </defs>

          <g
            filter="url(#glow)"
            style={{
              stroke:
                'url(#waveRibbonGrad)',
              strokeWidth:
                darkMode
                  ? '2px'
                  : '1.2px',
              fill: 'none',
              opacity:
                darkMode
                  ? 0.95
                  : 0.65,
            }}
          >
            <path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" />

            <path
              d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365"
              opacity="0.7"
            />

            <path
              d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350"
              opacity="0.4"
            />
          </g>
        </svg>
      </div>

      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <div className="relative z-10 max-w-4xl w-full my-auto space-y-4">

        {/* ====================================================
            TOP BAR
        ==================================================== */}

        <div className="flex items-center justify-between">

          {/* BACK / LOGOUT */}

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
              darkMode
                ? 'bg-[#1F2937]/80 text-slate-300 hover:bg-[#374151] border border-slate-700/80 backdrop-blur-md'
                : 'bg-white/80 text-slate-700 hover:bg-slate-100 border border-slate-200/80 shadow-sm backdrop-blur-md'
            }`}
          >
            {loggingOut ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowLeft className="w-4 h-4" />
            )}

            <span>
              {loggingOut
                ? t.logout
                : t.backToLogin}
            </span>
          </button>

          {/* LANGUAGE + THEME */}

          <div className="flex items-center gap-2">

            {/* LANGUAGE */}

            <div className="relative flex items-center">
              <Globe className="absolute left-2.5 w-3.5 h-3.5 text-blue-500 pointer-events-none" />

              <select
                value={language}
                onChange={(e) =>
                  setLanguage(
                    e.target.value as Language
                  )
                }
                className={`pl-8 pr-2 py-1.5 text-xs font-bold uppercase rounded-xl border outline-none cursor-pointer backdrop-blur-md ${
                  darkMode
                    ? 'bg-[#1F2937]/80 border-slate-700 text-white'
                    : 'bg-white/80 border-slate-200 text-slate-800'
                }`}
              >
                <option value="so">
                  SO
                </option>

                <option value="en">
                  EN
                </option>

                <option value="am">
                  AM
                </option>
              </select>
            </div>

            {/* THEME */}

            <button
              type="button"
              onClick={toggleTheme}
              className={`p-2 rounded-xl border transition cursor-pointer backdrop-blur-md ${
                darkMode
                  ? 'bg-[#1F2937]/80 border-slate-700 text-amber-400'
                  : 'bg-white/80 border-slate-200 text-slate-700 shadow-sm'
              }`}
            >
              {darkMode ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* ====================================================
            OFFLINE
        ==================================================== */}

        {!isOnline && (
          <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 px-4 py-2.5 rounded-2xl text-xs font-medium">
            <WifiOff className="w-4 h-4 shrink-0" />

            <span>
              {t.offline}
            </span>
          </div>
        )}

        {/* ====================================================
            MAIN CARD
        ==================================================== */}

        <div
          className={`grid grid-cols-1 md:grid-cols-12 rounded-3xl backdrop-blur-xl overflow-hidden transition-all duration-300 border ${
            darkMode
              ? 'bg-[#111827]/85 border-blue-500/30 shadow-[0_0_50px_rgba(59,130,246,0.25)] ring-1 ring-blue-500/20'
              : 'bg-white/90 border-slate-200/80 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.15)]'
          }`}
        >

          {/* ==================================================
              LEFT INFORMATION PANEL
          ================================================== */}

          <div
            className={`md:col-span-5 p-6 sm:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r ${
              darkMode
                ? 'border-slate-800/80 bg-blue-950/20'
                : 'border-slate-100 bg-blue-50/40'
            }`}
          >
            <div>

              {/* ICON */}

              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${
                  darkMode
                    ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                    : 'bg-blue-100 text-blue-600 border border-blue-200 shadow-sm'
                }`}
              >
                {isFirstTimeUser ? (
                  <KeyRound className="w-6 h-6" />
                ) : (
                  <ShieldAlert className="w-6 h-6" />
                )}
              </div>

              {/* TITLE */}

              <h2 className="text-xl font-black mb-2">
                {isFirstTimeUser
                  ? t.setupTitle
                  : t.pinChangeTitle}
              </h2>

              {/* DESCRIPTION */}

              <p
                className={`text-xs leading-relaxed mb-6 ${
                  darkMode
                    ? 'text-slate-400'
                    : 'text-slate-600'
                }`}
              >
                {isFirstTimeUser
                  ? t.setupDesc
                  : t.pinChangeDesc}
              </p>

              {/* SECURITY POINTS */}

              <div className="space-y-3.5 pt-2">

                <h3 className="text-xs font-bold uppercase tracking-wider text-blue-500">
                  {t.infoTitle}
                </h3>

                <div className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />

                  <p
                    className={`text-xs ${
                      darkMode
                        ? 'text-slate-300'
                        : 'text-slate-700'
                    }`}
                  >
                    {t.infoPoint1}
                  </p>
                </div>

                <div className="flex items-start gap-2.5">
                  <Key className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />

                  <p
                    className={`text-xs ${
                      darkMode
                        ? 'text-slate-300'
                        : 'text-slate-700'
                    }`}
                  >
                    {t.infoPoint2}
                  </p>
                </div>

                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />

                  <p
                    className={`text-xs ${
                      darkMode
                        ? 'text-slate-300'
                        : 'text-slate-700'
                    }`}
                  >
                    {t.infoPoint3}
                  </p>
                </div>

              </div>
            </div>

            {/* FOOTER */}

            <div className="mt-8 pt-4 border-t border-slate-700/20 text-[11px] text-slate-500 font-medium">
              MaamulX Enterprise Security System
            </div>
          </div>

          {/* ==================================================
              RIGHT FORM
          ================================================== */}

          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">

            {/* ERROR */}

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-2xl text-xs mb-4">
                {error}
              </div>
            )}

            {/* SUCCESS */}

            {success ? (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-8 rounded-2xl text-center flex flex-col items-center gap-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 animate-bounce" />

                <p className="font-bold text-sm">
                  {t.successMsg}
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-4"
              >

                {/* =================================================
                    FIRST TIME PASSWORD
                ================================================= */}

                {isFirstTimeUser && (
                  <>
                    {/* NEW PASSWORD */}

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        {t.newPass}
                      </label>

                      <div className="relative">
                        <Lock className="absolute left-3.5 top-3.5 w-4 h-4 opacity-40" />

                        <input
                          type="password"
                          required
                          autoComplete="new-password"
                          value={newPassword}
                          onChange={(e) =>
                            setNewPassword(
                              e.target.value
                            )
                          }
                          placeholder="••••••••"
                          className={`w-full border rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-all ${
                            darkMode
                              ? 'bg-[#1F2937]/90 border-slate-700 text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-900'
                          }`}
                        />
                      </div>

                      <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                        <HelpCircle className="w-3 h-3 text-blue-500" />

                        {t.passHint}
                      </p>
                    </div>

                    {/* CONFIRM PASSWORD */}

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        {t.confirmPass}
                      </label>

                      <div className="relative">
                        <Lock className="absolute left-3.5 top-3.5 w-4 h-4 opacity-40" />

                        <input
                          type="password"
                          required
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) =>
                            setConfirmPassword(
                              e.target.value
                            )
                          }
                          placeholder="••••••••"
                          className={`w-full border rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-all ${
                            darkMode
                              ? 'bg-[#1F2937]/90 border-slate-700 text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-900'
                          }`}
                        />
                      </div>
                    </div>

                    <hr
                      className={`my-2 ${
                        darkMode
                          ? 'border-slate-800'
                          : 'border-slate-200'
                      }`}
                    />
                  </>
                )}

                {/* =================================================
                    EXISTING USER CURRENT PASSWORD
                ================================================= */}

                {!isFirstTimeUser && (
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      {t.currentPass}
                    </label>

                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-blue-500 opacity-70" />

                      <input
                        type="password"
                        required
                        autoComplete="current-password"
                        value={currentPassword}
                        onChange={(e) =>
                          setCurrentPassword(
                            e.target.value
                          )
                        }
                        placeholder="••••••••"
                        className={`w-full border rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-all ${
                          darkMode
                            ? 'bg-[#1F2937]/90 border-slate-700 text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-900'
                        }`}
                      />
                    </div>
                  </div>
                )}

                {/* =================================================
                    PIN
                ================================================= */}

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    {t.pinLabel}
                  </label>

                  <div className="relative">
                    <ShieldCheck className="absolute left-3.5 top-3.5 w-4 h-4 opacity-40" />

                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      required
                      autoComplete="off"
                      value={pin}
                      onChange={(e) =>
                        setPin(
                          e.target.value.replace(
                            /\D/g,
                            ''
                          )
                        )
                      }
                      placeholder="••••"
                      className={`w-full border rounded-2xl pl-10 pr-4 py-2.5 text-center text-xl tracking-[0.4em] font-bold focus:outline-none focus:border-blue-500 transition-all ${
                        darkMode
                          ? 'bg-[#1F2937]/90 border-slate-700 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>

                  <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                    <HelpCircle className="w-3 h-3 text-blue-500" />

                    {t.pinHint}
                  </p>
                </div>

                {/* =================================================
                    CONFIRM PIN
                ================================================= */}

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    {t.confirmPinLabel}
                  </label>

                  <div className="relative">
                    <ShieldCheck className="absolute left-3.5 top-3.5 w-4 h-4 opacity-40" />

                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      required
                      autoComplete="off"
                      value={confirmPin}
                      onChange={(e) =>
                        setConfirmPin(
                          e.target.value.replace(
                            /\D/g,
                            ''
                          )
                        )
                      }
                      placeholder="••••"
                      className={`w-full border rounded-2xl pl-10 pr-4 py-2.5 text-center text-xl tracking-[0.4em] font-bold focus:outline-none focus:border-blue-500 transition-all ${
                        darkMode
                          ? 'bg-[#1F2937]/90 border-slate-700 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>
                </div>

                {/* =================================================
                    SUBMIT
                ================================================= */}

                <button
                  type="submit"
                  disabled={
                    loading ||
                    loggingOut
                  }
                  className={`w-full text-white font-bold py-3.5 px-4 rounded-2xl transition duration-200 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed mt-2 flex items-center justify-center gap-2 ${
                    darkMode
                      ? 'bg-blue-600 hover:bg-blue-500 shadow-[0_0_25px_rgba(37,99,235,0.4)]'
                      : 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/30'
                  }`}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />

                      <span>
                        {t.saving}
                      </span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />

                      <span>
                        {isFirstTimeUser
                          ? t.submitSave
                          : t.submitPin}
                      </span>
                    </>
                  )}
                </button>

              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { AlertCircle, RefreshCw, LogOut, WifiOff, HelpCircle, ShieldAlert } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useApp } from '../contexts/appContext';

// Translations Dictionary (Somali, English, Amharic)
const translations = {
  so: {
    offline: 'Qalabkaagu waa offline. Fadlan ku xidh internet si aad u cusboonaysiiso diiwaanka.',
    title: 'Diiwaangelintii Waa Dhacday',
    desc: 'Waqtigii adeegga (subscription) ee xisaabtaan wuu dhacay. Fadlan la xiriir maamulaha ama soo geli furaha cusboonaysiinta si aad u sii waddo shaqada.',
    codeLabel: 'Furaha Cusboonaysiinta (License Key)',
    codeHint: 'Geli furaha saxda ah ee uu maamuluhu ku siiyay.',
    submit: 'Cusboonaysii Adeegga',
    logout: 'Ka bax (Logout)',
    successMsg: 'Waa lagu guulaystay in la cusboonaysiiyo! Bogga ayaa dib kuu celinaya...',
    errorMsg: 'Furaha aad gelisay waa khaldan yahay ama wuu dhacay.',
  },
  en: {
    offline: 'Your device is offline. Please connect to the internet to renew.',
    title: 'Subscription Expired',
    desc: 'The subscription for this account has expired. Please contact the administrator or enter a renewal key to continue.',
    codeLabel: 'License Key',
    codeHint: 'Enter the valid renewal key provided by your admin.',
    submit: 'Renew Subscription',
    logout: 'Log Out',
    successMsg: 'Successfully renewed! Redirecting you...',
    errorMsg: 'The key you entered is invalid or expired.',
  },
  am: {
    offline: 'መሳሪያዎ ኦፍላይን ነው። ለማደስ እባክዎ ከኢንተርኔት ጋር ይገናኙ።',
    title: 'የደንበኝነት ምዝገባ ጊዜው አልፎበታል',
    desc: 'የዚህ መለያ የደንበኝነት ምዝገባ ጊዜው አልፎበታል። እባክዎን አስተዳዳሪውን ያነጋግሩ ወይም የማደሻ ቁልፍ ያስገቡ።',
    codeLabel: 'የፈቃድ ቁልፍ (License Key)',
    codeHint: 'በአስተዳዳሪው የተሰጠውን ትክክለኛ ቁልፍ ያስገቡ።',
    submit: 'አገልግሎቱን አድስ',
    logout: 'ውጣ (Logout)',
    successMsg: 'በተሳካ ሁኔታ ታድሷል! ወደ ዋናው ገጽ በመመለስ ላይ...',
    errorMsg: 'ያስገቡት ቁልፍ ትክክል አይደለም ወይም ጊዜው አልፎበታል።',
  },
};

export const SubscriptionExpired: React.FC = () => {
  const { darkMode, language } = useApp();
  const t = translations[language as keyof typeof translations] || translations.so;

  const [licenseKey, setLicenseKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleRenew = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isOnline) {
      setError(t.offline);
      return;
    }

    if (!licenseKey.trim()) {
      setError(t.errorMsg);
      return;
    }

    setLoading(true);

    try {
      // Halkan waxaad ku xiriirin kartaa habraacaaga cusboonaysiinta (tusaale ahaan hubinta license key-ga database-ka)
      // Tusaale ahaan: Hilibka ama validation-kaaga halkan ayuu ka dhacayaa
      
      // Hal mar oo tijaabo ah:
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not found');

      // Tusaale: Update subscription status table haddii uu jiro
      /*
      const { error: dbError } = await supabase
        .from('subscriptions')
        .update({ status: 'active', expires_at: ... })
        .eq('user_id', user.id);
      if (dbError) throw dbError;
      */

      setSuccess(true);
      setTimeout(() => {
        window.location.href = '/';
      }, 2000);
    } catch (err: any) {
      setError(err.message || t.errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  const cardClassName = `relative rounded-3xl p-6 sm:p-8 backdrop-blur-md overflow-hidden transition-all duration-300 ${
    darkMode 
      ? 'bg-[#111827]/90 border border-red-500/25 shadow-[0_0_25px_-5px_rgba(239,68,68,0.15)]' 
      : 'bg-white/95 border border-red-500/30 shadow-[0_20px_50px_rgba(15,23,42,0.12)]'
  }`;

  return (
    <div
      className={`relative min-h-screen p-4 sm:p-6 md:p-8 flex items-center justify-center transition-colors duration-300 overflow-x-hidden font-sans ${
        darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
      }`}
    >
      {/* Background Ambient Layers */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && (
          <div
            className="absolute rounded-full filter blur-[24px] animate-pulse"
            style={{
              bottom: '-720px',
              left: '-150px',
              width: '750px',
              height: '750px',
              background: 'radial-gradient(circle at 50% 50%, rgba(254, 202, 202, 1) 0%, rgba(239, 68, 68, 0.95) 25%, rgba(185, 28, 28, 0.5) 50%, rgba(11, 17, 32, 0) 75%)',
              boxShadow: 'inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(239, 68, 68, 0.6)'
            }}
          />
        )}
      </div>

      <div className="relative z-10 max-w-md w-full space-y-6 my-8">
        {!isOnline && (
          <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 px-4 py-2.5 rounded-2xl text-xs font-medium">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>{t.offline}</span>
          </div>
        )}

        <div className={cardClassName}>
          <div className="w-14 h-14 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center mb-6 border border-red-500/20">
            <ShieldAlert className="w-6 h-6" />
          </div>

          <h1 className="text-2xl font-black mb-2">{t.title}</h1>
          <p className={`text-xs sm:text-sm mb-6 leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            {t.desc}
          </p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-2xl text-xs mb-4 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-5 rounded-2xl text-center flex flex-col items-center gap-2">
              <RefreshCw className="w-8 h-8 text-green-500 animate-spin" />
              <p className="font-medium text-sm">{t.successMsg}</p>
            </div>
          ) : (
            <form onSubmit={handleRenew} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">{t.codeLabel}</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={licenseKey}
                    onChange={(e) => setLicenseKey(e.target.value)}
                    placeholder="XXXX-XXXX-XXXX-XXXX"
                    className={`w-full border rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 transition-colors uppercase tracking-wider ${
                      darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-gray-900'
                    }`}
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                  <HelpCircle className="w-3 h-3" /> {t.codeHint}
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3.5 px-4 rounded-2xl transition duration-200 disabled:opacity-50 shadow-lg shadow-red-500/30 mt-2 cursor-pointer flex items-center justify-center gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                {loading ? 'Fadlan sug...' : t.submit}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className={`w-full font-semibold py-3 px-4 rounded-2xl transition duration-200 flex items-center justify-center gap-2 border cursor-pointer ${
                  darkMode 
                    ? 'border-slate-700 hover:bg-slate-800 text-slate-300' 
                    : 'border-slate-200 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <LogOut className="w-4 h-4" />
                {t.logout}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
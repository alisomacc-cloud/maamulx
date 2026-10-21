import React, { useState, useEffect } from "react";
import { Wifi, WifiOff } from "lucide-react";

export function NetworkSensor({ darkMode }: { darkMode: boolean }) {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [showToast, setShowToast] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>("");

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setToastMessage("Connection restored (Online mode)");
      setShowToast(true);
      // Waxaa la dhigay 5000ms (5 ilbiriqsi) sidii aad codsatay
      setTimeout(() => setShowToast(false), 5000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setToastMessage("No internet connection - Offline mode active");
      setShowToast(true);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Haddii uu online yahay oo uusan jirin wax Toast ah oo la tusayo, waxba soo bandhig maayo (null)
  if (isOnline && !showToast) {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center">
      {showToast && (
        <div className={`px-4 py-3 rounded-2xl shadow-2xl border flex items-center gap-3 transition-all animate-bounce ${
          isOnline 
            ? darkMode ? "bg-emerald-950/90 border-emerald-500/40 text-emerald-300" : "bg-emerald-50 border-emerald-300 text-emerald-800"
            : darkMode ? "bg-amber-950/90 border-amber-500/40 text-amber-300" : "bg-amber-50 border-amber-300 text-amber-800"
        }`}>
          {isOnline ? <Wifi size={18} className="text-emerald-500" /> : <WifiOff size={18} className="text-amber-500" />}
          <div className="text-xs font-bold">
            <p>{toastMessage}</p>
          </div>
        </div>
      )}
      {!showToast && !isOnline && (
        <div className={`px-3 py-2 rounded-xl shadow-lg border flex items-center gap-2 text-[11px] font-bold backdrop-blur-md ${
          darkMode ? "bg-slate-900/80 border-amber-500/30 text-amber-400" : "bg-white/90 border-amber-300 text-amber-700"
        }`}>
          <WifiOff size={14} className="text-amber-500" />
          <span>Offline Mode</span>
        </div>
      )}
    </div>
  );
}
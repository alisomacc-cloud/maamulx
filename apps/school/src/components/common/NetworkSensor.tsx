
import React, { useState, useEffect } from "react";
import { Wifi, WifiOff } from "lucide-react";

export function NetworkSensor({ darkMode = true }: { darkMode?: boolean }) {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [showToast, setShowToast] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>("");

  useEffect(() => {
    let toastTimer: ReturnType<typeof setTimeout>;

    const showTemporaryToast = (message: string) => {
      clearTimeout(toastTimer);

      setToastMessage(message);
      setShowToast(true);

      toastTimer = setTimeout(() => {
        setShowToast(false);
      }, 5000);
    };

    const handleOnline = () => {
      setIsOnline(true);
      showTemporaryToast("Connection restored (Online mode)");
    };

    const handleOffline = () => {
      setIsOnline(false);
      showTemporaryToast(
        "No internet connection - Offline mode active"
      );
    };

    // Haddii page-ku markii horeba offline yahay
    if (!navigator.onLine) {
      showTemporaryToast(
        "No internet connection - Offline mode active"
      );
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      clearTimeout(toastTimer);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Toast-ka marka uu dhammaado waxba ha soo bandhigin
  if (!showToast) {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center">
      <div
        className={`px-4 py-3 rounded-2xl shadow-2xl border flex items-center gap-3 transition-all ${
          isOnline
            ? darkMode
              ? "bg-emerald-950/90 border-emerald-500/40 text-emerald-300"
              : "bg-emerald-50 border-emerald-300 text-emerald-800"
            : darkMode
              ? "bg-amber-950/90 border-amber-500/40 text-amber-300"
              : "bg-amber-50 border-amber-300 text-amber-800"
        }`}
      >
        {isOnline ? (
          <Wifi size={18} className="text-emerald-500" />
        ) : (
          <WifiOff size={18} className="text-amber-500" />
        )}

        <div className="text-xs font-bold">
          <p>{toastMessage}</p>
        </div>
      </div>
    </div>
  );
}

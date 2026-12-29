
import React from "react";
import { RefreshCw } from "lucide-react";

interface CustomLoaderProps {
  message?: string;
}

export function CustomLoader({
  message = "Loading MaamulX Systems...",
}: CustomLoaderProps) {
  return (
    <div className="flex min-h-[220px] w-full flex-col items-center justify-center px-4 py-16 space-y-4">

      <div className="relative">
        <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center animate-pulse shadow-lg shadow-emerald-500/10">
          <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>

        <div className="absolute -inset-2 rounded-[28px] border border-emerald-500/10 animate-ping" />
      </div>

      <div className="text-center">
        <h4 className="text-sm font-bold tracking-wide text-emerald-700 dark:text-emerald-400">
          {message}
        </h4>

        <p className="text-[11px] text-slate-400 mt-1">
          Please wait while we securely fetch your data.
        </p>
      </div>
    </div>
  );
}

export default CustomLoader;

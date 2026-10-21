import React from "react";
import { Loader2, RefreshCw } from "lucide-react";

export function CustomLoader({ message = "Loading MaamulX Systems..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 space-y-4">
      <div className="relative">
        <div className="w-16 h-16 rounded-3xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center animate-pulse">
          <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
        </div>
      </div>
      <div className="text-center">
        <h4 className="text-sm font-bold tracking-wide">{message}</h4>
        <p className="text-[11px] text-slate-400 mt-1">Please wait while we securely fetch your data.</p>
      </div>
    </div>
  );
}
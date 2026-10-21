import React from "react";
import { Link } from "react-router-dom";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function Unauthorized() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-6">
      <div className="text-center max-w-md">

        <div className="mx-auto mb-6 w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
          <ShieldAlert
            size={32}
            className="text-red-400"
          />
        </div>

        <h1 className="text-2xl font-bold text-white mb-2">
          Access Denied
        </h1>

        <p className="text-slate-400 mb-6">
          You do not have permission to access this page.
        </p>

        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white hover:bg-blue-500 transition"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

      </div>
    </div>
  );
}
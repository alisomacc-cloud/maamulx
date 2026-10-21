import React from "react";

export const ExamResults: React.FC = () => {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-black tracking-tight">Exam Results & Grading</h1>
      <div className="p-6 rounded-2xl border bg-card shadow-sm">
        <p className="text-sm text-slate-500">Select a class and subject to view or upload student results.</p>
        {/* Halkan waxaad ku darsan kartaa miiska (table) ama foomka natiijooyinka */}
      </div>
    </div>
  );
};
export default ExamResults;
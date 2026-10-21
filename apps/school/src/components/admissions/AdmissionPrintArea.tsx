import React, {
  useEffect,
} from "react";

import StudentIdCard from "./StudentIdCard";
import ExamTicket from "./ExamTicket";

import type {
  AdmissionPrintAreaProps,
} from "./admissionTypes";

export default function AdmissionPrintArea({
  mode,
  student,
  school,
  branch,
  classInfo,
  exam,
  language = "en",
  theme = "light",
  qrUrl,
  autoPrint = false,
}: AdmissionPrintAreaProps) {
  useEffect(() => {
    if (!autoPrint) return;

    const timer = window.setTimeout(() => {
      window.print();
    }, 350);

    return () => {
      window.clearTimeout(timer);
    };
  }, [autoPrint]);

  const showIdCard =
    mode === "id-card" ||
    mode === "both";

  const showExamTicket =
    mode === "exam-ticket" ||
    mode === "both";

  return (
    <div
      className={`admission-print-area admission-print-${mode}`}
      data-theme={theme}
      data-language={language}
      data-print-mode={mode}
    >
      {showIdCard && (
        <div className="print-item admission-print-id-card">
          <StudentIdCard
            student={student}
            school={school}
            branch={branch}
            classInfo={classInfo}
            language={language}
            theme={theme}
            qrUrl={qrUrl}
          />
        </div>
      )}

      {showExamTicket && (
        <div className="print-item admission-print-exam-ticket">
          <ExamTicket
            student={student}
            school={school}
            branch={branch}
            exam={exam}
            classInfo={classInfo}
            language={language}
            theme={theme}
            qrUrl={qrUrl}
          />
        </div>
      )}
    </div>
  );
}
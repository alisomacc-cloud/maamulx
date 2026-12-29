import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowDownToLine,
  BarChart3,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Download,
  FileSpreadsheet,
  Filter,
  GraduationCap,
  RefreshCw,
  Search,
  ShieldCheck,
  UserRoundCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import { useApp } from "../contexts/appContext";
import { useAuthStore } from "../lib/authStore";
import CalendarDatePicker from "../components/CalendarDatePicker";
import { db } from "../offline/db";

type Role = "owner" | "manager" | "";
type Category =
  | "students"
  | "financial"
  | "attendance"
  | "academic"
  | "staff"
  | "admissions";

type Profile = {
  id?: string;
  school_id?: string | null;
  school_branch_id?: string | null;
  role_name?: string | null;
  role_key?: string | null;
  user_role?: string | null;
  role?: string | { name?: string | null } | null;
};

type Branch = {
  id: string;
  branch_name: string;
  branch_code?: string | null;
  status?: string | null;
};

type Student = {
  id: string;
  school_id: string;
  school_branch_id: string | null;
  first_name: string;
  second_name?: string | null;
  last_name: string;
  admission_number?: string | null;
  gender?: string | null;
  status?: string | null;
  admission_date?: string | null;
  created_at?: string | null;
};

type Payment = {
  id: string;
  student_id?: string | null;
  school_branch_id?: string | null;
  amount_paid?: number | string | null;
  status?: string | null;
  payment_date?: string | null;
  payment_date_actual?: string | null;
  payment_method?: string | null;
  transaction_reference?: string | null;
  students?: {
    id: string;
    school_id: string;
    school_branch_id?: string | null;
  } | null;
};

type AttendanceRecord = {
  id: string;
  student_id?: string | null;
  class_id?: string | null;
  school_branch_id?: string | null;
  attendance_date: string;
  status?: string | null;
};

type Exam = {
  id: string;
  exam_name?: string | null;
  exam_date?: string | null;
  school_branch_id?: string | null;
  results_published?: boolean | null;
  results_status?: string | null;
  class_name?: string | null;
  subject?: string | null;
};

type ExamResult = {
  id: string;
  exam_id?: string | null;
  percentage?: number | string | null;
  is_absent?: boolean | null;
};

type StaffMember = {
  id: string;
  school_branch_id?: string | null;
  status?: string | null;
  is_archived?: boolean | null;
  staff_role?: string | null;
  first_name?: string | null;
  last_name?: string | null;
};

type FeeDefinition = {
  id: string;
  fee_name?: string | null;
  amount?: number | string | null;
  school_branch_id?: string | null;
  is_active?: boolean | null;
};

type ReportRow = {
  id: string;
  name: string;
  detail: string;
  amount: number;
  status: string;
  date: string;
};

const PROFILE_CACHE = "maamulx_teacher_assignments_profile_v1";
const CLASS_PROFILE_CACHE = "maamulx_classes_profile_v1";

function readCache<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function reportsCacheId(
  schoolId: string,
  userId: string,
  role: Role,
  branchId: string | null,
) {
  return [schoolId, userId, role, branchId || "all"].join("::");
}

function normalizeRole(value: unknown) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
}

function getRole(profile: Profile | null): Role {
  const raw =
    profile?.role_name ||
    profile?.role_key ||
    profile?.user_role ||
    (typeof profile?.role === "string"
      ? profile.role
      : profile?.role?.name);

  const role = normalizeRole(raw);

  if (
    [
      "owner",
      "school owner",
      "schoolowner",
      "school admin",
      "school administrator",
      "super admin",
      "superadmin",
    ].includes(role)
  ) {
    return "owner";
  }

  if (
    [
      "manager",
      "school manager",
      "branch manager",
      "school branch manager",
    ].includes(role)
  ) {
    return "manager";
  }

  return "";
}

function asNumber(value: unknown): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function inDateRange(
  value: string | null | undefined,
  from: string,
  to: string,
) {
  if (!from && !to) return true;
  if (!value) return false;

  const date = value.slice(0, 10);
  return (!from || date >= from) && (!to || date <= to);
}

function money(value: number, currency = "ETB", locale = "en-ET") {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString()}`;
  }
}

function downloadCSV(filename: string, rows: string[][]) {
  if (!rows.length) return;

  const csv = rows
    .map((row) =>
      row
        .map((value) => {
          const safe = /^[\s]*[=+\-@]/.test(value) ? `'${value}` : value;
          return `"${safe.replace(/"/g, '""')}"`;
        })
        .join(","),
    )
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type AppLanguage = "en" | "so" | "am";

const reportTranslations: Record<AppLanguage, Record<string, string>> = {
  en: {
    "pageTitle": "Reports & Analytics", "pageDescription": "School reports, finances and academic performance.",
    "reset": "Reset", "exportCSV": "Export CSV", "refreshing": "Refreshing...", "refreshData": "Refresh data",
    "loadError": "Reports data could not be fully loaded", "dismissError": "Dismiss error", "dismissMessage": "Dismiss message",
    "reportFilters": "Report Filters", "filterDescription": "Filter data by branch and date.",
    "today": "Today", "thisMonth": "This month", "thisYear": "This year", "allDates": "All dates",
    "branch": "Branch", "allBranches": "All school branches", "fromDate": "From date", "toDate": "To date",
    "ethiopianCalendar": "Ethiopian calendar", "gregorianCalendar": "Gregorian calendar",
    "selectEthiopianDate": "Select Ethiopian date", "selectGregorianDate": "Select Gregorian date",
    "selectStartDate": "Select report start date", "selectEndDate": "Select report end date",
    "hideOptions": "Hide options", "filterOptions": "Filter options", "dataDefinitions": "Data definitions",
    "paymentDefinition": "Payments: paid transactions are included in the collected amount.",
    "academicDefinition": "Academic average: percentage of approved, published or locked results.",
    "attendanceDefinition": "Attendance rate: Present ÷ (Present + Absent + Late).",
    "totalStudents": "Total Students", "active": "Active", "feesCollected": "Fees Collected",
    "paidTransactions": "paid transactions", "attendanceRate": "Attendance Rate", "attendanceRecords": "attendance records",
    "academicAverage": "Academic Average", "approvedResults": "approved/published results",
    "studentReports": "Student Reports", "studentSubtitle": "Students", "studentDescription": "Enrollment, gender and student status",
    "financialReports": "Financial Reports", "financialSubtitle": "Finance", "financialDescription": "Payments and fee records",
    "attendanceReports": "Attendance Reports", "attendanceSubtitle": "Attendance", "attendanceDescription": "Present, absent, late and excused",
    "academicReports": "Academic Reports", "academicSubtitle": "Academics", "academicDescription": "Examinations and results",
    "staffReports": "Staff Reports", "staffSubtitle": "Staff", "staffDescription": "School staff members",
    "admissionsReports": "Admissions Reports", "admissionsSubtitle": "Admissions", "admissionsDescription": "New students and admissions",
    "genderDistribution": "Gender distribution", "female": "Female", "male": "Male", "notSpecified": "Not specified",
    "studentStatus": "Student status", "graduated": "Graduated", "inactive": "Inactive", "financialSummary": "Financial Summary",
    "paymentsAndFees": "Payments and fees", "collectedPayments": "Collected payments", "paidPaymentRecords": "paid payment records",
    "activeFeeDefinitions": "Active fee definitions total", "feeDefinitionNote": "This is the total of active fee definitions; it is not the outstanding balance.",
    "transactionsInRange": "Transactions in range", "exploreReports": "Explore Reports", "chooseReport": "Choose the report category you want.",
    "records": "records", "branchDateApplied": "branch and date filters applied", "searchReport": "Search reports...",
    "exportVisible": "Export visible rows", "nameReceipt": "Name / Receipt", "details": "Details", "date": "Date", "status": "Status", "amount": "Amount", "action": "Action",
    "exportRecord": "Export this record", "noRecords": "No records found", "noRecordsHint": "Try changing the date, branch or search term.",
    "clearSearchDates": "Clear search and dates", "showing": "Showing", "schoolScoped": "School-scoped report data",
    "activeStaff": "Active Staff", "publishedExams": "Published Exams", "feeDefinitions": "Fee Definitions",
    "accessRestricted": "Reports Access Restricted", "accessOnly": "Only Owners and Managers can access this page. Check the user's school_id and role.",
    "tryAgain": "Try again", "noInternetCache": "There is no internet connection and no previously saved Reports cache. Connect to the internet and reopen Reports.",
    "loginAgain": "Please sign in again to view Reports.", "ownerManagerOnly": "Only Owners and Managers can access the Reports page.",
    "schoolIdMissing": "School ID was not found. Check users.school_id.", "managerBranchMissing": "This Manager has no assigned branch. Check users.school_branch_id.",
    "staffLoadFailed": "Unable to load staff reports.", "filtersCleared": "Filters have been cleared.",
    "nothingToExport": "There are no records to export.", "reportDownloaded": "Report downloaded.",
    "offlinePrefix": "Offline mode: the latest saved data is being used.", "noAdmissionNumber": "No admission number", "genderNotSet": "Gender not set",
    "admissionNumberNotSet": "Admission number not set", "methodNotSet": "Method not set", "unknown": "Unknown", "unknownStudent": "Unknown student",
    "classId": "Class ID", "notSet": "Not set", "untitledExam": "Untitled examination", "classSubjectNotSet": "Class / subject not set", "roleNotSet": "Role not set",
    "all": "All", "csv": "CSV", "id": "ID",
    "studentOverview": "Student Overview", "studentOverviewHint": "Gender distribution and student status.",
    "liveData": "Live data", "total": "total", "activeFeeDefinitionsCard": "Active fee definitions total",
    "schoolScopedCard": "School-scoped report data", "recordsPlural": "records",
    "reportsUpdated": "Reports data was refreshed and is available offline.", "reportsReadFailed": "Reports data could not be read.",
    "offlineCacheReadFailed": "Reports offline cache could not be read.", "receiptId": "Receipt / ID", "paymentMethod": "Payment Method",
    "nameId": "Name / ID", "genderAndStatus": "Gender distribution and student status.", "studentsCount": "students", "paidStatus": "Paid", "presentStatus": "Present", "absentStatus": "Absent",
    "lateStatus": "Late", "excusedStatus": "Excused", "publishedStatus": "Published", "notPublishedStatus": "Not published",
    "pendingStatus": "Pending", "approvedStatus": "Approved"
  },
  so: {
    "pageTitle": "Warbixinnada & Falanqaynta", "pageDescription": "Warbixinnada dugsigaaga, maaliyadda iyo waxqabadka waxbarashada.",
    "reset": "Dib u deji", "exportCSV": "Soo dejiso CSV", "refreshing": "cusboonaysiinayaa...", "refreshData": "Cusboonaysii",
    "loadError": "Xogta Reports-ka si buuxda looma soo dejin karin", "dismissError": "Xir fariinta qaladka", "dismissMessage": "Xir fariinta",
    "reportFilters": "Shaandhaynta Warbixinnada", "filterDescription": "Xogta ku shaandhee branch-ka iyo taariikhda.",
    "today": "Maanta", "thisMonth": "Bishan", "thisYear": "Sannadkan", "allDates": "Dhammaan taariikhaha",
    "branch": "Laanta", "allBranches": "Dhammaan laamaha dugsiga", "fromDate": "Laga bilaabo", "toDate": "Ilaa taariikhda",
    "ethiopianCalendar": "Kalandarka Itoobiya", "gregorianCalendar": "Kalandarka Miilaadiga",
    "selectEthiopianDate": "Dooro taariikhda Itoobiya", "selectGregorianDate": "Dooro taariikhda Miilaadiga",
    "selectStartDate": "Dooro taariikhda bilowga warbixinta", "selectEndDate": "Dooro taariikhda dhammaadka warbixinta",
    "hideOptions": "Qari xulashooyinka", "filterOptions": "Xulashooyinka shaandhaynta", "dataDefinitions": "Sharaxaadda xogta",
    "paymentDefinition": "Lacagaha: lacagaha xaaladdoodu tahay paid ayaa lagu daraa wadarta la ururiyey.",
    "academicDefinition": "Celceliska waxbarashada: boqolleyda natiijooyinka la ansixiyey, la shaaciyey ama la xiray.",
    "attendanceDefinition": "Heerka xaadirinta: Joogay ÷ (Joogay + Maqnaa + Soo daahay).",
    "totalStudents": "Wadarta Ardayda", "active": "Firfircoon", "feesCollected": "Lacagaha La Ururiyey",
    "paidTransactions": "lacag-bixinno la bixiyey", "attendanceRate": "Heerka Xaadirinta", "attendanceRecords": "diiwaannada xaadirinta",
    "academicAverage": "Celceliska Waxbarashada", "approvedResults": "natiijooyin la ansixiyey/la shaaciyey",
    "studentReports": "Warbixinta Ardayda", "studentSubtitle": "Ardayda", "studentDescription": "Diiwaangelinta, jinsiga iyo xaaladda ardayda",
    "financialReports": "Warbixinta Maaliyadda", "financialSubtitle": "Maaliyadda", "financialDescription": "Lacag-bixinnada iyo diiwaannada khidmadaha",
    "attendanceReports": "Warbixinta Xaadirinta", "attendanceSubtitle": "Xaadirinta", "attendanceDescription": "Joogay, maqnaa, soo daahay iyo cudurdaar",
    "academicReports": "Warbixinta Waxbarashada", "academicSubtitle": "Waxbarashada", "academicDescription": "Imtixaannada iyo natiijooyinka",
    "staffReports": "Warbixinta Shaqaalaha", "staffSubtitle": "Shaqaalaha", "staffDescription": "Shaqaalaha dugsiga",
    "admissionsReports": "Warbixinta Diiwaangelinta", "admissionsSubtitle": "Diiwaangelinta", "admissionsDescription": "Ardayda cusub iyo diiwaangelintooda",
    "genderDistribution": "Qaybinta Jinsiga", "female": "Dheddig", "male": "Lab", "notSpecified": "Lama cayimin",
    "studentStatus": "Xaaladda Ardayda", "graduated": "Qalin-jabiyey", "inactive": "Aan firfircoonayn", "financialSummary": "Soo-koobidda Maaliyadda",
    "paymentsAndFees": "Lacag-bixinno iyo khidmadaha", "collectedPayments": "Lacagaha la ururiyey", "paidPaymentRecords": "diiwaanno lacag-bixin oo la bixiyey",
    "activeFeeDefinitions": "Wadarta khidmadaha firfircoon", "feeDefinitionNote": "Tani waa wadarta khidmadaha firfircoon; ma aha lacagta weli lagu leeyahay.",
    "transactionsInRange": "Macaamillada muddadan", "exploreReports": "Baadh Warbixinnada", "chooseReport": "Dooro qaybta warbixinta aad rabto.",
    "records": "diiwaan", "branchDateApplied": "shaandhaynta laanta iyo taariikhda waa la adeegsaday", "searchReport": "Raadi warbixin...",
    "exportVisible": "Soo dejiso safafka muuqda", "nameReceipt": "Magac / Rasiid", "details": "Faahfaahin", "date": "Taariikh", "status": "Xaalad", "amount": "Lacag", "action": "Ficil",
    "exportRecord": "Soo dejiso diiwaankan", "noRecords": "Wax diiwaan ah lama helin", "noRecordsHint": "Isku day inaad beddesho taariikhda, laanta ama raadinta.",
    "clearSearchDates": "Nadiifi raadinta iyo taariikhaha", "showing": "La muujinayo", "schoolScoped": "Xogta warbixinta ee dugsigan oo keliya",
    "activeStaff": "Shaqaalaha Firfircoon", "publishedExams": "Imtixaannada La Shaaciyey", "feeDefinitions": "Qeexitaannada Khidmadaha",
    "accessRestricted": "Gelitaanka Warbixinnada Waa Xaddidan Yahay", "accessOnly": "Boggan waxaa geli kara Owner iyo Manager oo keliya. Hubi school_id iyo role-ka isticmaalaha.",
    "tryAgain": "Mar kale isku day", "noInternetCache": "Internet ma jiro, mana jiro Reports cache hore loo kaydiyey. Internet ku xir oo mar kale fur Reports.",
    "loginAgain": "Fadlan mar kale gal si aad u aragto Reports.", "ownerManagerOnly": "Bogga Reports waxaa geli kara Owner iyo Manager oo keliya.",
    "schoolIdMissing": "School ID lama helin. Hubi users.school_id.", "managerBranchMissing": "Manager-kan looma qoondeyn branch. Hubi users.school_branch_id.",
    "staffLoadFailed": "Lama soo dejin karin warbixinta shaqaalaha.", "filtersCleared": "Shaandhayntii waa la nadiifiyey.",
    "nothingToExport": "Ma jiraan diiwaanno la soo dejin karo.", "reportDownloaded": "Warbixinta waa la soo dejiyey.",
    "offlinePrefix": "Habka offline: xogtii ugu dambaysay ee la kaydiyey ayaa la isticmaalayaa.", "noAdmissionNumber": "Lambar diiwaangelin ma jiro", "genderNotSet": "Jinsiga lama cayimin",
    "admissionNumberNotSet": "Lambarka diiwaangelinta lama cayimin", "methodNotSet": "Habka lama cayimin", "unknown": "Aan la aqoon", "unknownStudent": "Arday aan la aqoon",
    "classId": "Aqoonsiga Fasalka", "notSet": "Lama cayimin", "untitledExam": "Imtixaan aan magac lahayn", "classSubjectNotSet": "Fasalka / maaddada lama cayimin", "roleNotSet": "Doorka lama cayimin",
    "all": "Dhammaan", "csv": "CSV", "id": "Aqoonsi",
    "studentOverview": "Guudmarka Ardayda", "studentOverviewHint": "Qaybinta jinsiga iyo xaaladda ardayda.",
    "liveData": "Xog toos ah", "total": "guud ahaan", "activeFeeDefinitionsCard": "Wadarta khidmadaha firfircoon",
    "schoolScopedCard": "Xogta warbixinta ee dugsigan oo keliya", "recordsPlural": "diiwaanno",
    "reportsUpdated": "Xogta Reports-ka waa la cusboonaysiiyey, offline-na waa la heli karaa.", "reportsReadFailed": "Xogta Reports-ka lama akhrin karin.",
    "offlineCacheReadFailed": "Kaydka offline ee Reports lama akhrin karin.", "receiptId": "Rasiid / Aqoonsi", "paymentMethod": "Habka Lacag-bixinta",
    "nameId": "Magac / Aqoonsi", "genderAndStatus": "Qaybinta jinsiga iyo xaaladda ardayda.", "studentsCount": "arday", "paidStatus": "La bixiyey", "presentStatus": "Joogay", "absentStatus": "Maqnaa",
    "lateStatus": "Soo daahay", "excusedStatus": "Cudur daar", "publishedStatus": "La shaaciyey", "notPublishedStatus": "Lama shaacin",
    "pendingStatus": "Sugaya", "approvedStatus": "La ansixiyey"
  },
  am: {
    "pageTitle": "ሪፖርቶች እና ትንተና", "pageDescription": "የትምህርት ቤት ሪፖርቶች፣ ፋይናንስ እና የትምህርት አፈጻጸም።",
    "reset": "ዳግም አስጀምር", "exportCSV": "CSV አውርድ", "refreshing": "በማደስ ላይ...", "refreshData": "ውሂብን አድስ",
    "loadError": "የሪፖርት ውሂብ ሙሉ በሙሉ መጫን አልተቻለም", "dismissError": "የስህተት መልዕክቱን ዝጋ", "dismissMessage": "መልዕክቱን ዝጋ",
    "reportFilters": "የሪፖርት ማጣሪያዎች", "filterDescription": "ውሂቡን በቅርንጫፍ እና በቀን ያጣሩ።",
    "today": "ዛሬ", "thisMonth": "በዚህ ወር", "thisYear": "በዚህ ዓመት", "allDates": "ሁሉም ቀናት",
    "branch": "ቅርንጫፍ", "allBranches": "ሁሉም የትምህርት ቤቱ ቅርንጫፎች", "fromDate": "ከቀን", "toDate": "እስከ ቀን",
    "ethiopianCalendar": "የኢትዮጵያ የቀን መቁጠሪያ", "gregorianCalendar": "የግሪጎሪያን የቀን መቁጠሪያ",
    "selectEthiopianDate": "የኢትዮጵያ ቀን ይምረጡ", "selectGregorianDate": "የግሪጎሪያን ቀን ይምረጡ",
    "selectStartDate": "የሪፖርቱን መጀመሪያ ቀን ይምረጡ", "selectEndDate": "የሪፖርቱን መጨረሻ ቀን ይምረጡ",
    "hideOptions": "አማራጮችን ደብቅ", "filterOptions": "የማጣሪያ አማራጮች", "dataDefinitions": "የውሂብ መግለጫዎች",
    "paymentDefinition": "ክፍያዎች፦ የተከፈሉ ግብይቶች በተሰበሰበው ጠቅላላ መጠን ውስጥ ይካተታሉ።",
    "academicDefinition": "የትምህርት አማካይ፦ የጸደቁ፣ የታተሙ ወይም የተቆለፉ ውጤቶች መቶኛ።",
    "attendanceDefinition": "የመገኘት መጠን፦ የተገኙ ÷ (የተገኙ + ያልተገኙ + የዘገዩ).",
    "totalStudents": "ጠቅላላ ተማሪዎች", "active": "ንቁ", "feesCollected": "የተሰበሰቡ ክፍያዎች",
    "paidTransactions": "የተከፈሉ ግብይቶች", "attendanceRate": "የመገኘት መጠን", "attendanceRecords": "የመገኘት መዝገቦች",
    "academicAverage": "የትምህርት አማካይ", "approvedResults": "የጸደቁ/የታተሙ ውጤቶች",
    "studentReports": "የተማሪዎች ሪፖርቶች", "studentSubtitle": "ተማሪዎች", "studentDescription": "ምዝገባ፣ ጾታ እና የተማሪ ሁኔታ",
    "financialReports": "የፋይናንስ ሪፖርቶች", "financialSubtitle": "ፋይናንስ", "financialDescription": "ክፍያዎች እና የክፍያ መዝገቦች",
    "attendanceReports": "የመገኘት ሪፖርቶች", "attendanceSubtitle": "መገኘት", "attendanceDescription": "የተገኙ፣ ያልተገኙ፣ የዘገዩ እና ፈቃድ ያላቸው",
    "academicReports": "የትምህርት ሪፖርቶች", "academicSubtitle": "ትምህርት", "academicDescription": "ፈተናዎች እና ውጤቶች",
    "staffReports": "የሰራተኞች ሪፖርቶች", "staffSubtitle": "ሰራተኞች", "staffDescription": "የትምህርት ቤቱ ሰራተኞች",
    "admissionsReports": "የመግቢያ ምዝገባ ሪፖርቶች", "admissionsSubtitle": "ምዝገባ", "admissionsDescription": "አዲስ ተማሪዎች እና ምዝገባዎች",
    "genderDistribution": "የጾታ ስርጭት", "female": "ሴት", "male": "ወንድ", "notSpecified": "አልተገለጸም",
    "studentStatus": "የተማሪ ሁኔታ", "graduated": "ተመርቋል", "inactive": "ንቁ ያልሆነ", "financialSummary": "የፋይናንስ ማጠቃለያ",
    "paymentsAndFees": "ክፍያዎች እና ታሪፎች", "collectedPayments": "የተሰበሰቡ ክፍያዎች", "paidPaymentRecords": "የተከፈሉ የክፍያ መዝገቦች",
    "activeFeeDefinitions": "የንቁ ታሪፎች ጠቅላላ", "feeDefinitionNote": "ይህ የንቁ ታሪፎች ድምር ነው፤ ያልተከፈለ ዕዳ አይደለም።",
    "transactionsInRange": "በተመረጠው ጊዜ ያሉ ግብይቶች", "exploreReports": "ሪፖርቶችን ይመልከቱ", "chooseReport": "የሚፈልጉትን የሪፖርት ክፍል ይምረጡ።",
    "records": "መዝገቦች", "branchDateApplied": "የቅርንጫፍ እና የቀን ማጣሪያዎች ተተግብረዋል", "searchReport": "ሪፖርት ይፈልጉ...",
    "exportVisible": "የሚታዩ ረድፎችን አውርድ", "nameReceipt": "ስም / ደረሰኝ", "details": "ዝርዝር", "date": "ቀን", "status": "ሁኔታ", "amount": "መጠን", "action": "ተግባር",
    "exportRecord": "ይህን መዝገብ አውርድ", "noRecords": "ምንም መዝገብ አልተገኘም", "noRecordsHint": "ቀኑን፣ ቅርንጫፉን ወይም የፍለጋ ቃሉን ይቀይሩ።",
    "clearSearchDates": "ፍለጋን እና ቀኖችን አጽዳ", "showing": "እየታዩ ያሉ", "schoolScoped": "በዚህ ትምህርት ቤት የተገደበ የሪፖርት ውሂብ",
    "activeStaff": "ንቁ ሰራተኞች", "publishedExams": "የታተሙ ፈተናዎች", "feeDefinitions": "የታሪፍ ትርጓሜዎች",
    "accessRestricted": "የሪፖርት መዳረሻ ተገድቧል", "accessOnly": "ይህን ገጽ Owner እና Manager ብቻ ሊጠቀሙበት ይችላሉ። school_id እና የተጠቃሚውን role ያረጋግጡ።",
    "tryAgain": "እንደገና ይሞክሩ", "noInternetCache": "የኢንተርኔት ግንኙነት የለም፣ ከዚህ በፊት የተቀመጠ የReports መረጃም የለም። ኢንተርኔት ያገናኙና Reportsን እንደገና ይክፈቱ።",
    "loginAgain": "Reportsን ለማየት እባክዎ እንደገና ይግቡ።", "ownerManagerOnly": "የReports ገጽን Owner እና Manager ብቻ ሊጠቀሙበት ይችላሉ።",
    "schoolIdMissing": "School ID አልተገኘም። users.school_idን ያረጋግጡ።", "managerBranchMissing": "ለዚህ Manager ቅርንጫፍ አልተመደበም። users.school_branch_idን ያረጋግጡ።",
    "staffLoadFailed": "የሰራተኞች ሪፖርት መጫን አልተቻለም።", "filtersCleared": "ማጣሪያዎቹ ተጸድተዋል።",
    "nothingToExport": "ለማውረድ ምንም መዝገብ የለም።", "reportDownloaded": "ሪፖርቱ ወርዷል።",
    "offlinePrefix": "ከመስመር ውጭ ሁኔታ፦ የቅርብ ጊዜ የተቀመጠ ውሂብ እየተጠቀምን ነው።", "noAdmissionNumber": "የመግቢያ ቁጥር የለም", "genderNotSet": "ጾታ አልተገለጸም",
    "admissionNumberNotSet": "የመግቢያ ቁጥር አልተገለጸም", "methodNotSet": "ዘዴው አልተገለጸም", "unknown": "ያልታወቀ", "unknownStudent": "ያልታወቀ ተማሪ",
    "classId": "የክፍል መለያ", "notSet": "አልተገለጸም", "untitledExam": "ርዕስ የሌለው ፈተና", "classSubjectNotSet": "ክፍል / ትምህርት አልተገለጸም", "roleNotSet": "ሚና አልተገለጸም",
    "all": "ሁሉም", "csv": "CSV", "id": "መለያ",
    "studentOverview": "የተማሪዎች አጠቃላይ እይታ", "studentOverviewHint": "የጾታ ስርጭት እና የተማሪ ሁኔታ።",
    "liveData": "ቀጥታ ውሂብ", "total": "ጠቅላላ", "activeFeeDefinitionsCard": "የንቁ ታሪፎች ጠቅላላ",
    "schoolScopedCard": "በዚህ ትምህርት ቤት የተገደበ የሪፖርት ውሂብ", "recordsPlural": "መዝገቦች",
    "reportsUpdated": "የReports ውሂብ ታድሷል፣ ከመስመር ውጭም ይገኛል።", "reportsReadFailed": "የReports ውሂብን ማንበብ አልተቻለም።",
    "offlineCacheReadFailed": "የReports ከመስመር ውጭ መሸጎጫን ማንበብ አልተቻለም።", "receiptId": "ደረሰኝ / መለያ", "paymentMethod": "የክፍያ ዘዴ",
    "nameId": "ስም / መለያ", "genderAndStatus": "የጾታ ስርጭት እና የተማሪ ሁኔታ።", "studentsCount": "ተማሪዎች", "paidStatus": "ተከፍሏል", "presentStatus": "ተገኝቷል", "absentStatus": "አልተገኘም",
    "lateStatus": "ዘግይቷል", "excusedStatus": "ፈቃድ አለው", "publishedStatus": "ታትሟል", "notPublishedStatus": "አልታተመም",
    "pendingStatus": "በመጠባበቅ ላይ", "approvedStatus": "ጸድቋል"
  }
};

const categories: {
  id: Category;
  title: string;
  subtitle: string;
  description: string;
  icon: typeof Users;
  color: string;
}[] = [
  {
    id: "students",
    title: "Student Reports",
    subtitle: "Ardayda",
    description: "Enrollment, gender iyo xaaladda ardayda",
    icon: Users,
    color: "blue",
  },
  {
    id: "financial",
    title: "Financial Reports",
    subtitle: "Maaliyadda",
    description: "Payments iyo fee records",
    icon: Wallet,
    color: "emerald",
  },
  {
    id: "attendance",
    title: "Attendance Reports",
    subtitle: "Xaadirinta",
    description: "Present, absent, late iyo excused",
    icon: CalendarCheck,
    color: "amber",
  },
  {
    id: "academic",
    title: "Academic Reports",
    subtitle: "Waxbarashada",
    description: "Imtixaannada iyo natiijooyinka",
    icon: GraduationCap,
    color: "violet",
  },
  {
    id: "staff",
    title: "Staff Reports",
    subtitle: "Shaqaalaha",
    description: "Shaqaalaha dugsiga",
    icon: UserRoundCheck,
    color: "cyan",
  },
  {
    id: "admissions",
    title: "Admissions Reports",
    subtitle: "Diiwaangelinta",
    description: "Ardayda cusub iyo admissions",
    icon: BookOpen,
    color: "rose",
  },
];

const palette: Record<
  string,
  { icon: string; selected: string; text: string; bar: string }
> = {
  blue: {
    icon: "bg-blue-500/10 text-blue-500",
    selected: "border-blue-500/50 bg-blue-500/[0.06] ring-1 ring-blue-500/20",
    text: "text-blue-500",
    bar: "bg-blue-500",
  },
  emerald: {
    icon: "bg-emerald-500/10 text-emerald-500",
    selected:
      "border-emerald-500/50 bg-emerald-500/[0.06] ring-1 ring-emerald-500/20",
    text: "text-emerald-500",
    bar: "bg-emerald-500",
  },
  amber: {
    icon: "bg-amber-500/10 text-amber-500",
    selected:
      "border-amber-500/50 bg-amber-500/[0.06] ring-1 ring-amber-500/20",
    text: "text-amber-500",
    bar: "bg-amber-500",
  },
  violet: {
    icon: "bg-violet-500/10 text-violet-500",
    selected:
      "border-violet-500/50 bg-violet-500/[0.06] ring-1 ring-violet-500/20",
    text: "text-violet-500",
    bar: "bg-violet-500",
  },
  cyan: {
    icon: "bg-cyan-500/10 text-cyan-500",
    selected: "border-cyan-500/50 bg-cyan-500/[0.06] ring-1 ring-cyan-500/20",
    text: "text-cyan-500",
    bar: "bg-cyan-500",
  },
  rose: {
    icon: "bg-rose-500/10 text-rose-500",
    selected:
      "border-rose-500/50 bg-rose-500/[0.06] ring-1 ring-rose-500/20",
    text: "text-rose-500",
    bar: "bg-rose-500",
  },
};

const categoryTranslationPrefix: Record<Category, string> = {
  students: "student",
  financial: "financial",
  attendance: "attendance",
  academic: "academic",
  staff: "staff",
  admissions: "admissions",
};

export default function Reports() {
  const { darkMode, language } = useApp();
  const currentLanguage: AppLanguage = language === "en" || language === "am" ? language : "so";
  const t = useCallback((key: string) => reportTranslations[currentLanguage][key] ?? reportTranslations.en[key] ?? key, [currentLanguage]);
  const translateStatus = useCallback((value: string) => {
    const normalized = String(value || "").trim().toLowerCase();
    const statusKeys: Record<string, string> = {
      active: "active",
      inactive: "inactive",
      graduated: "graduated",
      paid: "paidStatus",
      present: "presentStatus",
      absent: "absentStatus",
      late: "lateStatus",
      excused: "excusedStatus",
      published: "publishedStatus",
      "not published": "notPublishedStatus",
      pending: "pendingStatus",
      approved: "approvedStatus",
      unknown: "unknown",
    };
    return statusKeys[normalized] ? t(statusKeys[normalized]) : value;
  }, [t]);
  const { profile } = useAuthStore();

  const cachedProfile =
    (profile as Profile | null) ||
    readCache<Profile | null>(PROFILE_CACHE, null) ||
    readCache<Profile | null>(CLASS_PROFILE_CACHE, null);

  const [role, setRole] = useState<Role>(() => getRole(cachedProfile));
  const [schoolId, setSchoolId] = useState(
    String(cachedProfile?.school_id ?? ""),
  );
  const [assignedBranchId, setAssignedBranchId] = useState(
    String(cachedProfile?.school_branch_id ?? ""),
  );

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [activeTab, setActiveTab] = useState<Category>("students");
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [calendarType, setCalendarType] = useState<"ethiopian" | "gregorian">("ethiopian");

  const [branches, setBranches] = useState<Branch[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [feeDefinitions, setFeeDefinitions] = useState<FeeDefinition[]>([]);

  const requestIdRef = useRef(0);
  const hasLoadedRef = useRef(false);

  const dark = Boolean(darkMode);
  const isOwner = role === "owner";
  const isManager = role === "manager";
  const allowed = isOwner || isManager;

  const branchScope = useMemo(() => {
    if (isManager) return assignedBranchId;
    if (isOwner && selectedBranch !== "all") return selectedBranch;
    return "";
  }, [isManager, assignedBranchId, isOwner, selectedBranch]);

  const cardClass = `rounded-2xl border transition-colors ${
    dark
      ? "border-slate-700/70 bg-[#111827] shadow-[0_0_24px_-12px_rgba(59,130,246,.20)]"
      : "border-slate-200 bg-white shadow-sm"
  }`;

  const headingClass = dark ? "text-white" : "text-slate-900";
  const mutedClass = dark ? "text-slate-400" : "text-slate-500";
  const inputClass = `w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${
    dark
      ? "border-slate-700 bg-slate-900 text-white"
      : "border-slate-200 bg-white text-slate-900"
  }`;

  const loadCachedReports = useCallback(async () => {
    const storedProfile =
      readCache<Profile | null>(PROFILE_CACHE, null) ||
      readCache<Profile | null>(CLASS_PROFILE_CACHE, null);
    const localProfile: Profile | null = {
      ...(storedProfile || {}),
      ...((profile as Profile | null) || {}),
    };

    const cachedRole = getRole(localProfile);
    const cachedSchoolId = String(localProfile?.school_id ?? "");
    const cachedBranchId = String(localProfile?.school_branch_id ?? "");
    const cachedUserId = String(localProfile?.id ?? "");

    if (
      !cachedUserId ||
      !cachedSchoolId ||
      !["owner", "manager"].includes(cachedRole) ||
      (cachedRole === "manager" && !cachedBranchId)
    ) {
      return false;
    }

    const cacheId = reportsCacheId(
      cachedSchoolId,
      cachedUserId,
      cachedRole,
      cachedRole === "manager" ? cachedBranchId : null,
    );

    const cachedReport = await db.reports.get(cacheId);
    if (!cachedReport?.data) return false;

    const snapshot = cachedReport.data;

    setRole(cachedRole);
    setSchoolId(cachedSchoolId);
    setAssignedBranchId(cachedBranchId);
    setBranches(Array.isArray(snapshot.branches) ? snapshot.branches : []);
    setStudents(Array.isArray(snapshot.students) ? snapshot.students : []);
    setPayments(Array.isArray(snapshot.payments) ? snapshot.payments : []);
    setAttendance(Array.isArray(snapshot.attendance) ? snapshot.attendance : []);
    setExams(Array.isArray(snapshot.exams) ? snapshot.exams : []);
    setResults(Array.isArray(snapshot.results) ? snapshot.results : []);
    setStaff(Array.isArray(snapshot.staff) ? snapshot.staff : []);
    setFeeDefinitions(
      Array.isArray(snapshot.feeDefinitions) ? snapshot.feeDefinitions : [],
    );

    if (
      snapshot.calendarType === "ethiopian" ||
      snapshot.calendarType === "gregorian"
    ) {
      setCalendarType(snapshot.calendarType);
    }

    hasLoadedRef.current = true;
    setError("");
    setNotice(
      `${t("offlinePrefix")} (${new Date(cachedReport.cached_at).toLocaleString()})`,
    );

    return true;
  }, [profile, t]);

  const fetchReports = useCallback(async (showRefresh = false) => {
    const requestId = ++requestIdRef.current;

    setError("");
    setNotice("");

    try {
      // Render the last saved snapshot first; refresh live data in the background.
      let hasCachedSnapshot = false;
      try {
        hasCachedSnapshot = await loadCachedReports();
      } catch (cacheError) {
        console.warn("Reports cache could not be read:", cacheError);
      }

      if (requestId !== requestIdRef.current) return;

      if (hasCachedSnapshot) {
        setLoading(false);
        setRefreshing(true);
        setNotice("");
      } else if (showRefresh || hasLoadedRef.current) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      if (typeof navigator !== "undefined" && !navigator.onLine) {
        if (!hasCachedSnapshot) {
          throw new Error(t("noInternetCache"));
        }
        return;
      }

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error(t("loginAgain"));

      const { data: userData, error: userError } = await supabase
        .from("users")
        .select("id, school_id, school_branch_id, role_id, roles(name)")
        .eq("id", user.id)
        .maybeSingle();

      if (userError) throw userError;

      const cached =
        readCache<Profile | null>(PROFILE_CACHE, null) ||
        readCache<Profile | null>(CLASS_PROFILE_CACHE, null);

      const joinedRole = userData
        ? Array.isArray(userData.roles)
          ? userData.roles[0]?.name
          : (userData.roles as { name?: string } | null)?.name
        : null;

      const currentProfile: Profile | null = userData
        ? {
            ...(cached || {}),
            ...userData,
            role_name:
              joinedRole ||
              cached?.role_name ||
              cached?.user_role ||
              cached?.role_key,
          }
        : ((profile as Profile | null) || cached);

      const resolvedRole = getRole(currentProfile);
      const resolvedSchoolId = String(currentProfile?.school_id ?? "");
      const resolvedBranchId = String(
        currentProfile?.school_branch_id ?? "",
      );

      if (!["owner", "manager"].includes(resolvedRole)) {
        throw new Error(t("ownerManagerOnly"));
      }

      if (!resolvedSchoolId) {
        throw new Error(t("schoolIdMissing"));
      }

      if (resolvedRole === "manager" && !resolvedBranchId) {
        throw new Error(
          t("managerBranchMissing"),
        );
      }

      if (requestId !== requestIdRef.current) return;

      setRole(resolvedRole);
      setSchoolId(resolvedSchoolId);
      setAssignedBranchId(resolvedBranchId);

      try {
        if (currentProfile) {
          localStorage.setItem(PROFILE_CACHE, JSON.stringify(currentProfile));
        }
      } catch {
        // Cache is optional.
      }

      // Fetch independent school data together to avoid serial network waits.
      const [
        settingsResult,
        branchResult,
        studentsResult,
        paymentsResult,
        feesResult,
        examsResult,
      ] = await Promise.all([
        supabase
          .from("school_settings")
          .select("calendar_system, calendar_type")
          .eq("school_id", resolvedSchoolId)
          .maybeSingle(),
        supabase
          .from("school_branches")
          .select("id, branch_name, branch_code, status")
          .eq("school_id", resolvedSchoolId)
          .order("branch_name"),

        supabase
          .from("students")
          .select(
            "id, school_id, school_branch_id, first_name, second_name, last_name, admission_number, gender, status, admission_date, created_at",
          )
          .eq("school_id", resolvedSchoolId),

        supabase
          .from("student_payments")
          .select(`
            id,
            student_id,
            school_branch_id,
            amount_paid,
            status,
            payment_date_actual,
            payment_method,
            transaction_reference,
            students!inner (
              id,
              school_id,
              school_branch_id
            )
          `)
          .eq("students.school_id", resolvedSchoolId),

        supabase
          .from("school_fees")
          .select("id, fee_name, amount, school_branch_id, is_active")
          .eq("school_id", resolvedSchoolId),

        supabase
          .from("exams")
          .select(
            "id, exam_name, exam_date, school_branch_id, results_published, results_status, class_name, subject",
          )
          .eq("school_id", resolvedSchoolId),
      ]);

      if (requestId !== requestIdRef.current) return;

      const settingsData = settingsResult.data;
      let resolvedCalendarType: "ethiopian" | "gregorian" = "ethiopian";
      if (settingsData) {
        const sys = String(
          settingsData.calendar_system || settingsData.calendar_type || "",
        ).toLowerCase();
        resolvedCalendarType =
          sys.includes("gregorian") || sys.includes("gre") || sys === "gregorian"
            ? "gregorian"
            : "ethiopian";
      }
      setCalendarType(resolvedCalendarType);

      const queryError = [
        branchResult,
        studentsResult,
        paymentsResult,
        feesResult,
        examsResult,
      ].find((result) => result.error)?.error;

      if (queryError) throw queryError;

      const allBranches = (branchResult.data || []) as Branch[];
      const allStudents = (studentsResult.data || []) as Student[];
      const allPayments = (paymentsResult.data || []) as unknown as Payment[];
      const allFees = (feesResult.data || []) as FeeDefinition[];
      const allExams = (examsResult.data || []) as Exam[];

      // Core report sections can render now; staff/attendance/results continue loading.
      setBranches(allBranches);
      setStudents(allStudents);
      setPayments(allPayments);
      setFeeDefinitions(allFees);
      setExams(allExams);
      hasLoadedRef.current = true;
      setLoading(false);
      setRefreshing(true);

      const studentIds = allStudents.map((student) => student.id);
      const examIds = allExams.map((exam) => exam.id);

      // These three datasets are independent; load them concurrently.
      const [staffResponse, attendanceResponse, resultsResponse] =
        await Promise.all([
          supabase.functions.invoke("create-school-staff", {
            body: {
              action: "list_staff",
              school_id: resolvedSchoolId,
              role: resolvedRole,
              school_branch_id:
                resolvedRole === "manager" ? resolvedBranchId : null,
            },
          }),
          studentIds.length
            ? supabase
                .from("attendance")
                .select(
                  "id, student_id, class_id, school_branch_id, attendance_date, status",
                )
                .in("student_id", studentIds)
            : Promise.resolve({ data: [], error: null }),
          examIds.length
            ? supabase
                .from("exam_results")
                .select("id, exam_id, percentage, is_absent")
                .in("exam_id", examIds)
                .in("result_status", ["approved", "published", "locked"])
            : Promise.resolve({ data: [], error: null }),
        ]);

      const { data: staffData, error: staffError } = staffResponse;
      if (staffError) throw staffError;
      if (!staffData?.success) {
        throw new Error(staffData?.message || t("staffLoadFailed"));
      }

      const allStaff = ((staffData.profiles || []) as StaffMember[])
        .filter(
          (item) =>
            !item.is_archived &&
            String(item.status || "").toLowerCase() !== "archived",
        );

      if (attendanceResponse.error) throw attendanceResponse.error;
      const attendanceRows =
        (attendanceResponse.data || []) as AttendanceRecord[];

      if (resultsResponse.error) throw resultsResponse.error;
      const resultRows = (resultsResponse.data || []) as ExamResult[];

      if (requestId !== requestIdRef.current) return;

      // Manager cache is restricted to the assigned branch.
      // Owner cache keeps the full school snapshot so branch filters work offline.
      const cacheBranches =
        resolvedRole === "manager"
          ? allBranches.filter((item) => item.id === resolvedBranchId)
          : allBranches;

      const cacheStudents =
        resolvedRole === "manager"
          ? allStudents.filter(
              (item) => item.school_branch_id === resolvedBranchId,
            )
          : allStudents;

      const cachePayments =
        resolvedRole === "manager"
          ? allPayments.filter(
              (item) =>
                item.school_branch_id === resolvedBranchId ||
                item.students?.school_branch_id === resolvedBranchId,
            )
          : allPayments;

      const cacheFees =
        resolvedRole === "manager"
          ? allFees.filter(
              (item) => item.school_branch_id === resolvedBranchId,
            )
          : allFees;

      const cacheExams =
        resolvedRole === "manager"
          ? allExams.filter(
              (item) => item.school_branch_id === resolvedBranchId,
            )
          : allExams;

      const cacheExamIds = new Set(cacheExams.map((item) => item.id));
      const cacheResults = resultRows.filter(
        (item) => item.exam_id && cacheExamIds.has(item.exam_id),
      );

      const cacheStudentIds = new Set(cacheStudents.map((item) => item.id));
      const cacheAttendance =
        resolvedRole === "manager"
          ? attendanceRows.filter(
              (item) =>
                cacheStudentIds.has(String(item.student_id || "")) &&
                item.school_branch_id === resolvedBranchId,
            )
          : attendanceRows;

      const cacheStaff =
        resolvedRole === "manager"
          ? allStaff.filter(
              (item) => item.school_branch_id === resolvedBranchId,
            )
          : allStaff;

      const cacheNow = new Date().toISOString();
      const cacheId = reportsCacheId(
        resolvedSchoolId,
        user.id,
        resolvedRole,
        resolvedRole === "manager" ? resolvedBranchId : null,
      );

      // Reports are read-only snapshots; they do not enter the mutation syncQueue.
      try {
        await db.reports.put({
          id: cacheId,
          school_id: resolvedSchoolId,
          user_id: user.id,
          role: resolvedRole as "owner" | "manager",
          branch_id: resolvedRole === "manager" ? resolvedBranchId : null,
          data: {
            branches: cacheBranches,
            students: cacheStudents,
            payments: cachePayments,
            attendance: cacheAttendance,
            exams: cacheExams,
            results: cacheResults,
            staff: cacheStaff,
            feeDefinitions: cacheFees,
            calendarType: resolvedCalendarType,
          },
          updated_at: cacheNow,
          cached_at: cacheNow,
        });
      } catch (cacheError) {
        console.warn("Reports offline cache could not be saved:", cacheError);
      }

      setBranches(allBranches);
      setStudents(allStudents);
      setPayments(allPayments);
      setFeeDefinitions(allFees);
      setStaff(allStaff);
      setExams(allExams);
      setResults(resultRows);
      setAttendance(attendanceRows);

      hasLoadedRef.current = true;
      setNotice(t("reportsUpdated"));
    } catch (caught) {
      if (requestId !== requestIdRef.current) return;

      let loadedFromCache = false;
      try {
        loadedFromCache = await loadCachedReports();
      } catch (cacheError) {
        console.warn("Reports offline fallback failed:", cacheError);
      }

      if (!loadedFromCache) {
        setError(
          caught instanceof Error
            ? caught.message
            : t("reportsReadFailed"),
        );
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [profile, loadCachedReports, t]);

  useEffect(() => {
    void fetchReports();

    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchReports]);

  useEffect(() => {
    const handleOnline = () => {
      void fetchReports(true);
    };

    const handleOffline = () => {
      void loadCachedReports().then((loaded) => {
        if (!loaded) {
          setError(
            t("noInternetCache"),
          );
        }
      }).catch((cacheError) => {
        console.error("Unable to load Reports offline cache:", cacheError);
        setError(t("offlineCacheReadFailed"));
      });
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [fetchReports, loadCachedReports]);

  const scopedStudents = useMemo(
    () =>
      students.filter(
        (item) => !branchScope || item.school_branch_id === branchScope,
      ),
    [students, branchScope],
  );

  const scopedPayments = useMemo(
    () =>
      payments.filter(
        (item) =>
          !branchScope ||
          item.school_branch_id === branchScope ||
          item.students?.school_branch_id === branchScope,
      ),
    [payments, branchScope],
  );

  const scopedAttendance = useMemo(() => {
    const studentIds = new Set(scopedStudents.map((student) => student.id));

    return attendance.filter(
      (item) =>
        studentIds.has(String(item.student_id || "")) &&
        (!branchScope || item.school_branch_id === branchScope),
    );
  }, [attendance, scopedStudents, branchScope]);

  const scopedExams = useMemo(
    () =>
      exams.filter(
        (item) => !branchScope || item.school_branch_id === branchScope,
      ),
    [exams, branchScope],
  );

  const scopedStaff = useMemo(
    () =>
      staff.filter(
        (item) => !branchScope || item.school_branch_id === branchScope,
      ),
    [staff, branchScope],
  );

  const scopedFees = useMemo(
    () =>
      feeDefinitions.filter(
        (item) => !branchScope || item.school_branch_id === branchScope,
      ),
    [feeDefinitions, branchScope],
  );

  const dateStudents = useMemo(
    () =>
      scopedStudents.filter((item) =>
        inDateRange(item.admission_date || item.created_at, fromDate, toDate),
      ),
    [scopedStudents, fromDate, toDate],
  );

  const datePayments = useMemo(
    () =>
      scopedPayments.filter((item) =>
        inDateRange(
          item.payment_date_actual || item.payment_date,
          fromDate,
          toDate,
        ),
      ),
    [scopedPayments, fromDate, toDate],
  );

  const dateAttendance = useMemo(
    () =>
      scopedAttendance.filter((item) =>
        inDateRange(item.attendance_date, fromDate, toDate),
      ),
    [scopedAttendance, fromDate, toDate],
  );

  const dateExams = useMemo(
    () =>
      scopedExams.filter((item) =>
        inDateRange(item.exam_date, fromDate, toDate),
      ),
    [scopedExams, fromDate, toDate],
  );

  const paidPayments = useMemo(
    () =>
      datePayments.filter(
        (item) => String(item.status || "").trim().toLowerCase() === "paid",
      ),
    [datePayments],
  );

  const totalCollected = useMemo(
    () =>
      paidPayments.reduce(
        (sum, item) => sum + asNumber(item.amount_paid),
        0,
      ),
    [paidPayments],
  );

  const attendanceCounts = useMemo(() => {
    const counts = { present: 0, absent: 0, late: 0, excused: 0 };

    dateAttendance.forEach((item) => {
      const status = String(item.status || "").toLowerCase();
      if (status === "present") counts.present += 1;
      else if (status === "absent") counts.absent += 1;
      else if (status === "late") counts.late += 1;
      else if (status === "excused") counts.excused += 1;
    });

    return counts;
  }, [dateAttendance]);

  const attendanceRate = useMemo(() => {
    const total =
      attendanceCounts.present +
      attendanceCounts.absent +
      attendanceCounts.late;

    return total
      ? Math.round((attendanceCounts.present / total) * 1000) / 10
      : null;
  }, [attendanceCounts]);

  const visibleResultIds = useMemo(
    () => new Set(dateExams.map((exam) => exam.id)),
    [dateExams],
  );

  const visibleResults = useMemo(
    () =>
      results.filter(
        (item) => item.exam_id && visibleResultIds.has(item.exam_id),
      ),
    [results, visibleResultIds],
  );

  const averageScore = useMemo(() => {
    const valid = visibleResults.filter(
      (item) =>
        item.percentage != null &&
        Number.isFinite(Number(item.percentage)) &&
        !item.is_absent,
    );

    if (!valid.length) return null;

    return (
      valid.reduce((sum, item) => sum + asNumber(item.percentage), 0) /
      valid.length
    );
  }, [visibleResults]);

  const activeStudents = scopedStudents.filter(
    (item) => String(item.status || "active").toLowerCase() === "active",
  ).length;

  const femaleStudents = scopedStudents.filter(
    (item) => String(item.gender || "").toLowerCase() === "female",
  ).length;

  const maleStudents = scopedStudents.filter(
    (item) => String(item.gender || "").toLowerCase() === "male",
  ).length;

  const activeStaff = scopedStaff.filter(
    (item) => String(item.status || "active").toLowerCase() === "active",
  ).length;

  const publishedExams = dateExams.filter(
    (item) =>
      item.results_published === true ||
      ["published", "locked"].includes(
        String(item.results_status || "").toLowerCase(),
      ),
  ).length;

  const feeTotal = scopedFees
    .filter((item) => item.is_active !== false)
    .reduce((sum, item) => sum + asNumber(item.amount), 0);

  const reportRows = useMemo((): ReportRow[] => {
    if (activeTab === "students") {
      return scopedStudents.map((item) => ({
        id: item.id,
        name: [item.first_name, item.second_name, item.last_name]
          .filter(Boolean)
          .join(" "),
        detail: `${item.admission_number || t("noAdmissionNumber")} · ${item.gender || t("genderNotSet")}`,
        amount: 0,
        status: item.status || "active",
        date: item.admission_date || item.created_at || "",
      }));
    }

    if (activeTab === "admissions") {
      return dateStudents.map((item) => ({
        id: item.id,
        name: [item.first_name, item.second_name, item.last_name]
          .filter(Boolean)
          .join(" "),
        detail: item.admission_number || t("admissionNumberNotSet"),
        amount: 0,
        status: item.status || "active",
        date: item.admission_date || item.created_at || "",
      }));
    }

    if (activeTab === "financial") {
      return datePayments.map((item) => ({
        id: item.id,
        name: item.transaction_reference || item.id.slice(0, 8),
        detail: `${item.payment_method || t("methodNotSet")} · ${item.status || t("unknown")}`,
        amount: asNumber(item.amount_paid),
        status: item.status || t("unknown"),
        date: item.payment_date_actual || item.payment_date || "",
      }));
    }

    if (activeTab === "attendance") {
      return dateAttendance.map((item) => ({
        id: item.id,
        name: item.student_id || t("unknownStudent"),
        detail: `${t("classId")}: ${item.class_id || t("notSet")}`,
        amount: 0,
        status: item.status || t("unknown"),
        date: item.attendance_date,
      }));
    }

    if (activeTab === "academic") {
      return dateExams.map((item) => ({
        id: item.id,
        name: item.exam_name || t("untitledExam"),
        detail:
          [item.class_name, item.subject].filter(Boolean).join(" · ") ||
          t("classSubjectNotSet"),
        amount: 0,
        status:
          item.results_published ||
          ["published", "locked"].includes(
            String(item.results_status || "").toLowerCase(),
          )
            ? "published"
            : "not published",
        date: item.exam_date || "",
      }));
    }

    if (activeTab === "staff") {
      return scopedStaff.map((item) => ({
        id: item.id,
        name:
          [item.first_name, item.last_name].filter(Boolean).join(" ") ||
          item.id,
        detail: item.staff_role || t("roleNotSet"),
        amount: 0,
        status: item.status || "active",
        date: "",
      }));
    }

    return [];
  }, [
    activeTab,
    scopedStudents,
    dateStudents,
    datePayments,
    dateAttendance,
    dateExams,
    scopedStaff,
    t,
  ]);

  const filteredRows = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return reportRows.filter((row) => {
      if (!query) return true;

      return (
        row.name.toLowerCase().includes(query) ||
        row.detail.toLowerCase().includes(query) ||
        row.status.toLowerCase().includes(query)
      );
    });
  }, [reportRows, searchTerm]);

  const resetFilters = () => {
    setSearchTerm("");
    setFromDate("");
    setToDate("");
    if (isOwner) setSelectedBranch("all");
    setNotice(t("filtersCleared"));
  };

  const exportCurrentReport = () => {
    if (!filteredRows.length) {
      setNotice(t("nothingToExport"));
      return;
    }

    const headers =
      activeTab === "financial"
        ? [t("receiptId"), t("paymentMethod"), t("amount"), t("status"), t("date")]
        : [t("nameId"), t("details"), t("status"), t("date")];

    const rows = filteredRows.map((item) =>
      activeTab === "financial"
        ? [
            item.name,
            item.detail,
            String(item.amount),
            item.status,
            item.date,
          ]
        : [item.name, item.detail, item.status, item.date],
    );

    downloadCSV(`maamulx-${activeTab}-report.csv`, [headers, ...rows]);
    setNotice(t("reportDownloaded"));
  };

  const setQuickDate = (range: "today" | "month" | "year" | "all") => {
    const today = new Date();
    const format = (date: Date) =>
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

    if (range === "all") {
      setFromDate("");
      setToDate("");
      return;
    }

    const start = new Date(today);
    if (range === "month") start.setDate(1);
    if (range === "year") start.setMonth(0, 1);

    setFromDate(format(start));
    setToDate(format(today));
  };

  const statusClass = (status: string) => {
    const value = status.toLowerCase();

    if (
      ["active", "paid", "present", "published", "approved"].includes(value)
    ) {
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
    }

    if (
      ["absent", "inactive", "pending", "not published"].includes(value)
    ) {
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400";
    }

    if (["late", "excused"].includes(value)) {
      return "bg-blue-500/10 text-blue-600 dark:text-blue-400";
    }

    return dark
      ? "bg-slate-700 text-slate-300"
      : "bg-slate-100 text-slate-600";
  };

  if (loading) {
    return (
      <div
        className={`relative min-h-screen w-full max-w-none min-w-0 overflow-x-clip px-0 py-0.5 sm:py-1 m-0 font-sans transition-colors duration-300 ${
          dark ? "bg-[#0B1120] text-slate-100" : "bg-[#F8FAFC] text-slate-900"
        }`}
      >
        <div
          className={`relative z-10 isolate box-border w-full min-w-0 self-stretch overflow-hidden rounded-3xl border p-3 sm:p-4 lg:p-5 space-y-4 sm:space-y-5 shadow-xl backdrop-blur-xl ${
            darkMode
              ? "border-blue-400/25 bg-gradient-to-br from-blue-950/75 via-[#0B1120]/80 to-slate-900/75 text-slate-100"
              : "border-blue-200/80 bg-gradient-to-br from-white/80 via-blue-50/70 to-white/75 text-slate-900"
          }`}>
        {/* Header Skeleton */}
        <div className={`p-5 rounded-2xl border ${dark ? "bg-[#111827] border-slate-700/70" : "bg-white border-slate-200"}`}>
          <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
            <div className="flex items-center gap-3">
              <div className={`h-12 w-12 rounded-2xl ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
              <div className="space-y-2">
                <div className={`h-5 w-48 rounded-lg ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
                <div className={`h-4 w-72 rounded-lg ${dark ? "bg-slate-800/70" : "bg-slate-200/70"}`} />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className={`h-10 w-24 rounded-xl ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
              <div className={`h-10 w-28 rounded-xl ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
              <div className={`h-10 w-32 rounded-xl ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
            </div>
          </div>
        </div>

        {/* Filters Box Skeleton */}
        <div className={`p-5 rounded-2xl border ${dark ? "bg-[#111827] border-slate-700/70" : "bg-white border-slate-200"}`}>
          <div className="space-y-3">
            <div className={`h-4 w-32 rounded ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className={`h-11 rounded-xl ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
              ))}
            </div>
          </div>
        </div>

        {/* Metrics Cards Grid Skeleton */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={`h-32 rounded-2xl border p-5 ${dark ? "bg-[#111827] border-slate-700/70" : "bg-white border-slate-200"}`}>
              <div className="flex justify-between">
                <div className={`h-11 w-11 rounded-xl ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
                <div className={`h-5 w-16 rounded-full ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
              </div>
              <div className={`mt-4 h-3 w-24 rounded ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
              <div className={`mt-2 h-7 w-32 rounded ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
            </div>
          ))}
        </div>

        {/* Main Content Table/Cards Skeleton */}
        <div className={`h-80 rounded-2xl border p-5 ${dark ? "bg-[#111827] border-slate-700/70" : "bg-white border-slate-200"}`}>
          <div className="flex justify-between items-center mb-6">
            <div className={`h-5 w-40 rounded ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
            <div className={`h-10 w-64 rounded-xl ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
          </div>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className={`h-12 w-full rounded-xl ${dark ? "bg-slate-800/60" : "bg-slate-100"}`} />
            ))}
          </div>
        </div>
        </div>
      </div>
    );
  }

  if (!allowed || !schoolId) {
    return (
      <div
        className={`flex min-h-[60vh] items-center justify-center p-5 ${
          dark ? "bg-[#0B1120]" : "bg-slate-50"
        }`}
      >
        <div
          className={`max-w-lg rounded-2xl border p-6 text-center ${
            dark
              ? "border-slate-700 bg-[#111827]"
              : "border-slate-200 bg-white"
          }`}
        >
          <ShieldCheck size={36} className="mx-auto text-amber-500" />
          <h2 className={`mt-4 text-xl font-extrabold ${headingClass}`}>
            {t("accessRestricted")}
          </h2>
          <p className={`mt-2 text-sm ${mutedClass}`}>
            {error ||
              t("accessOnly")}
          </p>
          <button
            type="button"
            onClick={() => void fetchReports(true)}
            disabled={refreshing}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            {t("tryAgain")}
          </button>
        </div>
      </div>
    );
  }

  const metrics = [
    {
      label: t("totalStudents"),
      value: scopedStudents.length.toLocaleString(),
      note: `${activeStudents.toLocaleString()} ${t("active")}`,
      icon: Users,
      color: "blue",
    },
    {
      label: t("feesCollected"),
      value: money(totalCollected, "ETB", currentLanguage === "am" ? "am-ET" : currentLanguage === "so" ? "so-ET" : "en-ET"),
      note: `${paidPayments.length} ${t("paidTransactions")}`,
      icon: Wallet,
      color: "emerald",
    },
    {
      label: t("attendanceRate"),
      value: attendanceRate == null ? "—" : `${attendanceRate}%`,
      note: `${dateAttendance.length} ${t("attendanceRecords")}`,
      icon: CalendarCheck,
      color: "amber",
    },
    {
      label: t("academicAverage"),
      value: averageScore == null ? "—" : `${averageScore.toFixed(1)}%`,
      note: `${visibleResults.length} ${t("approvedResults")}`,
      icon: GraduationCap,
      color: "violet",
    },
  ];

  return (
    <div
      className={`relative min-h-screen w-full max-w-none min-w-0 overflow-x-clip px-0 py-0.5 sm:py-1 m-0 font-sans transition-colors duration-300 ${
        dark ? "bg-[#0B1120] text-slate-100" : "bg-[#F8FAFC] text-slate-900"
      }`}
    >
      {/* Background Ambient Layers with Blue Glowing Effects */}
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
                background: 'radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)',
                boxShadow: 'inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)'
              }}
            />
            <div
              className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40"
              style={{
                background: 'radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)',
                boxShadow: '0 0 100px rgba(59, 130, 246, 0.4)'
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
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59, 130, 246, ${darkMode ? '0.22' : '0.08'}), transparent)`
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${darkMode ? 'rgba(255, 255, 255, 0.07)' : 'rgba(15, 23, 42, 0.035)'} 1.4px, transparent 1.4px)`,
            backgroundSize: '28px 28px'
          }}
        />

        <svg className="w-full h-full" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
          <defs>
            <linearGradient id="waveRibbonGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2" />
              <stop offset="35%" stopColor="#60A5FA" stopOpacity="1" />
              <stop offset="70%" stopColor="#3B82F6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.2" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={darkMode ? "6" : "2"} result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <g filter="url(#glow)" style={{ stroke: 'url(#waveRibbonGrad)', strokeWidth: darkMode ? '2px' : '1.2px', fill: 'none', opacity: darkMode ? 0.95 : 0.65 }}>
            <path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" />
            <path d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365" opacity="0.7" />
            <path d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350" opacity="0.4" />
          </g>
        </svg>
      </div>

    {/* REPORT CONTAINER */}
<div
  className={`relative z-10 isolate box-border w-full min-w-0 self-stretch overflow-hidden rounded-3xl border p-3 sm:p-4 lg:p-5 space-y-4 sm:space-y-5 shadow-xl backdrop-blur-xl ${
  darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
      }`}>

<div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

  {/* Title Section */}
  <div className="flex min-w-0 items-center gap-3">
    <div
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border sm:h-12 sm:w-12 ${
        darkMode
          ? "bg-blue-500/15 text-blue-300 border-blue-400/20"
          : "bg-blue-100 text-blue-700 border-blue-200"
      }`}
    >
      <BarChart3 size={24} />
    </div>

    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="break-words text-lg font-extrabold tracking-tight sm:text-2xl">
          {t("pageTitle")}
        </h1>
      </div>

      <p className={`mt-1 text-xs leading-relaxed sm:text-sm ${mutedClass}`}>
        {t("pageDescription")}
      </p>
    </div>
  </div>

  {/* Action Buttons - Equal Width & Height */}
  <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:w-auto lg:min-w-[420px]">

    {/* Reset Filters */}
    <button
      type="button"
      onClick={resetFilters}
      className={`flex min-h-[42px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-2 py-2.5 text-xs font-semibold transition sm:text-sm ${
        dark
          ? "border-slate-700 bg-[#111827] text-slate-200 hover:bg-slate-800"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
      }`}
    >
      <RefreshCw size={16} className="shrink-0" />
      <span>{t("reset")}</span>
    </button>

    {/* Export CSV */}
    <button
      type="button"
      onClick={exportCurrentReport}
      className="flex min-h-[42px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-blue-600 px-2 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 sm:text-sm"
    >
      <Download size={16} className="shrink-0" />
      <span>{t("exportCSV")}</span>
    </button>

    {/* Refresh Data */}
    <button
      type="button"
      onClick={() => void fetchReports(true)}
      disabled={refreshing}
      className={`flex min-h-[42px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-2 py-2.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-1 sm:text-sm ${
        dark
          ? "border-slate-700 bg-[#111827] text-slate-200 hover:bg-slate-800"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
      }`}
    >
      <RefreshCw
        size={16}
        className={`shrink-0 ${refreshing ? "animate-spin" : ""}`}
      />
      <span>{refreshing ? t("refreshing") : t("refreshData")}</span>
    </button>

  </div>
</div>


        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/[0.06] p-4 text-sm text-rose-600 dark:text-rose-400">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="font-bold">{t("loadError")}</p>
              <p className="mt-1 break-words">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => setError("")}
              aria-label={t("dismissError")}
            >
              <X size={17} />
            </button>
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-blue-500/20 bg-blue-500/[0.06] px-4 py-3 text-sm text-blue-600 dark:text-blue-400"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label={t("dismissMessage")}
            >
              <X size={16} />
            </button>
          </div>
        )}

        <section className={`${cardClass} p-3 sm:p-4 lg:p-5`}>
          <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Filter size={18} className="text-blue-500" />
                <h2 className={`font-bold ${headingClass}`}>{t("reportFilters")}</h2>
              </div>
              <p className={`mt-1 text-xs ${mutedClass}`}>
                {t("filterDescription")}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { label: t("today"), value: "today" as const },
                { label: t("thisMonth"), value: "month" as const },
                { label: t("thisYear"), value: "year" as const },
                { label: t("allDates"), value: "all" as const },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setQuickDate(item.value)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                    dark
                      ? "border-slate-700 bg-slate-900 text-slate-300 hover:border-blue-500/50"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:gap-4 xl:grid-cols-4">
            <label className="space-y-1.5">
              <span className={`block text-xs font-bold ${mutedClass}`}>
                {t("branch")}
              </span>
              <select
                value={isManager ? assignedBranchId : selectedBranch}
                onChange={(event) => setSelectedBranch(event.target.value)}
                disabled={isManager}
                className={inputClass}
              >
                {isOwner && <option value="all">{t("allBranches")}</option>}
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.branch_name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5">
              <span className={`block text-xs font-bold ${mutedClass}`}>
                {t("fromDate")} · {calendarType === "ethiopian" ? t("ethiopianCalendar") : t("gregorianCalendar")}
              </span>
              <CalendarDatePicker
                value={fromDate}
                calendarType={calendarType}
                inputClass={inputClass}
                dark={dark}
                placeholder={calendarType === "ethiopian" ? t("selectEthiopianDate") : t("selectGregorianDate")}
                ariaLabel={t("selectStartDate")}
                maxValue={toDate || undefined}
                onChange={(value) => {
                  setFromDate(value);
                  setNotice("");
                }}
              />
            </label>

            <label className="space-y-1.5">
              <span className={`block text-xs font-bold ${mutedClass}`}>
                {t("toDate")} · {calendarType === "ethiopian" ? t("ethiopianCalendar") : t("gregorianCalendar")}
              </span>
              <CalendarDatePicker
                value={toDate}
                calendarType={calendarType}
                inputClass={inputClass}
                dark={dark}
                placeholder={calendarType === "ethiopian" ? t("selectEthiopianDate") : t("selectGregorianDate")}
                ariaLabel={t("selectEndDate")}
                minValue={fromDate || undefined}
                onChange={(value) => {
                  setToDate(value);
                  setNotice("");
                }}
              />
            </label>

            <div className="flex items-end">
              <button
                type="button"
                onClick={() => setShowFilters((value) => !value)}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                  dark
                    ? "border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <CalendarDays size={16} />
                {showFilters ? t("hideOptions") : t("filterOptions")}
                <ChevronDown
                  size={15}
                  className={showFilters ? "rotate-180" : ""}
                />
              </button>
            </div>
          </div>

          {showFilters && (
            <div
              className={`mt-4 rounded-xl border p-4 ${
                dark
                  ? "border-slate-700 bg-slate-900/70"
                  : "border-slate-100 bg-slate-50"
              }`}
            >
              <p className={`text-sm font-bold ${headingClass}`}>
                {t("dataDefinitions")}
              </p>
              <div
                className={`mt-2 grid grid-cols-1 gap-3 text-xs leading-5 sm:grid-cols-2 ${mutedClass}`}
              >
                <p>
                  {t("paymentDefinition")}
                </p>
                <p>
                  {t("academicDefinition")}
                </p>
                <p>
                  {t("attendanceDefinition")}
                </p>
                <p>
                  {t("feeDefinitionNote")}
                </p>
              </div>
            </div>
          )}
        </section>

        <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            const style = palette[metric.color];

            return (
              <div key={metric.label} className={`${cardClass} min-w-0 p-3 sm:p-5`}>
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${style.icon}`}
                  >
                    <Icon size={21} />
                  </div>
                  <span
                    className={`rounded-full px-2 py-1 text-[10px] font-bold ${
                      dark
                        ? "bg-slate-800 text-slate-400"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {t("liveData")}
                  </span>
                </div>
                <p className={`mt-4 text-sm font-semibold ${mutedClass}`}>
                  {metric.label}
                </p>
                <p
                  className={`mt-1 break-words text-xl sm:text-2xl font-extrabold tracking-tight ${headingClass}`}
                >
                  {metric.value}
                </p>
                <p className={`mt-2 text-xs ${mutedClass}`}>{metric.note}</p>
              </div>
            );
          })}
        </section>

        <section className="grid grid-cols-1 gap-3 xl:grid-cols-3">
          <div className={`${cardClass} p-3 sm:p-4 lg:p-5 xl:col-span-2`}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className={`font-extrabold ${headingClass}`}>
                  {t("studentOverview")}
                </h2>
                <p className={`mt-1 text-xs ${mutedClass}`}>
                  {t("studentOverviewHint")}
                </p>
              </div>
              <span
                className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                  dark
                    ? "bg-slate-800 text-slate-300"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <Activity size={14} />
                {scopedStudents.length} {t("studentsCount")}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className={`text-sm font-semibold ${headingClass}`}>
                    {t("genderDistribution")}
                  </span>
                  <span className={`text-xs ${mutedClass}`}>
                    {scopedStudents.length} {t("total")}
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  {[
                    { label: t("female"), count: femaleStudents, color: "bg-rose-500" },
                    { label: t("male"), count: maleStudents, color: "bg-blue-500" },
                    {
                      label: t("notSpecified"),
                      count: Math.max(
                        0,
                        scopedStudents.length - femaleStudents - maleStudents,
                      ),
                      color: "bg-slate-400",
                    },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="mb-1.5 flex justify-between gap-2 text-xs">
                        <span className={mutedClass}>{item.label}</span>
                        <span className={`font-bold ${headingClass}`}>
                          {item.count}
                          {scopedStudents.length
                            ? ` · ${Math.round((item.count / scopedStudents.length) * 100)}%`
                            : ""}
                        </span>
                      </div>
                      <div
                        className={`h-2.5 overflow-hidden rounded-full ${
                          dark ? "bg-slate-800" : "bg-slate-100"
                        }`}
                      >
                        <div
                          className={`h-full rounded-full transition-all ${item.color}`}
                          style={{
                            width: `${
                              scopedStudents.length
                                ? (item.count / scopedStudents.length) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className={`text-sm font-semibold ${headingClass}`}>
                    {t("studentStatus")}
                  </span>
                  <span className={`text-xs ${mutedClass}`}>
                    {scopedStudents.length} {t("total")}
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  {[
                    {
                      label: t("active"),
                      count: activeStudents,
                      color: "bg-emerald-500",
                    },
                    {
                      label: t("graduated"),
                      count: scopedStudents.filter(
                        (item) =>
                          String(item.status || "").toLowerCase() === "graduated",
                      ).length,
                      color: "bg-violet-500",
                    },
                    {
                      label: t("inactive"),
                      count: scopedStudents.filter(
                        (item) =>
                          String(item.status || "").toLowerCase() === "inactive",
                      ).length,
                      color: "bg-amber-500",
                    },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="mb-1.5 flex justify-between gap-2 text-xs">
                        <span className={mutedClass}>{item.label}</span>
                        <span className={`font-bold ${headingClass}`}>
                          {item.count}
                        </span>
                      </div>
                      <div
                        className={`h-2.5 overflow-hidden rounded-full ${
                          dark ? "bg-slate-800" : "bg-slate-100"
                        }`}
                      >
                        <div
                          className={`h-full rounded-full transition-all ${item.color}`}
                          style={{
                            width: `${
                              scopedStudents.length
                                ? (item.count / scopedStudents.length) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className={`${cardClass} p-3 sm:p-4 lg:p-5`}>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                <Wallet size={21} />
              </div>
              <div>
                <h2 className={`font-extrabold ${headingClass}`}>
                  {t("financialSummary")}
                </h2>
                <p className={`mt-1 text-xs ${mutedClass}`}>{t("paymentsAndFees")}</p>
              </div>
            </div>

            <div
              className={`mt-3 rounded-xl p-3 ${
                dark ? "bg-slate-900" : "bg-slate-50"
              }`}
            >
              <p className={`text-xs font-semibold ${mutedClass}`}>
                {t("collectedPayments")}
              </p>
              <p className="mt-1 break-words text-2xl font-extrabold text-emerald-500">
                {money(totalCollected, "ETB", currentLanguage === "am" ? "am-ET" : currentLanguage === "so" ? "so-ET" : "en-ET")}
              </p>
              <p className={`mt-2 text-xs ${mutedClass}`}>
                {paidPayments.length} {t("paidPaymentRecords")}
              </p>
            </div>

            <div
              className={`mt-2 rounded-xl border p-3 ${
                dark ? "border-slate-700" : "border-slate-200"
              }`}
            >
              <p className={`text-xs font-semibold ${mutedClass}`}>
                {t("activeFeeDefinitionsCard")}
              </p>
              <p className={`mt-1 text-xl font-extrabold ${headingClass}`}>
                {money(feeTotal, "ETB", currentLanguage === "am" ? "am-ET" : currentLanguage === "so" ? "so-ET" : "en-ET")}
              </p>
              <p className={`mt-2 text-[11px] leading-5 ${mutedClass}`}>
                {t("feeDefinitionNote")}
              </p>
            </div>

            <div
              className={`mt-3 flex items-center justify-between rounded-xl border p-3 ${
                dark ? "border-slate-700" : "border-slate-200"
              }`}
            >
              <div>
                <p className={`text-xs font-semibold ${mutedClass}`}>
                  {t("transactionsInRange")}
                </p>
                <p className={`mt-1 text-lg font-extrabold ${headingClass}`}>
                  {datePayments.length}
                </p>
              </div>
              <FileSpreadsheet size={20} className="text-emerald-500" />
            </div>
          </div>
        </section>

        <section>
          <div className={`mb-4 p-4 sm:p-5 rounded-2xl border transition-colors ${
            darkMode 
              ? "bg-slate-900/60 border-slate-700/70" 
              : "bg-white border-slate-200/80 shadow-sm"
          }`}>
            <h2 className={`text-lg font-extrabold ${headingClass}`}>
              {t("exploreReports")}
            </h2>
            <p className={`mt-1 text-sm ${mutedClass}`}>
              {t("chooseReport")}
            </p>
          </div>

          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
            {categories.map((category) => {
              const Icon = category.icon;
              const active = activeTab === category.id;
              const style = palette[category.color];

              return (
                <button
                  type="button"
                  key={category.id}
                  onClick={() => {
                    setActiveTab(category.id);
                    setSearchTerm("");
                  }}
                  aria-pressed={active}
                  className={`rounded-2xl border p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${
                    active
                      ? style.selected
                      : dark
                        ? "border-slate-700/70 bg-[#111827] hover:border-slate-600"
                        : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${style.icon}`}
                    >
                      <Icon size={22} />
                    </div>
                    {active && <CheckCircle2 size={18} className={style.text} />}
                  </div>
                  <h3 className={`mt-4 font-bold ${headingClass}`}>
                    {t(`${categoryTranslationPrefix[category.id]}Reports`)}
                  </h3>
                  <p className={`mt-1 text-xs font-semibold ${style.text}`}>
                    {t(`${categoryTranslationPrefix[category.id]}Subtitle`)}
                  </p>
                  <p className={`mt-2 text-xs leading-5 ${mutedClass}`}>
                    {t(`${categoryTranslationPrefix[category.id]}Description`)}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section className={`${cardClass} overflow-hidden`}>
          <div
            className={`flex flex-col gap-3 border-b p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4 lg:p-5 ${
              dark ? "border-slate-700" : "border-slate-200"
            }`}
          >
            <div>
              <h2 className={`font-extrabold ${headingClass}`}>
                {t(`${categoryTranslationPrefix[activeTab]}Reports`)}
              </h2>
              <p className={`mt-1 text-xs ${mutedClass}`}>
                {filteredRows.length} {t("records")} · {t("branchDateApplied")}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(200px,1fr)_auto] sm:items-center xl:min-w-[420px]">
              <div className="relative min-w-0">
                <Search
                  size={16}
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${mutedClass}`}
                />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder={t("searchReport")}
                  className={`${inputClass} pl-9`}
                />
              </div>
              <button
                type="button"
                onClick={exportCurrentReport}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500"
              >
                <ArrowDownToLine size={16} />
                {t("exportVisible")}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className={dark ? "bg-slate-900/80" : "bg-slate-50"}>
                  {[
                    t("nameReceipt"),
                    t("details"),
                    t("date"),
                    t("status"),
                    ...(activeTab === "financial" ? [t("amount")] : []),
                    t("action"),
                  ].map((heading) => (
                    <th
                      key={heading}
                      className={`px-5 py-3 text-[10px] font-bold uppercase tracking-wider ${mutedClass}`}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => (
                  <tr
                    key={row.id}
                    className={`border-t transition hover:bg-blue-500/[0.025] ${
                      dark ? "border-slate-800" : "border-slate-100"
                    }`}
                  >
                    <td className="px-5 py-4">
                      <p className={`font-semibold ${headingClass}`}>
                        {row.name}
                      </p>
                      <p className={`mt-1 text-[10px] ${mutedClass}`}>
                        {t("id")}: {row.id.slice(0, 12)}
                      </p>
                    </td>
                    <td className={`max-w-xs px-5 py-4 text-xs ${mutedClass}`}>
                      <span className="line-clamp-2">{row.detail}</span>
                    </td>
                    <td className={`whitespace-nowrap px-5 py-4 text-xs ${mutedClass}`}>
                      {row.date ? row.date.slice(0, 10) : "—"}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${statusClass(row.status)}`}
                      >
                        {row.status}
                      </span>
                    </td>
                    {activeTab === "financial" && (
                      <td className={`whitespace-nowrap px-5 py-4 font-bold ${headingClass}`}>
                        {money(row.amount, "ETB", currentLanguage === "am" ? "am-ET" : currentLanguage === "so" ? "so-ET" : "en-ET")}
                      </td>
                    )}
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() =>
                          downloadCSV(
                            `maamulx-${activeTab}-${row.id.slice(0, 8)}.csv`,
                            [
                              [
                                t("nameReceipt"),
                                t("details"),
                                t("amount"),
                                t("status"),
                                t("date"),
                                `${t("id")}`,
                              ],
                              [
                                row.name,
                                row.detail,
                                String(row.amount),
                                row.status,
                                row.date,
                                row.id,
                              ],
                            ],
                          )
                        }
                        title={t("exportRecord")}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition ${
                          dark
                            ? "border-slate-700 text-blue-400 hover:bg-slate-800"
                            : "border-slate-200 text-blue-600 hover:bg-blue-50"
                        }`}
                      >
                        <Download size={14} />
                        CSV
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredRows.length === 0 && (
                  <tr>
                    <td
                      colSpan={activeTab === "financial" ? 6 : 5}
                      className="px-5 py-14 text-center"
                    >
                      <div
                        className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl ${
                          dark
                            ? "bg-slate-800 text-slate-500"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        <Search size={22} />
                      </div>
                      <p className={`mt-3 font-bold ${headingClass}`}>
                        {t("noRecords")}
                      </p>
                      <p className={`mt-1 text-xs ${mutedClass}`}>
                        {t("noRecordsHint")}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchTerm("");
                          setFromDate("");
                          setToDate("");
                        }}
                        className="mt-3 text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
                      >
                        {t("clearSearchDates")}
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div
            className={`flex flex-col gap-2 border-t px-4 py-4 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-5 ${
              dark
                ? "border-slate-700 text-slate-400"
                : "border-slate-200 text-slate-500"
            }`}
          >
            <span>{t("showing")} {filteredRows.length} {t("records")}</span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} />
              {t("schoolScopedCard")}
            </span>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: t("activeStaff"),
              value: activeStaff,
              icon: UserRoundCheck,
              color: "cyan",
            },
            {
              label: t("publishedExams"),
              value: publishedExams,
              icon: BookOpen,
              color: "violet",
            },
            {
              label: t("attendanceRecords"),
              value: dateAttendance.length,
              icon: Activity,
              color: "amber",
            },
            {
              label: t("feeDefinitions"),
              value: scopedFees.filter((item) => item.is_active !== false).length,
              icon: Wallet,
              color: "emerald",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className={`${cardClass} flex items-center gap-3 p-4`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${palette[item.color].icon}`}
                >
                  <Icon size={19} />
                </div>
                  <div className="min-w-0">
                  <p className={`text-xs font-semibold ${mutedClass}`}>
                    {item.label}
                  </p>
                  <p className={`mt-1 text-xl font-extrabold ${headingClass}`}>
                    {item.value.toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
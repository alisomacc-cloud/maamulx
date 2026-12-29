import {
  createClient,
  type SupabaseClient,
  type User,
} from "https://esm.sh/@supabase/supabase-js@2";

/* ============================================================
   TYPES
============================================================ */

type Action =
  | "create_staff"
  | "create_login_account"
  | "update_login_password"
  | "list_staff"
  | "update_staff_status"
  | "archive_staff"
  | "delete_archived_staff"
  | "save_attendance"
  | "save_attendance_batch";

type StaffRole =
  | "manager"
  | "cashier"
  | "registrar"
  | "teacher"
  | "other_staff";

type SalaryFrequency =
  | "monthly"
  | "weekly"
  | "daily";

type StaffStatus =
  | "active"
  | "inactive"
  | "suspended";

interface RequestBody {
  action?: Action;

  user_id?: string | null;
  staff_profile_id?: string | null;

  school_id: string;
  school_branch_id?: string | null;

  name?: string | null;
  email?: string | null;
  phone?: string | null;

  password?: string | null;
  send_email?: boolean;

  role?: string | null;
  role_id?: string | null;

  employee_number?: string | null;

  salary?: number | null;
  salary_currency?: string | null;
  salary_frequency?: SalaryFrequency;

  hire_date?: string | null;
  job_title?: string | null;
  notes?: string | null;
  gender?: string | null;
  photo_url?: string | null;

  status?: StaffStatus;
  staff_role?: string | null;

  attendance_date?: string | null;
  attendance_status?: "Present" | "Absent" | "Late" | "Excused";
  attendance_records?: Array<{
    user_id?: string | null;
    staff_profile_id?: string | null;
    school_branch_id?: string | null;
    attendance_date?: string | null;
    attendance_status?: "Present" | "Absent" | "Late" | "Excused";
    remarks?: string | null;
  }>;
  remarks?: string | null;
}

/* ============================================================
   CORS / RESPONSE
============================================================ */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders,
  });
}

/* ============================================================
   NORMALIZATION
============================================================ */

function normalize(value?: string | null) {
  return String(value ?? "").trim().toLowerCase();
}

function normalizeRole(value?: string | null) {
  return normalize(value)
    .replace(/[\s-]+/g, "_");
}

function normalizeEmail(value?: string | null) {
  const email = normalize(value);
  return email || null;
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isLoginRole(role?: string | null) {
  const normalized = normalizeRole(role);

  return (
    normalized === "manager" ||
    normalized === "cashier" ||
    normalized === "registrar" ||
    normalized === "teacher"
  );
}

function isOwnerRole(role?: string | null) {
  const normalized = normalizeRole(role);

  return (
    normalized === "owner" ||
    normalized === "school_owner" ||
    normalized === "schoolowner" ||
    normalized === "admin"
  );
}

function rolePrefix(role: StaffRole) {
  switch (role) {
    case "manager":
      return "MA";
    case "cashier":
      return "CA";
    case "registrar":
      return "RE";
    case "teacher":
      return "TE";
    case "other_staff":
      return "OS";
    default:
      return "ST";
  }
}

function splitName(fullName: string) {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return {
    first_name: parts[0] || "Staff",
    second_name:
      parts.length > 2
        ? parts.slice(1, -1).join(" ")
        : null,
    last_name:
      parts.length > 1
        ? parts[parts.length - 1]
        : "Staff",
  };
}

/* ============================================================
   TEMPORARY PASSWORD

   Requested production flow:
     Manager  -> MA12345678
     Cashier  -> CA12345678
     Registrar -> RE12345678
     Teacher  -> TE12345678

   The default password is based on the ROLE PREFIX, not the
   employee number. The employee number remains MA-01, CA-01,
   TE-01, RE-01, etc.

   The password is never stored in staff_profiles/users.
============================================================ */

function generateTemporaryPassword(
  role: StaffRole,
  _employeeNumber: string,
) {
  return `${rolePrefix(role)}12345678`;
}

function validatePassword(password: string) {
  return password.length >= 8;
}

/* ============================================================
   FIND AUTH USER BY EMAIL
============================================================ */

async function findAuthUserByEmail(
  admin: SupabaseClient,
  email: string,
): Promise<User | null> {
  let page = 1;
  const perPage = 1000;

  while (true) {
    const { data, error } =
      await admin.auth.admin.listUsers({
        page,
        perPage,
      });

    if (error) throw error;

    const found = data.users.find(
      (user) =>
        normalizeEmail(user.email) === email,
    );

    if (found) return found;

    if (data.users.length < perPage) {
      return null;
    }

    page++;
  }
}

/* ============================================================
   EMPLOYEE NUMBER
============================================================ */

async function generateEmployeeNumber(
  admin: SupabaseClient,
  branchId: string,
  role: StaffRole,
) {
  const prefix = rolePrefix(role);

  const { data, error } = await admin
    .from("staff_profiles")
    .select("employee_number")
    .eq("school_branch_id", branchId)
    .like("employee_number", `${prefix}-%`);

  if (error) throw error;

  let maxNumber = 0;

  for (const row of data ?? []) {
    const value = String(
      row.employee_number ?? "",
    ).trim();

    const match = value.match(
      new RegExp(`^${prefix}-(\\d+)$`),
    );

    if (!match) continue;

    const number = Number(match[1]);

    if (
      Number.isFinite(number) &&
      number > maxNumber
    ) {
      maxNumber = number;
    }
  }

  return `${prefix}-${String(
    maxNumber + 1,
  ).padStart(2, "0")}`;
}

async function generateUniqueEmployeeNumber(
  admin: SupabaseClient,
  branchId: string,
  role: StaffRole,
) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const employeeNumber =
      await generateEmployeeNumber(
        admin,
        branchId,
        role,
      );

    const { data, error } = await admin
      .from("staff_profiles")
      .select("id")
      .eq("school_branch_id", branchId)
      .eq("employee_number", employeeNumber)
      .maybeSingle();

    if (error) throw error;

    if (!data) return employeeNumber;
  }

  throw new Error(
    "Unable to generate a unique employee number. Please try again.",
  );
}

/* ============================================================
   DELETE AUTH USER SAFELY
============================================================ */

async function cleanupAuthUser(
  admin: SupabaseClient,
  userId: string | null,
) {
  if (!userId) return;

  try {
    const { error } =
      await admin.auth.admin.deleteUser(
        userId,
      );

    if (error) {
      console.error(
        "Auth cleanup warning:",
        error,
      );
    }
  } catch (error) {
    console.error(
      "Auth cleanup exception:",
      error,
    );
  }
}

/* ============================================================
   DENO SERVER
============================================================ */

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return json(
      {
        success: false,
        message: "Only POST is allowed.",
      },
      405,
    );
  }

  const supabaseUrl =
    Deno.env.get("SUPABASE_URL");

  const serviceRoleKey =
    Deno.env.get(
      "SUPABASE_SERVICE_ROLE_KEY",
    );

  if (!supabaseUrl || !serviceRoleKey) {
    return json(
      {
        success: false,
        message:
          "Supabase Edge Function secrets are not configured.",
      },
      500,
    );
  }

  const admin = createClient(
    supabaseUrl,
    serviceRoleKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );

  let createdAuthUserId: string | null = null;
  let createdNewAuthUser = false;

  try {
    /* ========================================================
       AUTHENTICATE CALLER
    ======================================================== */

    const authHeader =
      req.headers.get("Authorization");

    const token = authHeader
      ?.replace(/^Bearer\s+/i, "")
      .trim();

    if (!token) {
      return json(
        {
          success: false,
          message:
            "Missing authorization token.",
        },
        401,
      );
    }

    const {
      data: { user: authCaller },
      error: callerAuthError,
    } = await admin.auth.getUser(token);

    if (callerAuthError || !authCaller) {
      return json(
        {
          success: false,
          message:
            "Your session is invalid or expired.",
        },
        401,
      );
    }

    /* ========================================================
       BODY
    ======================================================== */

    let body: RequestBody;

    try {
      body = (await req.json()) as RequestBody;
    } catch {
      return json(
        {
          success: false,
          message: "Invalid JSON request body.",
        },
        400,
      );
    }

    const action =
      body.action ?? "create_staff";

    const schoolId = String(
      body.school_id ?? "",
    ).trim();

    if (!schoolId) {
      return json(
        {
          success: false,
          message: "school_id is required.",
        },
        400,
      );
    }

    /* ========================================================
       CALLER PROFILE
    ======================================================== */

    const {
      data: caller,
      error: callerError,
    } = await admin
      .from("users")
      .select(`
        id,
        school_id,
        status,
        is_super_admin,
        role_id,
        roles (
          id,
          name,
          role,
          permissions
        )
      `)
      .eq("id", authCaller.id)
      .maybeSingle();

    if (callerError) throw callerError;

    if (!caller) {
      return json(
        {
          success: false,
          message:
            "Your users record was not found.",
        },
        403,
      );
    }

    if (
      caller.status &&
      normalize(caller.status) !== "active"
    ) {
      return json(
        {
          success: false,
          message:
            "Your account is not active.",
        },
        403,
      );
    }

    const callerRoleRecord =
      Array.isArray(caller.roles)
        ? caller.roles[0]
        : caller.roles;

    const callerRole = normalizeRole(
      callerRoleRecord?.name ??
        callerRoleRecord?.role,
    );

    const permissions =
      Array.isArray(
        callerRoleRecord?.permissions,
      )
        ? callerRoleRecord.permissions.map(
            (permission: unknown) =>
              normalize(String(permission)),
          )
        : [];

    const isSuperAdmin =
      caller.is_super_admin === true;

    const isOwner =
      isOwnerRole(callerRole);

  const isCashier = callerRole === "cashier";

    const canManageStaff =
      isSuperAdmin ||
      isOwner ||
      permissions.includes("manage_staff") ||
      permissions.includes("manage_users") ||
      permissions.includes("manage_school_staff") ||
      (isCashier && action === "list_staff"); // <--- Waxaan u oggolaanay Cashier-ka action-ka list_staff

  const managerBranchId =
      !isSuperAdmin && !isOwner && (callerRole === "manager" || callerRole === "cashier")
        ? caller.school_branch_id ?? null
        : null;

    if (!canManageStaff) {
      return json(
        {
          success: false,
          message:
            "You do not have permission to manage school staff.",
        },
        403,
      );
    }

    if (
      !isSuperAdmin &&
      caller.school_id !== schoolId
    ) {
      return json(
        {
          success: false,
          message:
            "You cannot manage staff for another school.",
        },
        403,
      );
    }

    /* ========================================================
       SCHOOL
    ======================================================== */

    const {
      data: school,
      error: schoolError,
    } = await admin
      .from("schools")
      .select(`
        id,
        business_id,
        school_name,
        currency,
        status
      `)
      .eq("id", schoolId)
      .maybeSingle();

    if (schoolError) throw schoolError;

    if (!school) {
      return json(
        {
          success: false,
          message: "School not found.",
        },
        404,
      );
    }

    if (
      normalize(school.status) !== "active"
    ) {
      return json(
        {
          success: false,
          message:
            "This school is not active.",
        },
        400,
      );
    }

    /* ========================================================
       LIST STAFF

       The Staffs page reads through this Edge Function instead
       of querying protected tables directly from the browser.
       This keeps the read path consistent with the service-role
       write path and avoids RLS-related empty staff lists.
    ======================================================== */

    if (action === "list_staff") {
      const { data: branchRows, error: branchListError } =
        await admin
          .from("school_branches")
          .select("*")
          .eq("school_id", schoolId)
          .order("branch_name", { ascending: true });

      if (branchListError) throw branchListError;

      let profileQuery = admin
        .from("staff_profiles")
        .select("*")
        .eq("school_id", schoolId);

      if (managerBranchId) {
        profileQuery = profileQuery.eq("school_branch_id", managerBranchId);
      }

      const { data: profileRows, error: profileListError } =
        await profileQuery.order("created_at", { ascending: false });

      if (profileListError) throw profileListError;

      const userIds = (profileRows ?? [])
        .map((profile: any) => profile.user_id)
        .filter(Boolean) as string[];

      let userRows: any[] = [];

      if (userIds.length) {
        const { data, error } = await admin
          .from("users")
          .select(`
            id,
            business_id,
            branch_id,
            role_id,
            name,
            phone,
            email,
            status,
            must_change_password,
            created_at,
            school_id,
            school_branch_id,
            role:roles (
              id,
              name,
              description,
              permissions,
              role
            )
          `)
          .in("id", userIds)
          .eq("school_id", schoolId);

        if (error) throw error;
        userRows = data ?? [];
      }

      const teacherUserIds = userRows
        .filter(
          (user: any) =>
            normalizeRole(
              Array.isArray(user.role)
                ? user.role[0]?.name ?? user.role[0]?.role
                : user.role?.name ?? user.role?.role,
            ) === "teacher",
        )
        .map((user: any) => user.id);

      let teacherRows: any[] = [];

      if (teacherUserIds.length) {
        const { data, error } = await admin
          .from("teachers")
          .select("*")
          .in("user_id", teacherUserIds)
          .eq("school_id", schoolId);

        if (error) throw error;
        teacherRows = data ?? [];
      }

      const { data: roleRows, error: roleListError } =
        await admin
          .from("roles")
          .select("id,name,description,permissions,role")
          .order("name", { ascending: true });

      if (roleListError) throw roleListError;

      const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Addis_Ababa",
      }).format(new Date());

      const { data: attendanceRows, error: attendanceError } =
        await admin
          .from("school_staff_attendance")
          .select("*")
          .eq("school_id", schoolId)
          .eq("attendance_date", today);

      if (attendanceError) throw attendanceError;

      return json({
        success: true,
        branches: branchRows ?? [],
        profiles: profileRows ?? [],
        users: userRows,
        teachers: teacherRows,
        roles: roleRows ?? [],
        attendance: attendanceRows ?? [],
      });
    }

    /* ========================================================
       UPDATE STAFF STATUS
    ======================================================== */

    if (action === "update_staff_status") {
      const profileId = String(body.staff_profile_id ?? "").trim();
      const nextStatus = body.status;
      if (!profileId || !nextStatus || !["active", "inactive", "suspended"].includes(nextStatus)) {
        return json({ success: false, message: "A valid staff profile and status are required." }, 400);
      }

      const { data: target, error: targetError } = await admin
        .from("staff_profiles")
        .select("*")
        .eq("id", profileId)
        .eq("school_id", schoolId)
        .maybeSingle();
      if (targetError) throw targetError;
      if (!target) return json({ success: false, message: "Staff profile was not found." }, 404);

      if (managerBranchId && target.school_branch_id !== managerBranchId) {
        return json({ success: false, message: "You can only manage staff in your assigned branch." }, 403);
      }
      if (normalizeRole(target.staff_role) === "manager" && !isOwner && !isSuperAdmin) {
        return json({ success: false, message: "Only the School Owner can manage a Manager." }, 403);
      }

      const { error: profileError } = await admin
        .from("staff_profiles")
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq("id", profileId)
        .eq("school_id", schoolId);
      if (profileError) throw profileError;

      if (target.user_id) {
        const { error: userError } = await admin
          .from("users")
          .update({ status: nextStatus })
          .eq("id", target.user_id)
          .eq("school_id", schoolId);
        if (userError) throw userError;
      }

      await admin.from("audit_logs").insert({
        user_id: authCaller.id,
        action: "staff_status_updated",
        table_name: "staff_profiles",
        record_id: profileId,
        business_id: school.business_id ?? null,
        school_id: schoolId,
        school_branch_id: target.school_branch_id ?? null,
        old_data: { status: target.status },
        new_data: { status: nextStatus },
      });

      return json({ success: true, status: nextStatus });
    }

    /* ========================================================
       ARCHIVE STAFF
    ======================================================== */

    if (action === "archive_staff") {
      const profileId = String(body.staff_profile_id ?? "").trim();
      if (!profileId) return json({ success: false, message: "staff_profile_id is required." }, 400);

      const { data: target, error: targetError } = await admin
        .from("staff_profiles")
        .select("*")
        .eq("id", profileId)
        .eq("school_id", schoolId)
        .maybeSingle();
      if (targetError) throw targetError;
      if (!target) return json({ success: false, message: "Staff profile was not found." }, 404);
      if (managerBranchId && target.school_branch_id !== managerBranchId) {
        return json({ success: false, message: "You can only archive staff in your assigned branch." }, 403);
      }
      if (normalizeRole(target.staff_role) === "manager" && !isOwner && !isSuperAdmin) {
        return json({ success: false, message: "Only the School Owner can archive a Manager." }, 403);
      }
      if (target.is_archived === true) return json({ success: true, already_archived: true });

      const { error: archiveError } = await admin
        .from("staff_profiles")
        .update({
          is_archived: true,
          archived_at: new Date().toISOString(),
          archived_by: authCaller.id,
          updated_at: new Date().toISOString(),
        })
        .eq("id", profileId)
        .eq("school_id", schoolId);
      if (archiveError) throw archiveError;

      if (target.user_id) {
        const { error: userError } = await admin
          .from("users")
          .update({ status: "inactive" })
          .eq("id", target.user_id)
          .eq("school_id", schoolId);
        if (userError) throw userError;
      }

      await admin.from("audit_logs").insert({
        user_id: authCaller.id,
        action: "staff_archived",
        table_name: "staff_profiles",
        record_id: profileId,
        business_id: school.business_id ?? null,
        school_id: schoolId,
        school_branch_id: target.school_branch_id ?? null,
        old_data: { is_archived: target.is_archived ?? false, status: target.status },
        new_data: { is_archived: true, archived_at: new Date().toISOString() },
      });

      return json({ success: true, is_archived: true });
    }

    /* ========================================================
       PERMANENTLY DELETE ARCHIVED STAFF
    ======================================================== */

    if (action === "delete_archived_staff") {
      const profileId = String(body.staff_profile_id ?? "").trim();
      if (!profileId) {
        return json({ success: false, message: "staff_profile_id is required." }, 400);
      }

      const { data: target, error: targetError } = await admin
        .from("staff_profiles")
        .select("*")
        .eq("id", profileId)
        .eq("school_id", schoolId)
        .maybeSingle();

      if (targetError) throw targetError;
      if (!target) {
        return json({ success: false, message: "Staff profile was not found." }, 404);
      }
      if (managerBranchId && target.school_branch_id !== managerBranchId) {
        return json({ success: false, message: "You can only delete staff in your assigned branch." }, 403);
      }
      if (target.is_archived !== true) {
        return json({ success: false, message: "Only archived staff can be permanently deleted." }, 400);
      }
      if (normalizeRole(target.staff_role) === "manager" && !isOwner && !isSuperAdmin) {
        return json({ success: false, message: "Only the School Owner can permanently delete a Manager." }, 403);
      }

      const employeeNumber = target.employee_number ?? null;
      const targetUserId = target.user_id ?? null;

      // Remove attendance linked through either identity before deleting the profile.
      let attendanceDelete = admin
        .from("school_staff_attendance")
        .delete()
        .eq("school_id", schoolId);

      if (targetUserId) {
        const { error } = await attendanceDelete.or(
          `staff_profile_id.eq.${profileId},user_id.eq.${targetUserId}`
        );
        if (error) throw error;
      } else {
        const { error } = await attendanceDelete.eq("staff_profile_id", profileId);
        if (error) throw error;
      }

      // Keep teacher history intact where possible by releasing the user link first.
      if (targetUserId) {
        const { error: teacherLinkError } = await admin
          .from("teachers")
          .update({ user_id: null })
          .eq("user_id", targetUserId)
          .eq("school_id", schoolId);
        if (teacherLinkError && teacherLinkError.code !== "PGRST116") {
          throw teacherLinkError;
        }
      }

      // Delete the staff profile. Attendance is already removed above.
      const { error: profileDeleteError } = await admin
        .from("staff_profiles")
        .delete()
        .eq("id", profileId)
        .eq("school_id", schoolId);
      if (profileDeleteError) throw profileDeleteError;

      // Remove public user and then Auth user when the archived staff had a login.
      if (targetUserId) {
        const { error: publicUserError } = await admin
          .from("users")
          .delete()
          .eq("id", targetUserId)
          .eq("school_id", schoolId);
        if (publicUserError) throw publicUserError;

        const { error: authDeleteError } = await admin.auth.admin.deleteUser(targetUserId);
        if (authDeleteError && !/not found|user not found/i.test(authDeleteError.message || "")) {
          throw authDeleteError;
        }
      }

      await admin.from("audit_logs").insert({
        user_id: authCaller.id,
        action: "staff_permanently_deleted",
        table_name: "staff_profiles",
        record_id: profileId,
        business_id: school.business_id ?? null,
        school_id: schoolId,
        school_branch_id: target.school_branch_id ?? null,
        old_data: {
          employee_number: employeeNumber,
          user_id: targetUserId,
          staff_role: target.staff_role,
          is_archived: true,
        },
        new_data: null,
      });

      return json({
        success: true,
        deleted: true,
        employee_number: employeeNumber,
        message: employeeNumber
          ? `Staff deleted successfully. Employee No ${employeeNumber} is available for reuse.`
          : "Staff deleted successfully.",
      });
    }

    /* ========================================================
       SAVE STAFF ATTENDANCE

       Supports both login-enabled staff (user_id) and
       Other Staff (staff_profile_id). Batch saves are handled
       server-side so one Save button remains secure and atomic
       per attendance record.
    ======================================================== */

    const saveAttendanceRecord = async (record: {
      user_id?: string | null;
      staff_profile_id?: string | null;
      school_branch_id?: string | null;
      attendance_date?: string | null;
      attendance_status?: "Present" | "Absent" | "Late" | "Excused";
      remarks?: string | null;
    }) => {
      const targetUserId = String(record.user_id ?? "").trim() || null;
      const profileId = String(record.staff_profile_id ?? "").trim() || null;
      const attendanceStatus = record.attendance_status;
      const attendanceDate = String(record.attendance_date ?? "").trim();

      if ((!targetUserId && !profileId) || !attendanceStatus || !attendanceDate) {
        throw new Error("A staff member, attendance date and attendance status are required.");
      }
      // Login-enabled staff may arrive with both identifiers from the Staffs UI.
      // Prefer staff_profile_id because it is the canonical staff identity.
      if (!["Present", "Absent", "Late", "Excused"].includes(attendanceStatus)) {
        throw new Error("Invalid attendance status.");
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(attendanceDate)) {
        throw new Error("Invalid attendance date.");
      }

      let profileQuery = admin
        .from("staff_profiles")
        .select("id,user_id,school_id,school_branch_id,staff_role,is_archived,status")
        .eq("school_id", schoolId);

      profileQuery = targetUserId
        ? profileQuery.eq("user_id", targetUserId)
        : profileQuery.eq("id", profileId!);

      const { data: target, error: targetError } = await profileQuery.maybeSingle();
      if (targetError) throw targetError;
      if (!target) throw new Error("Staff profile was not found.");
      if (target.is_archived) throw new Error("Archived staff cannot receive attendance.");
      if (managerBranchId && target.school_branch_id !== managerBranchId) {
        throw new Error("You can only manage attendance in your assigned branch.");
      }

      const targetBranchId = target.school_branch_id ?? record.school_branch_id ?? null;

      let existingQuery = admin
        .from("school_staff_attendance")
        .select("*")
        .eq("school_id", schoolId)
        .eq("attendance_date", attendanceDate);

      // Always resolve attendance through the canonical profile when available.
      // This also prevents duplicate rows when both user_id and staff_profile_id are sent.
      existingQuery = existingQuery.eq("staff_profile_id", target.id);

      const { data: existing, error: existingError } = await existingQuery.maybeSingle();
      if (existingError) throw existingError;

      let saved: any;
      const payload = {
        user_id: target.user_id ?? null,
        staff_profile_id: target.id,
        school_id: schoolId,
        school_branch_id: targetBranchId,
        attendance_date: attendanceDate,
        status: attendanceStatus,
        remarks: record.remarks ?? null,
        updated_at: new Date().toISOString(),
      };

      if (existing) {
        const { data, error } = await admin
          .from("school_staff_attendance")
          .update(payload)
          .eq("id", existing.id)
          .eq("school_id", schoolId)
          .select("*")
          .single();
        if (error) throw error;
        saved = data;
      } else {
        const { data, error } = await admin
          .from("school_staff_attendance")
          .insert(payload)
          .select("*")
          .single();
        if (error) throw error;
        saved = data;
      }

      const auditAction = existing
        ? "staff_attendance_updated"
        : "staff_attendance_created";

      const auditResult = await admin.from("audit_logs").insert({
        // The authenticated caller is the person who performed the action.
        user_id: authCaller.id,
        action: auditAction,
        table_name: "school_staff_attendance",
        record_id: saved.id,
        business_id: school.business_id ?? null,
        school_id: schoolId,
        school_branch_id: saved.school_branch_id ?? null,
        old_data: existing
          ? {
              status: existing.status ?? null,
              remarks: existing.remarks ?? null,
              attendance_date: existing.attendance_date ?? attendanceDate,
              user_id: existing.user_id ?? null,
              staff_profile_id: existing.staff_profile_id ?? target.id,
            }
          : null,
        new_data: {
          status: saved.status ?? attendanceStatus,
          remarks: saved.remarks ?? record.remarks ?? null,
          attendance_date: saved.attendance_date ?? attendanceDate,
          user_id: saved.user_id ?? null,
          staff_profile_id: saved.staff_profile_id ?? target.id,
        },
        metadata: {
          source: "create-school-staff",
          operation: existing ? "update" : "create",
          performed_by: authCaller.id,
        },
      });

      if (auditResult.error) {
        // Audit failure should not make an otherwise successful attendance save fail.
        console.error("Staff attendance audit log warning:", auditResult.error);
      }

      return saved;
    };

    if (action === "save_attendance" || action === "save_attendance_batch") {
      const records = action === "save_attendance_batch"
        ? (Array.isArray(body.attendance_records) ? body.attendance_records : [])
        : [{
            user_id: body.user_id,
            staff_profile_id: body.staff_profile_id,
            school_branch_id: body.school_branch_id,
            attendance_date: body.attendance_date,
            attendance_status: body.attendance_status,
            remarks: body.remarks,
          }];

      if (!records.length) {
        return json({ success: false, message: "attendance_records is required." }, 400);
      }
      if (records.length > 500) {
        return json({ success: false, message: "Too many attendance records in one request." }, 400);
      }

      const savedRecords: any[] = [];
      const failures: Array<{ index: number; message: string }> = [];

      for (let index = 0; index < records.length; index++) {
        try {
          savedRecords.push(await saveAttendanceRecord(records[index]));
        } catch (error) {
          const message = error instanceof Error ? error.message : "Unable to save attendance.";
          if (action === "save_attendance") {
            return json({ success: false, message }, 400);
          }
          failures.push({ index, message });
        }
      }

      return json({
        success: failures.length === 0,
        saved_count: savedRecords.length,
        failed_count: failures.length,
        attendance: savedRecords,
        failures,
        message: failures.length
          ? `${savedRecords.length} attendance record(s) saved; ${failures.length} failed.`
          : `${savedRecords.length} attendance record(s) saved successfully.`,
      }, failures.length && savedRecords.length === 0 ? 400 : 200);
    }

    /* ========================================================
       UPDATE LOGIN PASSWORD
    ======================================================== */

    if (action === "update_login_password") {
      const targetUserId = String(body.user_id ?? "").trim();
      const password = String(body.password ?? "").trim();

      if (!targetUserId) {
        return json({ success: false, message: "user_id is required." }, 400);
      }

      if (!validatePassword(password)) {
        return json({ success: false, message: "Password must be at least 8 characters." }, 400);
      }

      const { data: target, error: targetError } = await admin
        .from("staff_profiles")
        .select("id,user_id,school_id,school_branch_id,staff_role,is_archived,status")
        .eq("user_id", targetUserId)
        .eq("school_id", schoolId)
        .maybeSingle();

      if (targetError) throw targetError;
      if (!target) return json({ success: false, message: "Staff profile was not found." }, 404);
      if (target.is_archived) return json({ success: false, message: "Archived staff cannot have their login password changed." }, 400);

      if (managerBranchId && target.school_branch_id !== managerBranchId) {
        return json({ success: false, message: "You can only manage login accounts in your assigned branch." }, 403);
      }

      const targetRole = normalizeRole(target.staff_role) as StaffRole;
      if (targetRole === "manager" && !isOwner && !isSuperAdmin) {
        return json({ success: false, message: "Only the School Owner can change a Manager password." }, 403);
      }

      const { data: authUserData, error: authLookupError } = await admin.auth.admin.getUserById(targetUserId);
      if (authLookupError) throw authLookupError;
      if (!authUserData.user) {
        return json({ success: false, message: "Authentication account was not found." }, 404);
      }

      const { error: authUpdateError } = await admin.auth.admin.updateUserById(
        targetUserId,
        {
          password,
          user_metadata: {
            ...(authUserData.user.user_metadata ?? {}),
            school_id: schoolId,
            school_branch_id: target.school_branch_id,
            role: targetRole,
            must_change_password: true,
          },
        },
      );

      if (authUpdateError) throw authUpdateError;

      const { error: publicUserError } = await admin
        .from("users")
        .update({
          must_change_password: true,
          email: authUserData.user.email ?? null,
        })
        .eq("id", targetUserId)
        .eq("school_id", schoolId);

      if (publicUserError) throw publicUserError;

      await admin.from("audit_logs").insert({
        user_id: authCaller.id,
        action: "staff_login_password_updated",
        table_name: "users",
        record_id: targetUserId,
        business_id: school.business_id ?? null,
        school_id: schoolId,
        school_branch_id: target.school_branch_id ?? null,
        new_data: { must_change_password: true },
      });

      return json({ success: true, must_change_password: true });
    }

    /* ========================================================
       CREATE LOGIN FOR EXISTING ORPHAN STAFF
    ======================================================== */

    if (action === "create_login_account") {
      const targetUserId =
        String(body.user_id ?? "").trim() ||
        null;

      const staffProfileId =
        String(
          body.staff_profile_id ?? "",
        ).trim() || null;

      const requestedEmail =
        normalizeEmail(body.email);

      if (
        !requestedEmail ||
        !isValidEmail(requestedEmail)
      ) {
        return json(
          {
            success: false,
            message:
              "A valid email address is required.",
          },
          400,
        );
      }

      if (
        !targetUserId &&
        !staffProfileId
      ) {
        return json(
          {
            success: false,
            message:
              "user_id or staff_profile_id is required.",
          },
          400,
        );
      }

      /* ------------------------------------------------------
         Find target profile
      ------------------------------------------------------ */

      let targetProfile: any = null;

      if (staffProfileId) {
        const { data, error } =
          await admin
            .from("staff_profiles")
            .select("*")
            .eq("id", staffProfileId)
            .eq("school_id", schoolId)
            .maybeSingle();

        if (error) throw error;
        targetProfile = data;
      } else if (targetUserId) {
        const { data, error } =
          await admin
            .from("staff_profiles")
            .select("*")
            .eq("user_id", targetUserId)
            .eq("school_id", schoolId)
            .maybeSingle();

        if (error) throw error;
        targetProfile = data;
      }

      if (!targetProfile) {
        return json(
          {
            success: false,
            message:
              "Staff profile was not found.",
          },
          404,
        );
      }

      const targetRole =
        normalizeRole(
          targetProfile.staff_role,
        ) as StaffRole;

      if (!isLoginRole(targetRole)) {
        return json(
          {
            success: false,
            message:
              "Other Staff does not have a login account.",
          },
          400,
        );
      }

      if (
        targetRole === "manager" &&
        !isOwner &&
        !isSuperAdmin
      ) {
        return json(
          {
            success: false,
            message:
              "Only the School Owner can manage a Manager login.",
          },
          403,
        );
      }

      const existingProfileUserId =
        targetProfile.user_id ?? null;

      /* ------------------------------------------------------
         If public user already exists, update password.
      ------------------------------------------------------ */

      let authUserId =
        existingProfileUserId;

      let temporaryPassword:
        | string
        | null = null;

      let authUserCreated = false;

      const existingAuthByEmail =
        await findAuthUserByEmail(
          admin,
          requestedEmail,
        );

      if (
        existingAuthByEmail &&
        existingProfileUserId &&
        existingAuthByEmail.id !==
          existingProfileUserId
      ) {
        return json(
          {
            success: false,
            message:
              "This email is already used by another login account.",
          },
          409,
        );
      }

      if (
        existingAuthByEmail &&
        !existingProfileUserId
      ) {
        /*
         * Never attach an arbitrary existing Auth account
         * to a staff profile.
         */
        return json(
          {
            success: false,
            message:
              "This email already belongs to an existing login account. Use a different email.",
          },
          409,
        );
      }

      if (existingProfileUserId) {
        authUserId =
          existingProfileUserId;

        const password =
          body.password?.trim() ||
          generateTemporaryPassword(
            targetRole,
            targetProfile.employee_number,
          );

        if (!validatePassword(password)) {
          return json(
            {
              success: false,
              message:
                "Password must be at least 8 characters.",
            },
            400,
          );
        }

        temporaryPassword = password;

        const {
          error: authUpdateError,
        } =
          await admin.auth.admin.updateUserById(
            authUserId,
            {
              email: requestedEmail,
              password,
              user_metadata: {
                name: [
                  targetProfile.first_name,
                  targetProfile.second_name,
                  targetProfile.last_name,
                ]
                  .filter(Boolean)
                  .join(" "),
                school_id: schoolId,
                school_branch_id:
                  targetProfile.school_branch_id,
                role: targetRole,
                must_change_password: true,
              },
            },
          );

        if (authUpdateError) {
          throw authUpdateError;
        }
      } else {
        const password =
          body.password?.trim() ||
          generateTemporaryPassword(
            targetRole,
            targetProfile.employee_number,
          );

        if (!validatePassword(password)) {
          return json(
            {
              success: false,
              message:
                "Password must be at least 8 characters.",
            },
            400,
          );
        }

        temporaryPassword = password;

        const { data, error } =
          await admin.auth.admin.createUser({
            email: requestedEmail,
            password,
            email_confirm: true,
            user_metadata: {
              name: [
                targetProfile.first_name,
                targetProfile.second_name,
                targetProfile.last_name,
              ]
                .filter(Boolean)
                .join(" "),
              school_id: schoolId,
              school_branch_id:
                targetProfile.school_branch_id,
              role: targetRole,
              must_change_password: true,
            },
          });

        if (error) throw error;

        if (!data.user) {
          throw new Error(
            "Authentication account was not created.",
          );
        }

        authUserId = data.user.id;
        authUserCreated = true;
        createdAuthUserId = data.user.id;
        createdNewAuthUser = true;
      }

      if (!authUserId) {
        throw new Error(
          "Unable to resolve authentication user.",
        );
      }

      /* ------------------------------------------------------
         Role
      ------------------------------------------------------ */

      const { data: roleRecord, error: roleError } =
        await admin
          .from("roles")
          .select("id,name,role,permissions")
          .or(
            `name.ilike.${targetRole.replaceAll("_", " ")},role.ilike.${targetRole}`,
          )
          .limit(1)
          .maybeSingle();

      if (roleError) throw roleError;

      if (!roleRecord) {
        throw new Error(
          `Role "${targetRole}" was not found in the roles table.`,
        );
      }

      /* ------------------------------------------------------
         Upsert public.users
      ------------------------------------------------------ */

      const { data: existingPublicUser, error: existingPublicUserError } =
        await admin
          .from("users")
          .select("id,school_id")
          .eq("id", authUserId)
          .maybeSingle();

      if (existingPublicUserError) {
        throw existingPublicUserError;
      }

      if (
        existingPublicUser &&
        existingPublicUser.school_id &&
        existingPublicUser.school_id !== schoolId
      ) {
        if (authUserCreated) {
          await cleanupAuthUser(
            admin,
            authUserId,
          );
          createdAuthUserId = null;
        }

        return json(
          {
            success: false,
            message:
              "This authentication account belongs to another school.",
          },
          409,
        );
      }

      const { error: publicUserError } =
        await admin
          .from("users")
          .upsert(
            {
              id: authUserId,
              business_id:
                school.business_id ?? null,
              branch_id: null,
              role_id: roleRecord.id,
              name:
                [
                  targetProfile.first_name,
                  targetProfile.second_name,
                  targetProfile.last_name,
                ]
                  .filter(Boolean)
                  .join(" ")
                  .trim() || "Staff",
              phone:
                targetProfile.phone ?? null,
              email: requestedEmail,
              status: "active",
              school_id: schoolId,
              school_branch_id:
                targetProfile.school_branch_id,
              must_change_password: true,
            },
            {
              onConflict: "id",
            },
          );

      if (publicUserError) {
        if (authUserCreated) {
          await cleanupAuthUser(
            admin,
            authUserId,
          );
          createdAuthUserId = null;
        }
        throw publicUserError;
      }

      /* ------------------------------------------------------
         Link staff profile
      ------------------------------------------------------ */

      const { data: updatedProfile, error: profileError } =
        await admin
          .from("staff_profiles")
          .update({
            user_id: authUserId,
            email: requestedEmail,
            updated_at:
              new Date().toISOString(),
          })
          .eq("id", targetProfile.id)
          .eq("school_id", schoolId)
          .select()
          .single();

      if (profileError) {
        if (authUserCreated) {
          await cleanupAuthUser(
            admin,
            authUserId,
          );
          createdAuthUserId = null;
        }
        throw profileError;
      }

      /* ------------------------------------------------------
         Audit
      ------------------------------------------------------ */

      const auditResult = await admin
        .from("audit_logs")
        .insert({
          user_id: authCaller.id,
          action:
            "staff_login_account_created",
          table_name: "staff_profiles",
          record_id: targetProfile.id,
          business_id:
            school.business_id ?? null,
          school_id: schoolId,
          school_branch_id:
            targetProfile.school_branch_id ??
            null,
          new_data: {
            user_id: authUserId,
            email: requestedEmail,
            employee_number:
              targetProfile.employee_number,
            role: targetRole,
          },
          metadata: {
            source:
              "create-school-staff",
            auth_user_created:
              authUserCreated,
          },
        });

      if (auditResult.error) {
        console.error(
          "Audit log warning:",
          auditResult.error,
        );
      }

      createdAuthUserId = null;

      return json({
        success: true,
        message:
          "Login account created successfully.",
        user_id: authUserId,
        staff_profile_id:
          updatedProfile.id,
        auth_user_created:
          authUserCreated,
        temporary_password:
          temporaryPassword,
        email_sent: false,
        must_change_password: true,
      });
    }

    /* ========================================================
       CREATE / UPDATE STAFF
    ======================================================== */

    const name = String(
      body.name ?? "",
    ).trim();

    const email =
      normalizeEmail(body.email);

    const phone =
      String(body.phone ?? "").trim() ||
      null;

    const roleName =
      normalizeRole(body.role) as StaffRole;

    const branchId =
      String(
        body.school_branch_id ?? "",
      ).trim() || null;

    const requestedRoleId =
      String(
        body.role_id ?? "",
      ).trim() || null;

    const staffProfileId =
      String(
        body.staff_profile_id ?? "",
      ).trim() || null;

    const existingUserId =
      String(
        body.user_id ?? "",
      ).trim() || null;

    if (!name) {
      return json(
        {
          success: false,
          message:
            "Staff name is required.",
        },
        400,
      );
    }

    if (!branchId) {
      return json(
        {
          success: false,
          message:
            "School branch is required.",
        },
        400,
      );
    }

    const allowedRoles: StaffRole[] = [
      "manager",
      "cashier",
      "registrar",
      "teacher",
      "other_staff",
    ];

    if (!allowedRoles.includes(roleName)) {
      return json(
        {
          success: false,
          message:
            `Role "${roleName}" is not allowed for school staff.`,
        },
        400,
      );
    }

    if (isLoginRole(roleName)) {
      if (!email) {
        return json(
          {
            success: false,
            message:
              "Email is required for Manager, Cashier, Registrar and Teacher.",
          },
          400,
        );
      }

      if (!isValidEmail(email)) {
        return json(
          {
            success: false,
            message:
              "Invalid email address.",
          },
          400,
        );
      }
    }

    if (
      roleName === "manager" &&
      !isOwner &&
      !isSuperAdmin
    ) {
      return json(
        {
          success: false,
          message:
            "Only the School Owner can create or manage a Manager.",
        },
        403,
      );
    }

    /* ========================================================
       VERIFY BRANCH
    ======================================================== */

    const {
      data: branch,
      error: branchError,
    } = await admin
      .from("school_branches")
      .select(`
        id,
        school_id,
        branch_name,
        branch_code,
        status
      `)
      .eq("id", branchId)
      .eq("school_id", schoolId)
      .maybeSingle();

    if (branchError) throw branchError;

    if (!branch) {
      return json(
        {
          success: false,
          message:
            "Selected school branch does not belong to this school.",
        },
        400,
      );
    }

    if (
      normalize(branch.status) !==
      "active"
    ) {
      return json(
        {
          success: false,
          message:
            "Selected school branch is inactive.",
        },
        400,
      );
    }

    /* ========================================================
       RESOLVE ROLE
    ======================================================== */

    let roleRecord: any = null;

    if (requestedRoleId) {
      const { data, error } =
        await admin
          .from("roles")
          .select(
            "id,name,role,permissions",
          )
          .eq("id", requestedRoleId)
          .maybeSingle();

      if (error) throw error;

      roleRecord = data;
    } else {
      const roleDisplay =
        roleName.replaceAll(
          "_",
          " ",
        );

      const { data, error } =
        await admin
          .from("roles")
          .select(
            "id,name,role,permissions",
          )
          .or(
            `name.ilike.${roleDisplay},role.ilike.${roleName}`,
          )
          .limit(1)
          .maybeSingle();

      if (error) throw error;

      roleRecord = data;
    }

    if (!roleRecord) {
      return json(
        {
          success: false,
          message:
            `Role "${roleName}" was not found in the roles table.`,
        },
        400,
      );
    }

    const databaseRole =
      normalizeRole(
        roleRecord.name ??
          roleRecord.role,
      );

    if (databaseRole !== roleName) {
      return json(
        {
          success: false,
          message:
            "Selected role does not match the role stored in the database.",
        },
        400,
      );
    }

    const roleId =
      roleRecord.id;

    /* ========================================================
       EXISTING STAFF PROFILE
    ======================================================== */

    let existingProfile: any = null;

    if (staffProfileId) {
      const { data, error } =
        await admin
          .from("staff_profiles")
          .select("*")
          .eq("id", staffProfileId)
          .eq("school_id", schoolId)
          .maybeSingle();

      if (error) throw error;

      existingProfile = data;
    } else if (existingUserId) {
      const { data, error } =
        await admin
          .from("staff_profiles")
          .select("*")
          .eq("user_id", existingUserId)
          .eq("school_id", schoolId)
          .maybeSingle();

      if (error) throw error;

      existingProfile = data;
    }

    /* ========================================================
       EMPLOYEE NUMBER
    ======================================================== */

    let employeeNumber: string;

    if (
      existingProfile &&
      existingProfile.employee_number &&
      existingProfile.school_branch_id ===
        branchId &&
      normalizeRole(
        existingProfile.staff_role,
      ) === roleName
    ) {
      employeeNumber =
        existingProfile.employee_number;
    } else {
      employeeNumber =
        await generateUniqueEmployeeNumber(
          admin,
          branchId,
          roleName,
        );
    }

    /* ========================================================
       AUTH USER

       NEW production behavior:
       Manager/Cashier/Registrar/Teacher:
         1. Create Auth user
         2. Create public.users
         3. Link staff_profiles.user_id
         4. must_change_password = true

       Other Staff:
         user_id = NULL
============================================================ */

    const names = splitName(name);

    const staffStatus =
      body.status === "inactive" ||
      body.status === "suspended"
        ? body.status
        : "active";

    let userId: string | null =
      existingProfile?.user_id ??
      existingUserId ??
      null;

    let temporaryPassword:
      | string
      | null = null;

    let authUserCreated = false;

    /*
     * Other Staff intentionally has no Auth account.
     */
    if (roleName === "other_staff") {
      userId = null;
    } else {
      /*
       * If this profile already has a user, update it.
       * If it does not, create a new Auth account.
       */
      if (!userId) {
        const existingAuthByEmail =
          await findAuthUserByEmail(
            admin,
            email!,
          );

        if (existingAuthByEmail) {
          return json(
            {
              success: false,
              message:
                "This email is already used by another login account.",
            },
            409,
          );
        }

        temporaryPassword =
          body.password?.trim() ||
          generateTemporaryPassword(
            roleName,
            employeeNumber,
          );

        if (
          !validatePassword(
            temporaryPassword,
          )
        ) {
          return json(
            {
              success: false,
              message:
                "Password must be at least 8 characters.",
            },
            400,
          );
        }

        const { data, error } =
          await admin.auth.admin.createUser({
            email: email!,
            password:
              temporaryPassword,
            email_confirm: true,
            user_metadata: {
              name,
              school_id: schoolId,
              school_branch_id:
                branchId,
              role: roleName,
              employee_number:
                employeeNumber,
              must_change_password:
                true,
            },
          });

        if (error) throw error;

        if (!data.user) {
          throw new Error(
            "Authentication account was not created.",
          );
        }

        userId = data.user.id;
        authUserCreated = true;
        createdAuthUserId =
          data.user.id;
        createdNewAuthUser = true;
      } else {
        /*
         * Existing Auth user: do not reset the password.
         * Keep must_change_password as-is.
         */
        const {
          data: existingAuthUser,
          error: existingAuthError,
        } = await admin.auth.admin.getUserById(
          userId,
        );

        if (existingAuthError) {
          throw existingAuthError;
        }

        if (!existingAuthUser.user) {
          throw new Error(
            "The linked authentication account was not found.",
          );
        }

        const existingEmail =
          normalizeEmail(
            existingAuthUser.user.email,
          );

        if (
          existingEmail !== email
        ) {
          const emailOwner =
            await findAuthUserByEmail(
              admin,
              email!,
            );

          if (
            emailOwner &&
            emailOwner.id !== userId
          ) {
            return json(
              {
                success: false,
                message:
                  "This email is already used by another login account.",
              },
              409,
            );
          }

          const { error } =
            await admin.auth.admin.updateUserById(
              userId,
              {
                email: email!,
              },
            );

          if (error) throw error;
        }

        const { error: metadataError } =
          await admin.auth.admin.updateUserById(
            userId,
            {
              user_metadata: {
                ...(existingAuthUser.user
                  .user_metadata ?? {}),
                name,
                school_id: schoolId,
                school_branch_id:
                  branchId,
                role: roleName,
                employee_number:
                  employeeNumber,
              },
            },
          );

        if (metadataError) {
          throw metadataError;
        }
      }
    }

    /* ========================================================
       PUBLIC USERS
    ======================================================== */

    if (userId) {
      const { data: existingPublicUser, error } =
        await admin
          .from("users")
          .select(
            "id,school_id,role_id",
          )
          .eq("id", userId)
          .maybeSingle();

      if (error) throw error;

      if (
        existingPublicUser?.school_id &&
        existingPublicUser.school_id !==
          schoolId
      ) {
        if (authUserCreated) {
          await cleanupAuthUser(
            admin,
            userId,
          );
          createdAuthUserId = null;
        }

        return json(
          {
            success: false,
            message:
              "This authentication account belongs to another school.",
          },
          409,
        );
      }

      const { error: userUpsertError } =
        await admin
          .from("users")
          .upsert(
            {
              id: userId,
              business_id:
                school.business_id ??
                null,
              branch_id: null,
              role_id: roleId,
              name,
              phone,
              email,
              status: staffStatus,
              school_id: schoolId,
              school_branch_id:
                branchId,
              must_change_password:
                authUserCreated
                  ? true
                  : undefined,
            },
            {
              onConflict: "id",
            },
          );

      if (userUpsertError) {
        if (authUserCreated) {
          await cleanupAuthUser(
            admin,
            userId,
          );
          createdAuthUserId = null;
        }

        throw userUpsertError;
      }
    }

    /* ========================================================
       STAFF PROFILE PAYLOAD
    ======================================================== */

    const profilePayload: Record<
      string,
      unknown
    > = {
      user_id: userId,
      school_id: schoolId,
      school_branch_id: branchId,
      employee_number:
        employeeNumber,
      staff_role:
        roleName === "other_staff"
          ? "Other Staff"
          : roleRecord.name,
      salary: Number(
        body.salary ?? 0,
      ),
      salary_currency:
        String(
          body.salary_currency ??
            school.currency ??
            "ETB",
        ).trim() || "ETB",
      salary_frequency:
        body.salary_frequency ??
        "monthly",
      hire_date:
        body.hire_date || null,
      job_title:
        String(
          body.job_title ?? "",
        ).trim() ||
        roleRecord.name,
      notes:
        String(
          body.notes ?? "",
        ).trim() || null,
      first_name:
        names.first_name,
      second_name:
        names.second_name,
      last_name:
        names.last_name,
      phone,
      email:
        roleName === "other_staff"
          ? null
          : email,
      gender:
        String(
          body.gender ?? "",
        ).trim() || null,
      photo_url:
        String(
          body.photo_url ?? "",
        ).trim() || null,
      status: staffStatus,
      updated_at:
        new Date().toISOString(),
    };

    /* ========================================================
       UPSERT STAFF PROFILE
    ======================================================== */

    let staffProfile: any = null;

    if (existingProfile) {
      const { data, error } =
        await admin
          .from("staff_profiles")
          .update(profilePayload)
          .eq("id", existingProfile.id)
          .eq("school_id", schoolId)
          .select()
          .single();

      if (error) {
        if (authUserCreated) {
          await cleanupAuthUser(
            admin,
            userId,
          );
          createdAuthUserId = null;
        }

        throw error;
      }

      staffProfile = data;
    } else {
      const { data, error } =
        await admin
          .from("staff_profiles")
          .insert(profilePayload)
          .select()
          .single();

      if (error) {
        /*
         * Concurrent employee-number collision:
         * retry with a new number BEFORE deleting the newly
         * created Auth user. The Auth id is part of the profile
         * foreign key, so deleting it before the retry would make
         * the retry invalid.
         */
        if (
          error.code === "23505"
        ) {
          employeeNumber =
            await generateUniqueEmployeeNumber(
              admin,
              branchId,
              roleName,
            );

          if (userId) {
            /*
             * Keep Auth metadata aligned with the
             * retried employee number.
             */
            await admin.auth.admin.updateUserById(
              userId,
              {
                user_metadata: {
                  name,
                  school_id: schoolId,
                  school_branch_id:
                    branchId,
                  role: roleName,
                  employee_number:
                    employeeNumber,
                  must_change_password:
                    authUserCreated
                      ? true
                      : undefined,
                },
              },
            );
          }

          const retryPayload = {
            ...profilePayload,
            employee_number:
              employeeNumber,
          };

          const retry =
            await admin
              .from("staff_profiles")
              .insert(
                retryPayload,
              )
              .select()
              .single();

          if (retry.error) {
            if (authUserCreated) {
              await cleanupAuthUser(
                admin,
                userId,
              );
              createdAuthUserId = null;
            }

            throw retry.error;
          }

          staffProfile =
            retry.data;
        } else {
          if (authUserCreated) {
            await cleanupAuthUser(
              admin,
              userId,
            );
            createdAuthUserId = null;
          }
          throw error;
        }
      } else {
        staffProfile = data;
      }
    }

    /* ========================================================
       TEACHER SYNC
    ======================================================== */

    let teacherId:
      | string
      | null = null;

    if (roleName === "teacher") {
      const teacherPayload = {
        school_id: schoolId,
        user_id: userId,
        school_branch_id:
          branchId,
        employee_number:
          employeeNumber,
        first_name:
          names.first_name,
        second_name:
          names.second_name,
        last_name:
          names.last_name,
        gender:
          String(
            body.gender ?? "",
          ).trim() || null,
        email,
        phone,
        hire_date:
          body.hire_date || null,
        salary: Number(
          body.salary ?? 0,
        ),
        photo_url:
          String(
            body.photo_url ?? "",
          ).trim() || null,
        status: staffStatus,
      };

      let existingTeacher:
        | any
        | null = null;

      if (userId) {
        const { data, error } =
          await admin
            .from("teachers")
            .select("id")
            .eq("user_id", userId)
            .eq("school_id", schoolId)
            .maybeSingle();

        if (error) throw error;
        existingTeacher = data;
      }

      if (!existingTeacher) {
        const { data, error } =
          await admin
            .from("teachers")
            .select("id")
            .eq("school_id", schoolId)
            .eq(
              "school_branch_id",
              branchId,
            )
            .eq(
              "employee_number",
              employeeNumber,
            )
            .maybeSingle();

        if (error) throw error;
        existingTeacher = data;
      }

      if (existingTeacher) {
        const {
          data,
          error,
        } = await admin
          .from("teachers")
          .update(
            teacherPayload,
          )
          .eq(
            "id",
            existingTeacher.id,
          )
          .select("id")
          .single();

        if (error) {
          if (authUserCreated) {
            await cleanupAuthUser(
              admin,
              userId,
            );
          }
          throw error;
        }

        teacherId = data.id;
      } else {
        const {
          data,
          error,
        } = await admin
          .from("teachers")
          .insert(
            teacherPayload,
          )
          .select("id")
          .single();

        if (error) {
          if (authUserCreated) {
            await cleanupAuthUser(
              admin,
              userId,
            );
          }
          throw error;
        }

        teacherId = data.id;
      }
    }

    /* ========================================================
       AUDIT
    ======================================================== */

    const auditResult =
      await admin
        .from("audit_logs")
        .insert({
          user_id:
            authCaller.id,
          action:
            existingProfile
              ? "staff_updated"
              : "staff_created",
          table_name:
            "staff_profiles",
          record_id:
            staffProfile.id,
          business_id:
            school.business_id ??
            null,
          school_id: schoolId,
          school_branch_id:
            branchId,
          new_data: {
            user_id: userId,
            role: roleName,
            employee_number:
              employeeNumber,
            teacher_id:
              teacherId,
            staff_role:
              roleName ===
              "other_staff"
                ? "Other Staff"
                : roleRecord.name,
            auth_user_created:
              authUserCreated,
          },
          metadata: {
            source:
              "create-school-staff",
            auth_user_created:
              authUserCreated,
            employee_number_generated:
              true,
            must_change_password:
              authUserCreated
                ? true
                : false,
          },
        });

    if (auditResult.error) {
      console.error(
        "Audit log warning:",
        auditResult.error,
      );
    }

    createdAuthUserId = null;

    /* ========================================================
       SUCCESS
    ======================================================== */

    return json(
      {
        success: true,
        message:
          existingProfile
            ? "Staff updated successfully."
            : "Staff created successfully.",

        user_id: userId,

        staff_profile_id:
          staffProfile.id,

        teacher_id:
          teacherId,

        auth_user_created:
          authUserCreated,

        auth_required:
          isLoginRole(
            roleName,
          ),

        must_change_password:
          authUserCreated
            ? true
            : false,

        temporary_password:
          temporaryPassword,

        email:
          roleName === "other_staff"
            ? null
            : email,

        employee_number:
          employeeNumber,

        staff: {
          user_id: userId,
          name,
          email:
            roleName === "other_staff"
              ? null
              : email,
          phone,
          role: roleName,
          school_id: schoolId,
          school_branch_id:
            branchId,
          employee_number:
            employeeNumber,
          staff_profile_id:
            staffProfile.id,
        },
      },
      existingProfile ? 200 : 201,
    );
  } catch (error: any) {
    console.error(
      "create-school-staff error:",
      error,
    );

    /*
     * Last-resort cleanup for an Auth user created during
     * this request. Deleting auth.users also removes
     * public.users because users.id references auth.users
     * ON DELETE CASCADE.
     */
    if (
      createdNewAuthUser &&
      createdAuthUserId
    ) {
      await cleanupAuthUser(
        admin,
        createdAuthUserId,
      );
    }

    const message =
      error?.message ||
      "Unexpected error while managing school staff.";

    const code =
      error?.code || null;

    const status =
      code === "23505"
        ? 409
        : 500;

    return json(
      {
        success: false,
        message,
        code,
      },
      status,
    );
  }
});

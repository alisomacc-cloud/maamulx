
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders,
  });

async function sha256(value: string) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value)
  );

  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ valid: false }, 405);
  }

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!url || !serviceKey) {
    console.error("Missing Supabase environment variables");
    return json({ valid: false }, 500);
  }

  const admin = createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  try {
    const body = await req.json();
    const token = String(body?.token ?? "").trim();

    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return json({ valid: false });
    }

    const tokenHash = await sha256(token);

    // 1. Verify token
    const { data: record, error: tokenError } = await admin
      .from("student_verification_tokens")
      .select("student_id, school_id, is_active")
      .eq("token_hash", tokenHash)
      .eq("is_active", true)
      .maybeSingle();

    if (tokenError) {
      console.error("Token lookup failed:", tokenError);
      return json({ valid: false }, 500);
    }

    if (!record) {
      return json({ valid: false });
    }

    // 2. Fetch student
    // FIX: students table has no student_id column.
    const { data: student, error: studentError } = await admin
      .from("students")
      .select(`
        id,
        school_id,
        admission_number,
        first_name,
        second_name,
        last_name,
        photo_url,
        status,
        school_branch_id
      `)
      .eq("id", record.student_id)
      .eq("school_id", record.school_id)
      .maybeSingle();

    if (studentError) {
      console.error("Student lookup failed:", studentError);
      return json({ valid: false }, 500);
    }

    if (!student) {
      return json({ valid: false });
    }

    // 3. Fetch school
    const { data: school, error: schoolError } = await admin
      .from("schools")
      .select("id, school_name, logo_url, city")
      .eq("id", record.school_id)
      .maybeSingle();

    if (schoolError) {
      console.error("School lookup failed:", schoolError);
      return json({ valid: false }, 500);
    }

    if (!school) {
      return json({ valid: false });
    }

    // 4. Fetch branch
    let branchName: string | null = null;

    if (student.school_branch_id) {
      const { data: branch, error: branchError } = await admin
        .from("school_branches")
        .select("branch_name")
        .eq("id", student.school_branch_id)
        .maybeSingle();

      if (branchError) {
        console.error("Branch lookup failed:", branchError);
      }

      branchName = branch?.branch_name ?? null;
    }

    // 5. Fetch current class
    let className: string | null = null;
    let section: string | null = null;

    const { data: studentClass, error: classAssignmentError } =
      await admin
        .from("student_classes")
        .select("class_id, academic_year, assigned_at")
        .eq("student_id", student.id)
        .order("assigned_at", { ascending: false })
        .limit(1)
        .maybeSingle();

    if (classAssignmentError) {
      console.error(
        "Student class lookup failed:",
        classAssignmentError
      );
    }

    if (studentClass?.class_id) {
      const { data: klass, error: klassError } = await admin
        .from("classes")
        .select("class_name, section")
        .eq("id", studentClass.class_id)
        .maybeSingle();

      if (klassError) {
        console.error("Class lookup failed:", klassError);
      }

      className = klass?.class_name ?? null;
      section = klass?.section ?? null;
    }

    // 6. Prepare public verification result
    const fullName = [
      student.first_name,
      student.second_name,
      student.last_name,
    ]
      .filter(Boolean)
      .join(" ")
      .trim();

    return json({
      valid: true,
      student: {
        full_name: fullName,
        student_id: student.admission_number || null,
        photo_url: student.photo_url || null,
        class_name: className,
        section,
        school_name: school.school_name,
        school_logo_url: school.logo_url || null,
        branch_name: branchName,
        school_city: school.city || null,
        status: student.status || "active",
      },
    });
  } catch (error) {
    console.error("verify-student unexpected error:", error);

    return json({
      valid: false,
      message: "Verification unavailable",
    }, 500);
  }
});

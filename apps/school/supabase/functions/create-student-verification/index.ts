import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders });

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json({ error: "Server configuration error" }, 500);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const bearer = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!bearer) return json({ error: "Authentication required" }, 401);

  const { data: authData, error: authError } = await admin.auth.getUser(bearer);
  if (authError || !authData.user) return json({ error: "Invalid session" }, 401);

  try {
    const body = await req.json();
    const studentId = String(body?.student_id ?? "").trim();
    const schoolId = String(body?.school_id ?? "").trim();
    if (!studentId || !schoolId) return json({ error: "student_id and school_id are required" }, 400);

    const { data: profile, error: profileError } = await admin
      .from("users").select("id, school_id")
      .eq("id", authData.user.id).maybeSingle();
    if (profileError || !profile || profile.school_id !== schoolId) {
      return json({ error: "You are not authorized to issue this student verification" }, 403);
    }

    const { data: student, error: studentError } = await admin
      .from("students").select("id, school_id").eq("id", studentId).eq("school_id", schoolId).maybeSingle();
    if (studentError || !student) return json({ error: "Student not found" }, 404);

    const token = randomToken();
    const tokenHash = await sha256(token);
    // Keep each issued card token valid. Preview and print can mount separate
    // card components at the same time, so rotating one token would invalidate
    // the other QR code.
    const { error: saveError } = await admin.from("student_verification_tokens").insert({
      student_id: studentId,
      school_id: schoolId,
      token_hash: tokenHash,
      is_active: true,
      updated_at: new Date().toISOString(),
    });
    if (saveError) throw saveError;

    return json({ token });
  } catch (error) {
    console.error("create-student-verification:", error);
    return json({ error: "Could not create student verification token" }, 500);
  }
});

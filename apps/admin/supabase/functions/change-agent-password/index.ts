
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const json = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
      },
    });

  try {
    const authHeader = req.headers.get("Authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return json({ success: false, message: "Unauthorized." }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const token = authHeader.replace("Bearer ", "");

    // Verify logged-in user
    const authClient = createClient(supabaseUrl, anonKey, {
      global: {
        headers: { Authorization: `Bearer ${token}` },
      },
    });

    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser();

    if (authError || !user) {
      return json({ success: false, message: "Session is invalid." }, 401);
    }

    const { new_password } = await req.json();

    if (
      typeof new_password !== "string" ||
      new_password.length < 8
    ) {
      return json({
        success: false,
        message: "Password-ku waa inuu ugu yaraan 8 xaraf ahaadaa.",
      }, 400);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey);

    // Find the agent belonging to this authenticated user
    const { data: agent, error: agentError } = await admin
      .from("platform_agents")
      .select("id, user_id, is_active, must_change_password")
      .eq("user_id", user.id)
      .maybeSingle();

    if (agentError || !agent) {
      return json({
        success: false,
        message: "Agent account lama helin.",
      }, 404);
    }

    if (!agent.is_active) {
      return json({
        success: false,
        message: "Agent account-kan waa la deactivate gareeyay.",
      }, 403);
    }

    // Update Supabase Auth password
    const { error: passwordError } =
      await admin.auth.admin.updateUserById(user.id, {
        password: new_password,
      });

    if (passwordError) {
      return json({
        success: false,
        message: passwordError.message,
      }, 400);
    }

    // Mark password change as completed
    const { error: updateError } = await admin
      .from("platform_agents")
      .update({ must_change_password: false })
      .eq("id", agent.id)
      .eq("user_id", user.id);

    if (updateError) {
      return json({
        success: false,
        message:
          "Password-ka waa la beddelay, laakiin account status-ka lama cusboonaysiin. Fadlan mar kale isku day.",
      }, 500);
    }

    return json({
      success: true,
      message: "Password-ka si guul leh ayaa loo beddelay.",
    });
  } catch (error) {
    return json({
      success: false,
      message:
        error instanceof Error ? error.message : "Unexpected error.",
    }, 500);
  }
});


import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const DEFAULT_PASSWORD = "AG12345678";

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

function validUsername(username: string) {
  return /^[a-z0-9._-]{3,30}$/.test(username);
}

function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Generate unique referral code using first two letters of first name.
function generateReferralCode(fullName: string) {
  const firstName = fullName
    .trim()
    .split(/\s+/)[0]
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase();

  const prefix = firstName.slice(0, 2) || "AG";

  const uniquePart = crypto.randomUUID()
    .replace(/-/g, "")
    .slice(0, 8)
    .toUpperCase();

  return `${prefix}-MXAG-${uniquePart}`;
}

function generateTemporaryPassword(length = 18) {
  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";

  const random = new Uint32Array(length);
  crypto.getRandomValues(random);

  return Array.from(random)
    .map((value) => chars[value % chars.length])
    .join("");
}

async function getUsernameConflict(
  admin: ReturnType<typeof createClient>,
  username: string,
  excludeId?: number,
) {
  let query = admin
    .from("platform_agents")
    .select("id")
    .eq("username", username);

  if (excludeId !== undefined) {
    query = query.neq("id", excludeId);
  }

  const { data, error } = await query.maybeSingle();

  if (error) throw error;

  return Boolean(data);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!url || !anonKey || !serviceKey) {
      return json({ error: "Server environment is incomplete" }, 500);
    }

    // =====================================================
    // VERIFY CALLER SESSION
    // =====================================================

    const token = req.headers
      .get("Authorization")
      ?.replace(/^Bearer\s+/i, "")
      .trim();

    if (!token) {
      return json({ error: "Unauthorized" }, 401);
    }

    const authClient = createClient(url, anonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });

    const { data: authData, error: authError } =
      await authClient.auth.getUser();

    if (authError || !authData.user) {
      return json({ error: "Invalid session" }, 401);
    }

    // =====================================================
    // SERVICE ROLE CLIENT
    // =====================================================

    const admin = createClient(url, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // =====================================================
    // SUPER ADMIN AUTHORIZATION
    // =====================================================

    const { data: platformUser, error: permissionError } =
      await admin
        .from("users")
        .select("id, is_super_admin")
        .eq("id", authData.user.id)
        .maybeSingle();

    if (
      permissionError ||
      platformUser?.is_super_admin !== true
    ) {
      return json(
        { error: "Super Admin permission required" },
        403,
      );
    }

    const body = await req.json();

    const action = String(body.action || "create")
      .trim()
      .toLowerCase();

    // =====================================================
    // CREATE AGENT
    // =====================================================

    if (action === "create") {
      const fullName = String(body.full_name || "").trim();

      const username = String(body.username || "")
        .trim()
        .toLowerCase();

      const phone = String(body.phone || "").trim() || null;

      const email = String(body.email || "")
        .trim()
        .toLowerCase();

      if (!fullName || !username || !email) {
        return json(
          {
            error:
              "Full name, username and email are required",
          },
          400,
        );
      }

      if (!validUsername(username)) {
        return json(
          { error: "Invalid username format" },
          400,
        );
      }

      if (!validEmail(email)) {
        return json(
          { error: "Invalid email address" },
          400,
        );
      }

      if (await getUsernameConflict(admin, username)) {
        return json(
          { error: "Username already exists" },
          409,
        );
      }

      const referralCode = generateReferralCode(fullName);

      // Create Supabase Auth account.
      const { data: created, error: createError } =
        await admin.auth.admin.createUser({
          email,
          password: DEFAULT_PASSWORD,
          email_confirm: true,
          user_metadata: {
            account_type: "platform_agent",
            username,
            full_name: fullName,
          },
        });

      if (createError || !created.user) {
        return json(
          {
            error:
              createError?.message ||
              "Auth account creation failed",
          },
          400,
        );
      }

      // Save Agent profile and referral code.
      const { data: agent, error: insertError } =
        await admin
          .from("platform_agents")
          .insert({
            full_name: fullName,
            username,
            referral_code: referralCode,
            phone,
            email,
            user_id: created.user.id,
            is_active: true,
            must_change_password: true,
          })
          .select()
          .single();

      if (insertError || !agent) {
        await admin.auth.admin.deleteUser(created.user.id);

        return json(
          {
            error:
              insertError?.message ||
              "Agent profile creation failed",
          },
          500,
        );
      }

      // IMPORTANT: Return referral_code directly.
      return json({
        success: true,
        action: "create",
        message: "Agent created successfully",
        agent,
        agent_id: agent.id,
        username,
        email,
        referral_code: agent.referral_code,
        default_password: DEFAULT_PASSWORD,
      });
    }

    // =====================================================
    // UPDATE AGENT
    // Also creates login if existing Agent has no account.
    // =====================================================

    if (action === "update") {
      const agentId = Number(body.agent_id);

      if (!Number.isInteger(agentId) || agentId <= 0) {
        return json(
          { error: "Valid agent_id is required" },
          400,
        );
      }

      const { data: existingAgent, error: fetchError } =
        await admin
          .from("platform_agents")
          .select("*")
          .eq("id", agentId)
          .maybeSingle();

      if (fetchError || !existingAgent) {
        return json({ error: "Agent not found" }, 404);
      }

      const fullName = String(
        body.full_name ?? existingAgent.full_name,
      ).trim();

      const phone = String(
        body.phone ?? existingAgent.phone ?? "",
      ).trim() || null;

      const email = String(
        body.email ?? existingAgent.email ?? "",
      ).trim().toLowerCase();

      const isActive =
        typeof body.is_active === "boolean"
          ? body.is_active
          : existingAgent.is_active;

      const usernameProvided =
        Object.prototype.hasOwnProperty.call(
          body,
          "username",
        );

      const username = usernameProvided
        ? String(body.username || "").trim().toLowerCase()
        : String(existingAgent.username || "")
            .trim()
            .toLowerCase();

      if (!fullName) {
        return json(
          { error: "Full name is required" },
          400,
        );
      }

      if (!username) {
        return json(
          { error: "Username is required" },
          400,
        );
      }

      if (!validUsername(username)) {
        return json(
          { error: "Invalid username format" },
          400,
        );
      }

      if (!email || !validEmail(email)) {
        return json(
          { error: "A valid email address is required" },
          400,
        );
      }

      if (
        await getUsernameConflict(admin, username, agentId)
      ) {
        return json(
          { error: "Username already exists" },
          409,
        );
      }

      let createdAuthUserId: string | null = null;
      let newUserId: string | null = existingAgent.user_id;
      let temporaryPassword: string | null = null;

      // ===================================================
      // CREATE LOGIN IF AGENT HAS NO LINKED AUTH ACCOUNT
      // ===================================================

      if (!existingAgent.user_id) {
        temporaryPassword = DEFAULT_PASSWORD;

        const { data: created, error: createError } =
          await admin.auth.admin.createUser({
            email,
            password: temporaryPassword,
            email_confirm: true,
            user_metadata: {
              account_type: "platform_agent",
              username,
              full_name: fullName,
            },
          });

        if (createError || !created.user) {
          return json(
            {
              error:
                createError?.message ||
                "Could not create agent login",
            },
            400,
          );
        }

        createdAuthUserId = created.user.id;
        newUserId = created.user.id;
      } else {
        // ================================================
        // UPDATE EXISTING AUTH EMAIL + USERNAME METADATA
        // ================================================

        const {
          data: linkedUser,
          error: linkedUserError,
        } = await admin.auth.admin.getUserById(
          existingAgent.user_id,
        );

        if (linkedUserError || !linkedUser.user) {
          return json(
            {
              error:
                linkedUserError?.message ||
                "Could not retrieve linked Auth account",
            },
            400,
          );
        }

        const authUpdate: Record<string, unknown> = {
          user_metadata: {
            ...(linkedUser.user.user_metadata || {}),
            account_type: "platform_agent",
            username,
            full_name: fullName,
          },
        };

        if (email !== linkedUser.user.email) {
          authUpdate.email = email;
          authUpdate.email_confirm = true;
        }

        const { error: authUpdateError } =
          await admin.auth.admin.updateUserById(
            existingAgent.user_id,
            authUpdate,
          );

        if (authUpdateError) {
          return json(
            { error: authUpdateError.message },
            400,
          );
        }
      }

      // ===================================================
      // UPDATE AGENT PROFILE
      // Do NOT change the existing referral code.
      // ===================================================

      const updateData: Record<string, unknown> = {
        full_name: fullName,
        username,
        phone,
        email,
        is_active: isActive,
      };

      if (newUserId) {
        updateData.user_id = newUserId;
      }

      if (createdAuthUserId) {
        updateData.must_change_password = true;
      }

      const { data: updatedAgent, error: updateError } =
        await admin
          .from("platform_agents")
          .update(updateData)
          .eq("id", agentId)
          .select()
          .single();

      if (updateError || !updatedAgent) {
        if (createdAuthUserId) {
          await admin.auth.admin.deleteUser(createdAuthUserId);
        }

        return json(
          {
            error:
              updateError?.message || "Agent update failed",
          },
          500,
        );
      }

      return json({
        success: true,
        action: "update",
        message: "Agent updated successfully",
        agent: updatedAgent,

        // IMPORTANT: Return referral code directly.
        referral_code: updatedAgent.referral_code,

        ...(temporaryPassword
          ? {
              username,
              email,
              default_password: temporaryPassword,
              login_created: true,
            }
          : {}),
      });
    }

    // =====================================================
    // DELETE AGENT
    // Preserve referral, commission and payout history.
    // =====================================================

    if (action === "delete") {
      const agentId = Number(body.agent_id);

      if (!Number.isInteger(agentId) || agentId <= 0) {
        return json(
          { error: "Valid agent_id is required" },
          400,
        );
      }

      const { data: agent, error: fetchError } =
        await admin
          .from("platform_agents")
          .select("id, full_name, user_id")
          .eq("id", agentId)
          .maybeSingle();

      if (fetchError || !agent) {
        return json(
          { error: "Agent not found" },
          404,
        );
      }

      const [referrals, commissions, payouts] =
        await Promise.all([
          admin
            .from("business_referrals")
            .select("id", {
              count: "exact",
              head: true,
            })
            .eq("agent_id", agentId),

          admin
            .from("agent_commissions")
            .select("id", {
              count: "exact",
              head: true,
            })
            .eq("agent_id", agentId),

          admin
            .from("agent_payouts")
            .select("id", {
              count: "exact",
              head: true,
            })
            .eq("agent_id", agentId),
        ]);

      const countError =
        referrals.error ||
        commissions.error ||
        payouts.error;

      if (countError) {
        return json(
          {
            error:
              "Could not verify Agent history. Nothing was deleted.",
          },
          500,
        );
      }

      const historyCount =
        (referrals.count || 0) +
        (commissions.count || 0) +
        (payouts.count || 0);

      if (historyCount > 0) {
        return json(
          {
            error:
              "This Agent has referral, commission or payout history. Deactivate the Agent instead of deleting it.",
            has_history: true,
            history: {
              referrals: referrals.count || 0,
              commissions: commissions.count || 0,
              payouts: payouts.count || 0,
            },
          },
          409,
        );
      }

      // Delete profile first.
      const { error: deleteProfileError } =
        await admin
          .from("platform_agents")
          .delete()
          .eq("id", agentId);

      if (deleteProfileError) {
        return json(
          { error: deleteProfileError.message },
          500,
        );
      }

      // Delete linked Auth account.
      if (agent.user_id) {
        const { error: deleteAuthError } =
          await admin.auth.admin.deleteUser(agent.user_id);

        if (deleteAuthError) {
          return json({
            success: true,
            warning:
              "Agent profile deleted, but the linked Auth account could not be deleted. Please check the Auth user manually.",
            auth_error: deleteAuthError.message,
          });
        }
      }

      return json({
        success: true,
        action: "delete",
        message: "Agent deleted successfully",
        agent_id: agentId,
      });
    }

    // =====================================================
    // RESET AGENT PASSWORD
    // =====================================================

    if (action === "reset_password") {
      const agentId = Number(body.agent_id);

      if (!Number.isInteger(agentId) || agentId <= 0) {
        return json(
          { error: "Valid agent_id is required" },
          400,
        );
      }

      // IMPORTANT: Include referral_code in SELECT.
      const { data: agent, error: agentError } =
        await admin
          .from("platform_agents")
          .select(
            "id, full_name, username, email, user_id, is_active, referral_code",
          )
          .eq("id", agentId)
          .maybeSingle();

      if (agentError || !agent) {
        return json(
          { error: "Agent not found" },
          404,
        );
      }

      if (!agent.user_id || !agent.username) {
        return json(
          {
            error:
              "This agent does not have a linked login account. Save a username in Edit first.",
          },
          400,
        );
      }

      const temporaryPassword =
        generateTemporaryPassword();

      const { error: passwordError } =
        await admin.auth.admin.updateUserById(
          agent.user_id,
          {
            password: temporaryPassword,
            user_metadata: {
              account_type: "platform_agent",
              username: agent.username,
              full_name: agent.full_name,
            },
          },
        );

      if (passwordError) {
        return json(
          {
            error:
              passwordError.message ||
              "Password reset failed",
          },
          400,
        );
      }

      const { error: flagError } = await admin
        .from("platform_agents")
        .update({ must_change_password: true })
        .eq("id", agentId);

      if (flagError) {
        return json(
          {
            error:
              "Password was reset, but the password-change flag could not be updated. Please retry or check the agent record.",
          },
          500,
        );
      }

      return json({
        success: true,
        action: "reset_password",
        message: "Agent password reset successfully",
        agent_id: agentId,
        username: agent.username,
        email: agent.email,

        // IMPORTANT: Return referral code directly.
        referral_code: agent.referral_code,

        temporary_password: temporaryPassword,
        must_change_password: true,
      });
    }

    return json(
      {
        error:
          "Invalid action. Use create, update, delete or reset_password.",
      },
      400,
    );

  } catch (error) {
    console.error("create-agent error:", error);

    return json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Internal server error",
      },
      500,
    );
  }
});

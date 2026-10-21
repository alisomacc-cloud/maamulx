import { supabase } from "../lib/supabase";

// ============================================================
// MAAMULX NOTIFICATION SERVICE
// Compatible with the existing notifications table.
// Supports:
// - school notifications
// - MaamulX platform notifications
// - Owner/Manager platform visibility
// - read/unread
// - delete
// - realtime
// - offline local cache
// - platform admin fan-out through secure RPC
// - subscription reminder RPC
// ============================================================

export interface Notification {
  id: string;
  user_id: string | null;
  title: string | null;
  message: string | null;
  is_read: boolean;
  created_at: string;

  // Existing DB columns
  type?: string | null;
  priority?: string | null;
  link?: string | null;
  school_id?: string | null;
  school_branch_id?: string | null;
  read_at?: string | null;
  metadata?: Record<string, unknown> | null;

  // New notification columns
  category?: string | null;
  source?: string | null;
  is_platform?: boolean | null;
  target_role?: string | null;
  action_label?: string | null;
  entity_type?: string | null;
  entity_id?: string | null;
  expires_at?: string | null;
  updated_at?: string | null;
}

export interface UserProfile {
  id: string;
  school_id: string | null;
  school_branch_id: string | null;
  role_id: string | null;
  name?: string | null;
  business_id?: string | null;
  is_super_admin?: boolean | null;
  roles?: {
    id?: string;
    name?: string;
    role?: string;
  } | null;
}

const LOCAL_PREFIX = "maamulx_notifications_v2";

const getLocalKey = (userId: string) =>
  `${LOCAL_PREFIX}:${userId}`;

const normalizeNotification = (
  row: Record<string, unknown>
): Notification => ({
  id: String(row.id),
  user_id: row.user_id ? String(row.user_id) : null,
  title: row.title ? String(row.title) : null,
  message: row.message ? String(row.message) : null,
  is_read: Boolean(row.is_read),
  created_at: String(row.created_at),

  type: row.type ? String(row.type) : null,
  priority: row.priority ? String(row.priority) : null,
  link: row.link ? String(row.link) : null,
  school_id: row.school_id ? String(row.school_id) : null,
  school_branch_id: row.school_branch_id
    ? String(row.school_branch_id)
    : null,
  read_at: row.read_at ? String(row.read_at) : null,
  metadata:
    row.metadata && typeof row.metadata === "object"
      ? (row.metadata as Record<string, unknown>)
      : {},

  category: row.category ? String(row.category) : null,
  source: row.source ? String(row.source) : null,
  is_platform:
    typeof row.is_platform === "boolean"
      ? row.is_platform
      : false,
  target_role: row.target_role
    ? String(row.target_role)
    : null,
  action_label: row.action_label
    ? String(row.action_label)
    : null,
  entity_type: row.entity_type
    ? String(row.entity_type)
    : null,
  entity_id: row.entity_id
    ? String(row.entity_id)
    : null,
  expires_at: row.expires_at
    ? String(row.expires_at)
    : null,
  updated_at: row.updated_at
    ? String(row.updated_at)
    : null,
});

// ============================================================
// AUTH
// ============================================================

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    console.error("[NotificationService] getCurrentUser:", error);
    return null;
  }

  return data.user ?? null;
}

export async function getUserProfile(
  userId: string
): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from("users")
    .select(`
      id,
      business_id,
      school_id,
      school_branch_id,
      role_id,
      name,
      is_super_admin,
      roles:role_id (
        id,
        name,
        role
      )
    `)
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    console.error("[NotificationService] getUserProfile:", error);
    throw error;
  }

  return data as UserProfile | null;
}

// ============================================================
// FETCH
// ============================================================

export async function fetchNotifications(
  userId: string,
  options?: {
    limit?: number;
    includeExpired?: boolean;
  }
): Promise<Notification[]> {
  const limit = options?.limit ?? 200;

  let query = supabase
    .from("notifications")
    .select(`
      id,
      user_id,
      title,
      message,
      is_read,
      created_at,
      type,
      priority,
      link,
      school_id,
      school_branch_id,
      read_at,
      metadata,
      category,
      source,
      is_platform,
      target_role,
      action_label,
      entity_type,
      entity_id,
      expires_at,
      updated_at
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (!options?.includeExpired) {
    query = query.or(
      "expires_at.is.null,expires_at.gt." +
        new Date().toISOString()
    );
  }

  const { data, error } = await query;

  if (error) {
    console.error("[NotificationService] fetch:", error);
    throw error;
  }

  return (data ?? []).map((row) =>
    normalizeNotification(row as Record<string, unknown>)
  );
}

// ============================================================
// READ / UNREAD
// ============================================================

export async function updateNotificationReadState(
  notificationId: string,
  userId: string,
  isRead: boolean
) {
  const { data, error } = await supabase
    .from("notifications")
    .update({
      is_read: isRead,
      read_at: isRead ? new Date().toISOString() : null,
    })
    .eq("id", notificationId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) {
    console.error(
      "[NotificationService] updateReadState:",
      error
    );
    throw error;
  }

  return normalizeNotification(
    data as Record<string, unknown>
  );
}

export async function markAllNotificationsAsRead(
  userId: string
) {
  const { error } = await supabase
    .from("notifications")
    .update({
      is_read: true,
      read_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("is_read", false);

  if (error) {
    console.error(
      "[NotificationService] markAllAsRead:",
      error
    );
    throw error;
  }
}

// ============================================================
// DELETE
// ============================================================

export async function deleteNotification(
  notificationId: string,
  userId: string
) {
  const { error } = await supabase
    .from("notifications")
    .delete()
    .eq("id", notificationId)
    .eq("user_id", userId);

  if (error) {
    console.error(
      "[NotificationService] deleteNotification:",
      error
    );
    throw error;
  }
}

export async function deleteAllReadNotifications(
  userId: string
) {
  const { error } = await supabase
    .from("notifications")
    .delete()
    .eq("user_id", userId)
    .eq("is_read", true);

  if (error) {
    console.error(
      "[NotificationService] deleteAllRead:",
      error
    );
    throw error;
  }
}

// ============================================================
// REALTIME
// ============================================================

export interface NotificationRealtimeHandlers {
  onInsert?: (notification: Notification) => void;
  onUpdate?: (notification: Notification) => void;
  onDelete?: (notificationId: string) => void;
}

export function subscribeToNotifications(
  userId: string,
  handlers: NotificationRealtimeHandlers
) {
  const channel = supabase
    .channel(`maamulx-notifications:${userId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "notifications",
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        if (payload.new) {
          handlers.onInsert?.(
            normalizeNotification(
              payload.new as Record<string, unknown>
            )
          );
        }
      }
    )
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "notifications",
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        if (payload.new) {
          handlers.onUpdate?.(
            normalizeNotification(
              payload.new as Record<string, unknown>
            )
          );
        }
      }
    )
    .on(
      "postgres_changes",
      {
        event: "DELETE",
        schema: "public",
        table: "notifications",
      },
      (payload) => {
        const oldRow =
          payload.old as Record<string, unknown>;

        if (
          oldRow?.user_id &&
          String(oldRow.user_id) === userId
        ) {
          handlers.onDelete?.(String(oldRow.id));
        }
      }
    )
    .subscribe((status) => {
      console.log(
        `[NotificationService] Realtime ${userId}:`,
        status
      );
    });

  return channel;
}

export async function unsubscribeFromNotifications(
  channel: ReturnType<typeof supabase.channel>
) {
  await supabase.removeChannel(channel);
}

// ============================================================
// LOCAL CACHE / OFFLINE
// ============================================================

export function saveLocalNotifications(
  userId: string,
  notifications: Notification[]
) {
  try {
    localStorage.setItem(
      getLocalKey(userId),
      JSON.stringify({
        version: 2,
        saved_at: new Date().toISOString(),
        data: notifications,
      })
    );
  } catch (error) {
    console.warn(
      "[NotificationService] Local save failed:",
      error
    );
  }
}

export function loadLocalNotifications(
  userId: string
): Notification[] {
  try {
    const raw = localStorage.getItem(getLocalKey(userId));

    if (!raw) return [];

    const parsed = JSON.parse(raw);

    if (Array.isArray(parsed)) {
      return parsed;
    }

    return Array.isArray(parsed?.data)
      ? parsed.data
      : [];
  } catch (error) {
    console.warn(
      "[NotificationService] Local load failed:",
      error
    );

    return [];
  }
}

export function clearLocalNotifications(
  userId: string
) {
  localStorage.removeItem(getLocalKey(userId));
}

// ============================================================
// PLATFORM ADMIN
//
// The browser does NOT insert platform notifications directly.
// It calls a SECURITY DEFINER RPC that verifies is_super_admin.
// ============================================================

export type PlatformNotificationTarget =
  | "all_school_owners"
  | "all_school_users"
  | "school"
  | "role"
  | "user";

export interface CreatePlatformNotificationInput {
  title: string;
  message: string;
  category?:
    | "announcement"
    | "product_update"
    | "maintenance"
    | "billing"
    | "subscription"
    | "security";
  priority?:
    | "low"
    | "normal"
    | "important"
    | "high"
    | "critical"
    | "urgent";
  target?: PlatformNotificationTarget;
  schoolId?: string | null;
  targetRole?: string | null;
  userId?: string | null;
  link?: string | null;
  actionLabel?: string | null;
  metadata?: Record<string, unknown>;
  expiresAt?: string | null;
}

export async function createPlatformNotification(
  input: CreatePlatformNotificationInput
): Promise<number> {
  const { data, error } = await supabase.rpc(
    "create_platform_notification",
    {
      p_title: input.title,
      p_message: input.message,
      p_category: input.category ?? "announcement",
      p_priority: input.priority ?? "normal",
      p_target: input.target ?? "all_school_owners",
      p_school_id: input.schoolId ?? null,
      p_target_role: input.targetRole ?? null,
      p_user_id: input.userId ?? null,
      p_link: input.link ?? null,
      p_action_label: input.actionLabel ?? null,
      p_metadata: input.metadata ?? {},
      p_expires_at: input.expiresAt ?? null,
    }
  );

  if (error) {
    console.error(
      "[NotificationService] createPlatformNotification:",
      error
    );
    throw error;
  }

  return Number(data ?? 0);
}

// ============================================================
// SUBSCRIPTION
// ============================================================

export interface SchoolSubscription {
  business_id: string;
  school_id: string | null;
  plan_name: string | null;
  subscription_status: string | null;
  expires_at: string | null;
  days_left: number | null;
}

export async function getMySchoolSubscription(): Promise<
  SchoolSubscription | null
> {
  const { data, error } = await supabase.rpc(
    "get_my_school_subscription"
  );

  if (error) {
    console.error(
      "[NotificationService] getMySchoolSubscription:",
      error
    );
    throw error;
  }

  if (!data || data.length === 0) {
    return null;
  }

  return data[0] as SchoolSubscription;
}

// This should normally be called by a Supabase scheduled
// Edge Function / service-role job, NOT from the school browser.
export async function createSubscriptionReminders(): Promise<number> {
  const { data, error } = await supabase.rpc(
    "create_subscription_reminders"
  );

  if (error) {
    console.error(
      "[NotificationService] createSubscriptionReminders:",
      error
    );
    throw error;
  }

  return Number(data ?? 0);
}
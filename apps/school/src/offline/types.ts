// src/offline/types.ts

/* =========================================================
   SYNC OPERATION
========================================================= */

export type SyncOperation =
  | "create"
  | "update"
  | "delete";

/* =========================================================
   SYNC STATUS
========================================================= */

export type SyncStatus =
  | "pending"
  | "syncing"
  | "failed";

/* =========================================================
   SYNC QUEUE ITEM
========================================================= */

export interface SyncQueueItem {
  /**
   * Dexie auto-increment primary key.
   *
   * Undefined marka item cusub la abuurayo.
   */
  id?: number;

  /**
   * Supabase table/entity name.
   *
   * Examples:
   * - students
   * - school_branches
   * - schools
   * - school_settings
   * - classes
   * - student_classes
   * - parents
   */
  entity: string;

  /**
   * ID-ga record-ka Supabase.
   */
  recordId: string;

  /**
   * Mutation type.
   */
  operation: SyncOperation;

  /**
   * Data loo dirayo Supabase.
   */
  payload: Record<string, any>;

  /**
   * School-ka mutation-ku leeyahay.
   */
  schoolId: string;

  /**
   * Branch-ka mutation-ku leeyahay.
   */
  branchId?: string | null;

  /**
   * Current synchronization status.
   */
  status: SyncStatus;

  /**
   * Number of failed synchronization attempts.
   */
  attempts: number;

  /**
   * Last synchronization error.
   */
  error?: string | null;

  /**
   * Queue creation time.
   */
  createdAt: string;

  /**
   * Last queue update time.
   */
  updatedAt: string;
}

/* =========================================================
   SYNC QUEUE INPUT
========================================================= */

/**
 * Type-kan waxaa loogu talagalay addToSyncQueue().
 *
 * id looma baahna sababtoo ah Dexie ayaa sameynaya.
 */
export type SyncQueueInput = Omit<
  SyncQueueItem,
  "id"
>;

/* =========================================================
   SYNC RESULT
========================================================= */

export interface SyncResult {
  success: boolean;

  /**
   * Number of successfully synchronized mutations.
   */
  synced: number;

  /**
   * Number of failed mutations.
   */
  failed: number;

  /**
   * Number of mutations skipped because
   * internet was unavailable.
   */
  skipped: number;

  /**
   * Optional error messages.
   */
  errors?: string[];
}

/* =========================================================
   OFFLINE OPERATION RESULT
========================================================= */

export interface OfflineOperationResult<T = any> {
  success: boolean;

  /**
   * Local record returned after mutation.
   */
  data?: T;

  /**
   * Whether the mutation was queued.
   */
  queued: boolean;

  /**
   * Optional error.
   */
  error?: string | null;
}

/* =========================================================
   OFFLINE NETWORK STATE
========================================================= */

export type OfflineNetworkState =
  | "online"
  | "offline";

/* =========================================================
   OFFLINE SYNC STATE
========================================================= */

export type OfflineSyncState =
  | "idle"
  | "syncing"
  | "waiting"
  | "error";

/* =========================================================
   OFFLINE STATUS
========================================================= */

export interface OfflineStatus {
  /**
   * Browser/network status.
   */
  network: OfflineNetworkState;

  /**
   * Current synchronization state.
   */
  sync: OfflineSyncState;

  /**
   * Number of pending mutations.
   */
  pending: number;

  /**
   * Number of currently syncing mutations.
   */
  syncing: number;

  /**
   * Number of failed mutations.
   */
  failed: number;

  /**
   * Whether there is anything waiting to sync.
   */
  hasPending: boolean;

  /**
   * Last successful synchronization time.
   */
  lastSyncedAt?: string | null;

  /**
   * Last synchronization error.
   */
  lastError?: string | null;
}

/* =========================================================
   OFFLINE CACHE METADATA
========================================================= */

export interface OfflineCacheMetadata {
  cachedAt: string;

  updatedAt?: string | null;

  source:
    | "supabase"
    | "offline"
    | "local";

  isStale?: boolean;
}

/* =========================================================
   OFFLINE MUTATION
========================================================= */

export interface OfflineMutation {
  entity: string;

  recordId: string;

  operation: SyncOperation;

  payload: Record<string, any>;

  schoolId: string;

  branchId?: string | null;

  createdAt: string;
}
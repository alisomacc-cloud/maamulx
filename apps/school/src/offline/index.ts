// src/offline/index.ts

import {
  initializeOfflineSync,
  stopOfflineSync,
  syncOfflineData,
  syncNow,
  syncNowWithRetry,
  isSyncing,
} from "./syncManager";

/* =========================================================
   OFFLINE SYNC STATE
========================================================= */

let initialized = false;

/* =========================================================
   INITIALIZE OFFLINE SYSTEM
========================================================= */

/**
 * Initialize MaamulX offline system.
 *
 * Waxaa la wacayaa hal mar marka School app-ku bilaabmo.
 *
 * Waxa uu:
 * - bilaabaa automatic synchronization
 * - dhageystaa internet-ka oo soo noqda
 * - sameeyaa periodic sync
 */
export async function initializeOffline(): Promise<void> {
  if (initialized) {
    return;
  }

  initialized = true;

  try {
    await initializeOfflineSync();
  } catch (error) {
    /*
     * Offline initialization waa inaanu app-ka
     * gebi ahaanba crash-gareyn.
     */
    console.error(
      "[MaamulX Offline] Initialization failed:",
      error
    );

    /*
     * Haddii initialization uu fashilmo,
     * waxaan dib ugu celinaynaa false si
     * mar kale loo isku dayi karo.
     */
    initialized = false;
  }
}

/* =========================================================
   BACKWARD COMPATIBILITY
========================================================= */

/**
 * Backward-compatible export.
 *
 * Pages hore sida Branches.tsx haddii ay isticmaalaan:
 *
 * import { initializeOfflineSync } from "../offline";
 *
 * way sii shaqaynayaan.
 */
export { initializeOfflineSync };

/**
 * Backward-compatible stop function.
 */
export { stopOfflineSync };

/**
 * Backward-compatible direct sync function.
 */
export { syncOfflineData };

/**
 * Backward-compatible manual sync.
 */
export { syncNow };

/**
 * Backward-compatible manual sync with retry.
 */
export { syncNowWithRetry };

/**
 * Backward-compatible sync state.
 */
export { isSyncing };

/* =========================================================
   STOP
========================================================= */

/**
 * Stop automatic offline synchronization.
 *
 * Waxaa loo isticmaali karaa:
 * - logout
 * - app cleanup
 * - development hot reload
 */
export function stopOffline(): void {
  if (!initialized) {
    return;
  }

  try {
    stopOfflineSync();
  } catch (error) {
    console.error(
      "[MaamulX Offline] Failed to stop offline sync:",
      error
    );
  }

  initialized = false;
}

/* =========================================================
   MANUAL SYNC
========================================================= */

/**
 * Manual sync.
 *
 * API cusub:
 * syncNowOffline()
 */
export async function syncNowOffline(): Promise<void> {
  await syncNow();
}
/* =========================================================
   SYNC QUEUE
========================================================= */

export {
  addToSyncQueue,
  getPendingSyncItems,
} from "./syncQueue";

/* =========================================================
   MANUAL SYNC WITH RETRY
========================================================= */

/**
 * Manual sync with automatic retries.
 *
 * API cusub:
 * syncNowOfflineWithRetry()
 */
export async function syncNowOfflineWithRetry(): Promise<void> {
  await syncNowWithRetry();
}

/* =========================================================
   DIRECT SYNC
========================================================= */

/**
 * Direct access to the main synchronization process.
 *
 * Useful for future pages/components that need
 * to trigger synchronization after a mutation.
 */
export async function syncOffline(): Promise<void> {
  await syncOfflineData();
}

/* =========================================================
   STATE
========================================================= */

/**
 * Returns true while the queue is currently syncing.
 */
export function offlineSyncing(): boolean {
  return isSyncing();
}

/* =========================================================
   STATUS
========================================================= */

/**
 * Returns true when the MaamulX offline system
 * has been initialized.
 */
export function isOfflineInitialized(): boolean {
  return initialized;
}

/* =========================================================
   DEFAULT EXPORT
========================================================= */

export default {
  /*
   * New API
   */
  initializeOffline,
  stopOffline,
  syncNowOffline,
  syncNowOfflineWithRetry,
  syncOffline,
  offlineSyncing,
  isOfflineInitialized,

  /*
   * Backward-compatible API
   */
  initializeOfflineSync,
  stopOfflineSync,
  syncOfflineData,
  syncNow,
  syncNowWithRetry,
  isSyncing,
};
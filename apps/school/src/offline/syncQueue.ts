// src/offline/syncQueue.ts

import { db } from "./db";
import type { SyncQueueItem } from "./types";

/* =========================================================
   HELPERS
========================================================= */

const nowIso = () => new Date().toISOString();

/**
 * Sync item cusub ku dar queue-ga.
 *
 * Existing behavior:
 * - status => pending
 * - attempts => 0 haddii aan la siin
 * - createdAt / updatedAt => hadda
 */
export async function addToSyncQueue(
  item: Omit<SyncQueueItem, "id" | "status" | "attempts" | "createdAt" | "updatedAt"> &
    Partial<Pick<SyncQueueItem, "status" | "attempts" | "createdAt" | "updatedAt">>
): Promise<number> {
  const timestamp = nowIso();

  const queueItem: Omit<SyncQueueItem, "id"> = {
    ...item,
    status: item.status ?? "pending",
    attempts: item.attempts ?? 0,
    error: item.error ?? null,
    createdAt: item.createdAt ?? timestamp,
    updatedAt: timestamp,
  };

  return db.syncQueue.add(queueItem as SyncQueueItem);
}

/* =========================================================
   GET PENDING ITEMS
========================================================= */

/**
 * Soo celi dhammaan items-ka sugaya sync.
 *
 * createdAt ayaa lagu kala hormarinayaa si mutations-ku
 * ugu sync-gareeyaan order-koodii.
 */
export async function getPendingSyncItems(): Promise<SyncQueueItem[]> {
  return db.syncQueue
    .where("status")
    .equals("pending")
    .sortBy("createdAt");
}

/* =========================================================
   GET SYNCING ITEMS
========================================================= */

/**
 * Soo celi items hadda syncing ah.
 */
export async function getSyncingItems(): Promise<SyncQueueItem[]> {
  return db.syncQueue
    .where("status")
    .equals("syncing")
    .sortBy("createdAt");
}

/* =========================================================
   GET FAILED ITEMS
========================================================= */

/**
 * Soo celi items-kii sync-ku ku fashilmay.
 */
export async function getFailedSyncItems(): Promise<SyncQueueItem[]> {
  return db.syncQueue
    .where("status")
    .equals("failed")
    .sortBy("updatedAt");
}

/* =========================================================
   GET QUEUE COUNT
========================================================= */

export async function getSyncQueueCount(): Promise<number> {
  return db.syncQueue.count();
}

/* =========================================================
   GET PENDING COUNT
========================================================= */

export async function getPendingSyncCount(): Promise<number> {
  return db.syncQueue
    .where("status")
    .equals("pending")
    .count();
}

/* =========================================================
   GET FAILED COUNT
========================================================= */

export async function getFailedSyncCount(): Promise<number> {
  return db.syncQueue
    .where("status")
    .equals("failed")
    .count();
}

/* =========================================================
   GET SYNCING COUNT
========================================================= */

export async function getSyncingCount(): Promise<number> {
  return db.syncQueue
    .where("status")
    .equals("syncing")
    .count();
}

/* =========================================================
   HAS PENDING
========================================================= */

export async function hasPendingSyncItems(): Promise<boolean> {
  const count = await getPendingSyncCount();
  return count > 0;
}

/* =========================================================
   MARK AS SYNCING
========================================================= */

/**
 * Marka item-ka in sync manager-ku hadda shaqaynayo.
 */
export async function markSyncing(id: number): Promise<void> {
  await db.syncQueue.update(id, {
    status: "syncing",
    updatedAt: nowIso(),
  });
}

/* =========================================================
   MARK AS FAILED
========================================================= */

/**
 * Haddii sync-ku fashilmo:
 * - attempts + 1
 * - status => failed
 * - error la kaydiyaa
 */
export async function markSyncFailed(
  id: number,
  error: unknown
): Promise<void> {
  const existing = await db.syncQueue.get(id);

  if (!existing) {
    return;
  }

  const attempts = (existing.attempts ?? 0) + 1;

  const errorMessage =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "Unknown synchronization error";

  await db.syncQueue.update(id, {
    status: "failed",
    attempts,
    error: errorMessage,
    updatedAt: nowIso(),
  });
}

/* =========================================================
   MARK AS COMPLETED
========================================================= */

/**
 * Sync successful ah:
 * queue item-ka waa laga saarayaa.
 *
 * Sababta:
 * syncQueue waa queue, ma aha history table.
 */
export async function markSyncCompleted(id: number): Promise<void> {
  await db.syncQueue.delete(id);
}

/* =========================================================
   RETRY ONE FAILED ITEM
========================================================= */

export async function retrySyncItem(id: number): Promise<void> {
  const item = await db.syncQueue.get(id);

  if (!item) {
    return;
  }

  await db.syncQueue.update(id, {
    status: "pending",
    error: null,
    updatedAt: nowIso(),
  });
}

/* =========================================================
   RETRY FAILED
========================================================= */

/**
 * Dhammaan failed mutations dib ugu celi pending.
 */
export async function retryFailedSync(): Promise<void> {
  const failedItems = await db.syncQueue
    .where("status")
    .equals("failed")
    .toArray();

  if (!failedItems.length) {
    return;
  }

  const timestamp = nowIso();

  await db.transaction(
    "rw",
    db.syncQueue,
    async () => {
      await Promise.all(
        failedItems
          .filter((item) => item.id !== undefined)
          .map((item) =>
            db.syncQueue.update(item.id as number, {
              status: "pending",
              error: null,
              updatedAt: timestamp,
            })
          )
      );
    }
  );
}

/* =========================================================
   RETRY ALL NON-COMPLETED
========================================================= */

/**
 * Waxaa loogu talagalay xaaladaha user-ku riixo:
 *
 * "Sync Again"
 *
 * pending => pending
 * failed => pending
 * syncing => pending
 *
 * Waxaa muhiim ah haddii browser-ka/app-ku xirmo
 * iyadoo mutation syncing ahayd.
 */
export async function retryAllSync(): Promise<void> {
  const items = await db.syncQueue.toArray();

  if (!items.length) {
    return;
  }

  const timestamp = nowIso();

  await db.transaction(
    "rw",
    db.syncQueue,
    async () => {
      await Promise.all(
        items
          .filter((item) => item.id !== undefined)
          .map((item) =>
            db.syncQueue.update(item.id as number, {
              status: "pending",
              error: null,
              updatedAt: timestamp,
            })
          )
      );
    }
  );
}

/* =========================================================
   RECOVER STALE SYNCING ITEMS
========================================================= */

/**
 * Haddii browser-ku crash-gareeyo ama tab-ku xirmo
 * iyadoo item status = syncing yahay, item-ku wuxuu
 * ku xannibmi karaa syncing.
 *
 * Function-kan wuxuu dib ugu celinayaa pending
 * haddii uu muddo dheer syncing ahaa.
 *
 * Default:
 * 5 minutes
 */
export async function recoverStaleSyncItems(
  maxAgeMs = 5 * 60 * 1000
): Promise<number> {
  const syncingItems = await getSyncingItems();

  if (!syncingItems.length) {
    return 0;
  }

  const now = Date.now();
  let recovered = 0;

  await db.transaction(
    "rw",
    db.syncQueue,
    async () => {
      for (const item of syncingItems) {
        if (item.id === undefined) {
          continue;
        }

        const updatedTime = new Date(item.updatedAt).getTime();

        if (
          Number.isNaN(updatedTime) ||
          now - updatedTime >= maxAgeMs
        ) {
          await db.syncQueue.update(item.id, {
            status: "pending",
            error: null,
            updatedAt: nowIso(),
          });

          recovered++;
        }
      }
    }
  );

  return recovered;
}

/* =========================================================
   QUEUE ITEMS BY ENTITY
========================================================= */

/**
 * Tusaale:
 *
 * getSyncItemsByEntity("students")
 *
 * Waxaa faa'iido u leh debugging iyo future
 * page-specific sync indicators.
 */
export async function getSyncItemsByEntity(
  entity: string
): Promise<SyncQueueItem[]> {
  return db.syncQueue
    .where("entity")
    .equals(entity)
    .sortBy("createdAt");
}

/* =========================================================
   CHECK RECORD HAS PENDING MUTATION
========================================================= */

/**
 * Hubi haddii record gaar ah uu leeyahay mutation
 * aan weli server-ka loo dirin.
 */
export async function hasPendingMutation(
  entity: string,
  recordId: string
): Promise<boolean> {
  const items = await db.syncQueue
    .where("entity")
    .equals(entity)
    .toArray();

  return items.some(
    (item) =>
      item.recordId === recordId &&
      (item.status === "pending" ||
        item.status === "syncing" ||
        item.status === "failed")
  );
}

/* =========================================================
   GET RECORD MUTATIONS
========================================================= */

export async function getRecordMutations(
  entity: string,
  recordId: string
): Promise<SyncQueueItem[]> {
  const items = await db.syncQueue
    .where("entity")
    .equals(entity)
    .toArray();

  return items
    .filter((item) => item.recordId === recordId)
    .sort((a, b) =>
      a.createdAt.localeCompare(b.createdAt)
    );
}

/* =========================================================
   CLEAR QUEUE
========================================================= */

export async function clearSyncQueue(): Promise<void> {
  await db.syncQueue.clear();
}

/* =========================================================
   REMOVE FAILED ITEMS
========================================================= */

/**
 * Optional cleanup.
 *
 * Waxaa loogu talagalay kaliya haddii admin/user
 * uu doonayo inuu ka saaro failed queue items.
 */
export async function clearFailedSync(): Promise<void> {
  const failedItems = await db.syncQueue
    .where("status")
    .equals("failed")
    .toArray();

  if (!failedItems.length) {
    return;
  }

  await db.transaction(
    "rw",
    db.syncQueue,
    async () => {
      await Promise.all(
        failedItems
          .filter((item) => item.id !== undefined)
          .map((item) =>
            db.syncQueue.delete(item.id as number)
          )
      );
    }
  );
}
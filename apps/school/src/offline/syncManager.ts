// src/offline/syncManager.ts

import { supabase } from "../lib/supabase";

import {
  getPendingSyncItems,
  recoverStaleSyncItems,
  markSyncCompleted,
  markSyncFailed,
  markSyncing,
} from "./syncQueue";

import type { SyncQueueItem } from "./types";

/* =========================================================
   GLOBAL SYNC STATE
========================================================= */

let syncing = false;
let initialized = false;

let intervalId: ReturnType<typeof setInterval> | null = null;

let onlineHandler: (() => void) | null = null;

/* =========================================================
   STUDENT MUTATION CONSTANTS
========================================================= */

const STUDENT_MUTATION_PREFIX = "__maamulx_student_mutation";

const META_KEYS = new Set([
  STUDENT_MUTATION_PREFIX,
  "__mutation_type",
  "__class_id",
  "__academic_year",
  "__branch_id",
  "__relation_id",
  "__photo_blob",
  "__photo_name",
  "__photo_type",
]);

/* =========================================================
   NETWORK
========================================================= */

function isOnline(): boolean {
  return typeof navigator === "undefined"
    ? true
    : navigator.onLine;
}

/* =========================================================
   SLEEP
========================================================= */

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/* =========================================================
   SYNC STATE
========================================================= */

/**
 * Returns true while offline synchronization is running.
 *
 * Waxaa isticmaali kara:
 *
 * import { isSyncing } from "./offline/syncManager";
 */
export function isSyncing(): boolean {
  return syncing;
}

/* =========================================================
   STUDENT MUTATION DETECTION
========================================================= */

function isStudentMutation(item: SyncQueueItem): boolean {
  return (
    item.entity === "students" &&
    Boolean(item.payload?.[STUDENT_MUTATION_PREFIX])
  );
}

/* =========================================================
   CLEAN STUDENT PAYLOAD
========================================================= */

function cleanStudentPayload(
  payload: Record<string, any>
): Record<string, any> {
  return Object.fromEntries(
    Object.entries(payload).filter(
      ([key]) => !META_KEYS.has(key)
    )
  );
}

/* =========================================================
   GET STUDENT MUTATION
========================================================= */

function getStudentMutation(item: SyncQueueItem) {
  const raw = item.payload || {};

  return {
    type: String(
      raw.__mutation_type || item.operation
    ) as "create" | "update" | "archive",

    studentId: item.recordId,

    schoolId: item.schoolId,

    branchId:
      raw.__branch_id ??
      item.branchId ??
      null,

    classId:
      raw.__class_id ??
      null,

    academicYear:
      raw.__academic_year ??
      null,

    relationId:
      raw.__relation_id ??
      null,

    photoBlob:
      raw.__photo_blob ??
      null,

    photoName:
      raw.__photo_name ??
      "student.jpg",

    photoType:
      raw.__photo_type ??
      "image/jpeg",

    studentPayload:
      cleanStudentPayload(raw),
  };
}

/* =========================================================
   STUDENT PHOTO UPLOAD
========================================================= */

async function uploadStudentPhoto(
  file: Blob,
  schoolId: string,
  studentId: string,
  originalName: string,
  contentType: string
): Promise<string> {
  const extension =
    String(originalName || "student.jpg")
      .split(".")
      .pop()
      ?.toLowerCase() ||
    (
      contentType === "image/png"
        ? "png"
        : contentType === "image/webp"
        ? "webp"
        : "jpg"
    );

  const safeExtension = [
    "jpg",
    "jpeg",
    "png",
    "webp",
  ].includes(extension)
    ? extension
    : "jpg";

  const path =
    `${schoolId}/${studentId}/${Date.now()}.${safeExtension}`;

  const { error } =
    await supabase.storage
      .from("student_img")
      .upload(path, file, {
        cacheControl: "31536000",
        upsert: true,
        contentType:
          contentType || "image/jpeg",
      });

  if (error) {
    throw error;
  }

  const { data } =
    supabase.storage
      .from("student_img")
      .getPublicUrl(path);

  return data.publicUrl;
}

/* =========================================================
   SYNC STUDENT MUTATION
========================================================= */

async function syncStudentMutation(
  item: SyncQueueItem
): Promise<void> {
  const mutation =
    getStudentMutation(item);

  if (!isOnline()) {
    throw new Error("Network is offline.");
  }

  /* =======================================================
     CREATE STUDENT
  ======================================================= */

  if (mutation.type === "create") {
    let payload = {
      ...mutation.studentPayload,

      id: mutation.studentId,

      school_id: mutation.schoolId,

      school_branch_id:
        mutation.studentPayload.school_branch_id ??
        mutation.branchId,
    };

    /* -----------------------------------------------------
       PHOTO
    ----------------------------------------------------- */

    if (
      mutation.photoBlob instanceof Blob
    ) {
      payload.photo_url =
        await uploadStudentPhoto(
          mutation.photoBlob,
          mutation.schoolId,
          mutation.studentId,
          mutation.photoName,
          mutation.photoType
        );
    }

    /* -----------------------------------------------------
       INSERT STUDENT
    ----------------------------------------------------- */

    const {
      error: studentError,
    } = await supabase
      .from("students")
      .insert(payload);

    if (studentError) {
      /*
       * Connection may disappear after Supabase
       * successfully commits the insert.
       *
       * If ID already exists, consider create completed.
       */

      if (
        studentError.code !== "23505"
      ) {
        throw studentError;
      }

      const {
        data: existingStudent,
        error: existingError,
      } = await supabase
        .from("students")
        .select("id")
        .eq("id", mutation.studentId)
        .eq("school_id", mutation.schoolId)
        .maybeSingle();

      if (existingError) {
        throw existingError;
      }

      if (!existingStudent) {
        throw studentError;
      }
    }

    /* -----------------------------------------------------
       STUDENT CLASS RELATION
    ----------------------------------------------------- */

    if (mutation.classId) {
      const relationPayload = {
        student_id:
          mutation.studentId,

        class_id:
          mutation.classId,

        academic_year:
          mutation.academicYear,

        school_branch_id:
          mutation.branchId,

        status: "active",
      };

      const {
        error: relationError,
      } = await supabase
        .from("student_classes")
        .insert(relationPayload);

      /*
       * If relation already exists, continue.
       */

      if (
        relationError &&
        relationError.code !== "23505"
      ) {
        throw relationError;
      }
    }

    return;
  }

  /* =======================================================
     UPDATE STUDENT
  ======================================================= */

  if (mutation.type === "update") {
    let payload = {
      ...mutation.studentPayload,

      school_id:
        mutation.schoolId,
    };

    /* -----------------------------------------------------
       PHOTO
    ----------------------------------------------------- */

    if (
      mutation.photoBlob instanceof Blob
    ) {
      payload.photo_url =
        await uploadStudentPhoto(
          mutation.photoBlob,
          mutation.schoolId,
          mutation.studentId,
          mutation.photoName,
          mutation.photoType
        );
    }

    /*
     * ID should never be updated.
     */

    delete payload.id;

    /* -----------------------------------------------------
       UPDATE STUDENT
    ----------------------------------------------------- */

    const {
      error: studentError,
    } = await supabase
      .from("students")
      .update(payload)
      .eq("id", mutation.studentId)
      .eq("school_id", mutation.schoolId);

    if (studentError) {
      throw studentError;
    }

    /* -----------------------------------------------------
       UPDATE STUDENT CLASS
    ----------------------------------------------------- */

    if (mutation.classId) {
      /* ---------------------------------------------------
         EXISTING RELATION
      --------------------------------------------------- */

      if (mutation.relationId) {
        const {
          error: relationError,
        } = await supabase
          .from("student_classes")
          .update({
            class_id:
              mutation.classId,

            academic_year:
              mutation.academicYear,

            school_branch_id:
              mutation.branchId,

            status: "active",
          })
          .eq(
            "id",
            mutation.relationId
          )
          .eq(
            "student_id",
            mutation.studentId
          );

        if (relationError) {
          throw relationError;
        }
      }

      /* ---------------------------------------------------
         FIND EXISTING ACTIVE RELATION
      --------------------------------------------------- */

      else {
        const {
          data: activeRelation,
          error: findError,
        } = await supabase
          .from("student_classes")
          .select("id")
          .eq(
            "student_id",
            mutation.studentId
          )
          .eq(
            "status",
            "active"
          )
          .limit(1)
          .maybeSingle();

        if (findError) {
          throw findError;
        }

        /* -----------------------------------------------
           UPDATE FOUND RELATION
        ----------------------------------------------- */

        if (activeRelation?.id) {
          const {
            error: relationError,
          } = await supabase
            .from("student_classes")
            .update({
              class_id:
                mutation.classId,

              academic_year:
                mutation.academicYear,

              school_branch_id:
                mutation.branchId,

              status: "active",
            })
            .eq(
              "id",
              activeRelation.id
            )
            .eq(
              "student_id",
              mutation.studentId
            );

          if (relationError) {
            throw relationError;
          }
        }

        /* -----------------------------------------------
           CREATE NEW RELATION
        ----------------------------------------------- */

        else {
          const {
            error: relationError,
          } = await supabase
            .from("student_classes")
            .insert({
              student_id:
                mutation.studentId,

              class_id:
                mutation.classId,

              academic_year:
                mutation.academicYear,

              school_branch_id:
                mutation.branchId,

              status: "active",
            });

          if (
            relationError &&
            relationError.code !== "23505"
          ) {
            throw relationError;
          }
        }
      }
    }

    return;
  }

  /* =======================================================
     ARCHIVE STUDENT
  ======================================================= */

  if (mutation.type === "archive") {
    const {
      error,
    } = await supabase
      .from("students")
      .update({
        status: "inactive",
      })
      .eq(
        "id",
        mutation.studentId
      )
      .eq(
        "school_id",
        mutation.schoolId
      );

    if (error) {
      throw error;
    }
  }
}

/* =========================================================
   SCHOOL SETTINGS
========================================================= */

async function syncSchoolSettings(
  item: SyncQueueItem
): Promise<void> {
  const payload = {
    ...(item.payload || {}),
  };

  delete payload.id;
  delete payload.created_at;
  delete payload.updated_at;
  delete payload.cached_at;

  const {
    error,
  } = await supabase
    .from("school_settings")
    .upsert(
      {
        ...payload,
        school_id:
          item.schoolId,
      },
      {
        onConflict: "school_id",
      }
    );

  if (error) {
    throw error;
  }
}

/* =========================================================
   SCHOOLS
========================================================= */

async function syncSchool(
  item: SyncQueueItem
): Promise<void> {
  const payload = {
    ...(item.payload || {}),
  };

  delete payload.cached_at;

  /* -------------------------------------------------------
     CREATE
  ------------------------------------------------------- */

  if (
    item.operation === "create"
  ) {
    const {
      error,
    } = await supabase
      .from("schools")
      .insert({
        ...payload,
        id: item.recordId,
      });

    if (
      error &&
      error.code !== "23505"
    ) {
      throw error;
    }

    return;
  }

  /* -------------------------------------------------------
     UPDATE
  ------------------------------------------------------- */

  if (
    item.operation === "update"
  ) {
    delete payload.id;

    const {
      error,
    } = await supabase
      .from("schools")
      .update(payload)
      .eq(
        "id",
        item.recordId
      );

    if (error) {
      throw error;
    }

    return;
  }

  /* -------------------------------------------------------
     DELETE
  ------------------------------------------------------- */

  const {
    error,
  } = await supabase
    .from("schools")
    .delete()
    .eq(
      "id",
      item.recordId
    );

  if (error) {
    throw error;
  }
}

/* =========================================================
   GENERIC SYNC
========================================================= */

async function syncGeneric(
  item: SyncQueueItem
): Promise<void> {
  const payload = {
    ...(item.payload || {}),
  };

  delete payload.cached_at;
  delete payload.updated_at;

  /* -------------------------------------------------------
     CREATE
  ------------------------------------------------------- */

  if (
    item.operation === "create"
  ) {
    const {
      error,
    } = await supabase
      .from(item.entity)
      .insert({
        ...payload,
        id:
          payload.id ??
          item.recordId,
      });

    /*
     * Duplicate ID means it may already
     * have been synced successfully.
     */

    if (
      error &&
      error.code !== "23505"
    ) {
      throw error;
    }

    return;
  }

  /* -------------------------------------------------------
     UPDATE
  ------------------------------------------------------- */

  if (
    item.operation === "update"
  ) {
    delete payload.id;

    const {
      error,
    } = await supabase
      .from(item.entity)
      .update(payload)
      .eq(
        "id",
        item.recordId
      );

    if (error) {
      throw error;
    }

    return;
  }

  /* -------------------------------------------------------
     DELETE
  ------------------------------------------------------- */

  const {
    error,
  } = await supabase
    .from(item.entity)
    .delete()
    .eq(
      "id",
      item.recordId
    );

  if (error) {
    throw error;
  }
}

/* =========================================================
   SYNC SINGLE ITEM
========================================================= */

async function syncSingleItem(
  item: SyncQueueItem
): Promise<void> {
  /* -------------------------------------------------------
     STUDENTS
  ------------------------------------------------------- */

  if (isStudentMutation(item)) {
    await syncStudentMutation(item);
    return;
  }

  /* -------------------------------------------------------
     SCHOOL SETTINGS
  ------------------------------------------------------- */

  if (
    item.entity ===
    "school_settings"
  ) {
    await syncSchoolSettings(item);
    return;
  }

  /* -------------------------------------------------------
     SCHOOLS
  ------------------------------------------------------- */

  if (
    item.entity === "schools"
  ) {
    await syncSchool(item);
    return;
  }

  /* -------------------------------------------------------
     GENERIC
  ------------------------------------------------------- */

  await syncGeneric(item);
}

/* =========================================================
   MAIN OFFLINE SYNC
========================================================= */

export async function syncOfflineData() {
  /*
   * Do not start multiple sync operations.
   */

  if (
    syncing ||
    !isOnline()
  ) {
    return {
      synced: 0,
      failed: 0,
      remaining: 0,
    };
  }

  syncing = true;

  let synced = 0;
  let failed = 0;

  try {
    /* -----------------------------------------------------
       RECOVER STALE ITEMS
    ----------------------------------------------------- */

    await recoverStaleSyncItems();

    /* -----------------------------------------------------
       GET PENDING ITEMS
    ----------------------------------------------------- */

    const items =
      await getPendingSyncItems();

    /* -----------------------------------------------------
       PROCESS QUEUE
    ----------------------------------------------------- */

    for (const item of items) {
      /*
       * Internet disappeared.
       */

      if (!isOnline()) {
        break;
      }

      /*
       * Queue item without ID cannot be processed.
       */

      if (item.id == null) {
        continue;
      }

      /* ---------------------------------------------------
         MARK SYNCING
      --------------------------------------------------- */

      await markSyncing(
        item.id
      );

      try {
        /* -------------------------------------------------
           SYNC
        ------------------------------------------------- */

        await syncSingleItem(item);

        /* -------------------------------------------------
           REMOVE FROM QUEUE
        ------------------------------------------------- */

        await markSyncCompleted(
          item.id
        );

        synced += 1;
      } catch (error) {
        failed += 1;

        /* -----------------------------------------------
           SAVE ERROR
        ----------------------------------------------- */

        await markSyncFailed(
          item.id,
          error instanceof Error
            ? error.message
            : String(error)
        );

        /*
         * Continue processing other queue items.
         *
         * Queue order remains preserved because
         * getPendingSyncItems() returns items ordered
         * by creation time.
         */

        continue;
      }
    }

    /* -----------------------------------------------------
       REMAINING
    ----------------------------------------------------- */

    const remaining =
      (
        await getPendingSyncItems()
      ).length;

    return {
      synced,
      failed,
      remaining,
    };
  } finally {
    syncing = false;
  }
}

/* =========================================================
   SYNC WITH RETRY
========================================================= */

export async function syncWithRetry(
  maxRetries = 3
) {
  let lastResult = {
    synced: 0,
    failed: 0,
    remaining: 0,
  };

  for (
    let attempt = 0;
    attempt < maxRetries;
    attempt += 1
  ) {
    /* -----------------------------------------------------
       OFFLINE
    ----------------------------------------------------- */

    if (!isOnline()) {
      return lastResult;
    }

    /* -----------------------------------------------------
       SYNC
    ----------------------------------------------------- */

    lastResult =
      await syncOfflineData();

    /* -----------------------------------------------------
       COMPLETE
    ----------------------------------------------------- */

    if (
      lastResult.remaining === 0 ||
      !isOnline()
    ) {
      return lastResult;
    }

    /* -----------------------------------------------------
       WAIT BEFORE NEXT RETRY
    ----------------------------------------------------- */

    if (
      attempt < maxRetries - 1
    ) {
      await sleep(
        1000 * 2 ** attempt
      );
    }
  }

  return lastResult;
}

/* =========================================================
   INITIALIZE AUTOMATIC SYNC
========================================================= */

export function initializeOfflineSync(): void {
  /*
   * Browser only.
   */

  if (
    initialized ||
    typeof window === "undefined"
  ) {
    return;
  }

  initialized = true;

  /* -------------------------------------------------------
     INITIAL SYNC
  ------------------------------------------------------- */

  void syncWithRetry();

  /* -------------------------------------------------------
     INTERNET RETURNS
  ------------------------------------------------------- */

  onlineHandler = () => {
    void syncWithRetry();
  };

  window.addEventListener(
    "online",
    onlineHandler
  );

  /* -------------------------------------------------------
     PERIODIC SYNC
  ------------------------------------------------------- */

  intervalId =
    setInterval(() => {
      if (isOnline()) {
        void syncWithRetry();
      }
    }, 60_000);
}

/* =========================================================
   STOP AUTOMATIC SYNC
========================================================= */

export function stopOfflineSync(): void {
  /* -------------------------------------------------------
     REMOVE ONLINE LISTENER
  ------------------------------------------------------- */

  if (
    typeof window !== "undefined" &&
    onlineHandler
  ) {
    window.removeEventListener(
      "online",
      onlineHandler
    );
  }

  /* -------------------------------------------------------
     CLEAR INTERVAL
  ------------------------------------------------------- */

  if (intervalId) {
    clearInterval(
      intervalId
    );

    intervalId = null;
  }

  /* -------------------------------------------------------
     RESET
  ------------------------------------------------------- */

  onlineHandler = null;

  initialized = false;
}

/* =========================================================
   MANUAL SYNC
========================================================= */

export async function syncNow() {
  return syncOfflineData();
}

/* =========================================================
   MANUAL SYNC WITH RETRY
========================================================= */

export async function syncNowWithRetry(
  maxRetries = 3
) {
  return syncWithRetry(
    maxRetries
  );
}

/* =========================================================
   DEFAULT EXPORT
========================================================= */

export default {
  syncOfflineData,
  syncWithRetry,
  initializeOfflineSync,
  stopOfflineSync,
  syncNow,
  syncNowWithRetry,
  isSyncing,
};
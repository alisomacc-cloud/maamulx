import { supabase } from "../lib/supabase";
import { db } from "./db";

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

    classId: raw.__class_id ?? null,
    academicYear: raw.__academic_year ?? null,
    relationId: raw.__relation_id ?? null,
    photoBlob: raw.__photo_blob ?? null,
    photoName: raw.__photo_name ?? "student.jpg",
    photoType: raw.__photo_type ?? "image/jpeg",

    studentPayload: cleanStudentPayload(raw),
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

  const { error } = await supabase.storage
    .from("student_img")
    .upload(path, file, {
      cacheControl: "31536000",
      upsert: true,
      contentType: contentType || "image/jpeg",
    });

  if (error) throw error;

  const { data } = supabase.storage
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
  const mutation = getStudentMutation(item);

  if (!isOnline()) {
    throw new Error("Network is offline.");
  }

  /* =======================================================
     CREATE STUDENT
  ======================================================= */

  if (mutation.type === "create") {
    const payload: any = {
      ...mutation.studentPayload,
      id: mutation.studentId,
      school_id: mutation.schoolId,

      school_branch_id:
        mutation.studentPayload.school_branch_id ??
        mutation.branchId,
    };

    if (mutation.photoBlob instanceof Blob) {
      payload.photo_url = await uploadStudentPhoto(
        mutation.photoBlob,
        mutation.schoolId,
        mutation.studentId,
        mutation.photoName,
        mutation.photoType
      );
    }

    const { error: studentError } = await supabase
      .from("students")
      .insert(payload);

    if (studentError) {
      if (studentError.code !== "23505") {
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

      if (existingError) throw existingError;
      if (!existingStudent) throw studentError;
    }

    /* STUDENT CLASS RELATION */

    if (mutation.classId) {
      const relationPayload = {
        student_id: mutation.studentId,
        class_id: mutation.classId,
        academic_year: mutation.academicYear,
        school_branch_id: mutation.branchId,
        status: "active",
      };

      const { error: relationError } = await supabase
        .from("student_classes")
        .insert(relationPayload);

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
    const payload: any = {
      ...mutation.studentPayload,
      school_id: mutation.schoolId,
    };

    if (mutation.photoBlob instanceof Blob) {
      payload.photo_url = await uploadStudentPhoto(
        mutation.photoBlob,
        mutation.schoolId,
        mutation.studentId,
        mutation.photoName,
        mutation.photoType
      );
    }

    delete payload.id;

    const { error: studentError } = await supabase
      .from("students")
      .update(payload)
      .eq("id", mutation.studentId)
      .eq("school_id", mutation.schoolId);

    if (studentError) throw studentError;

    /* UPDATE STUDENT CLASS */

    if (mutation.classId) {
      if (mutation.relationId) {
        const { error: relationError } = await supabase
          .from("student_classes")
          .update({
            class_id: mutation.classId,
            academic_year: mutation.academicYear,
            school_branch_id: mutation.branchId,
            status: "active",
          })
          .eq("id", mutation.relationId)
          .eq("student_id", mutation.studentId);

        if (relationError) throw relationError;
      } else {
        const {
          data: activeRelation,
          error: findError,
        } = await supabase
          .from("student_classes")
          .select("id")
          .eq("student_id", mutation.studentId)
          .eq("status", "active")
          .limit(1)
          .maybeSingle();

        if (findError) throw findError;

        if (activeRelation?.id) {
          const { error: relationError } = await supabase
            .from("student_classes")
            .update({
              class_id: mutation.classId,
              academic_year: mutation.academicYear,
              school_branch_id: mutation.branchId,
              status: "active",
            })
            .eq("id", activeRelation.id)
            .eq("student_id", mutation.studentId);

          if (relationError) throw relationError;
        } else {
          const { error: relationError } = await supabase
            .from("student_classes")
            .insert({
              student_id: mutation.studentId,
              class_id: mutation.classId,
              academic_year: mutation.academicYear,
              school_branch_id: mutation.branchId,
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
    const { error } = await supabase
      .from("students")
      .update({ status: "inactive" })
      .eq("id", mutation.studentId)
      .eq("school_id", mutation.schoolId);

    if (error) throw error;
  }
}

/* =========================================================
   SCHOOL SETTINGS
========================================================= */

async function syncSchoolSettings(
  item: SyncQueueItem
): Promise<void> {
  const payload: any = { ...(item.payload || {}) };

  delete payload.id;
  delete payload.created_at;
  delete payload.updated_at;
  delete payload.cached_at;

  const { error } = await supabase
    .from("school_settings")
    .upsert(
      {
        ...payload,
        school_id: item.schoolId,
      },
      { onConflict: "school_id" }
    );

  if (error) throw error;
}

/* =========================================================
   SCHOOLS
========================================================= */

async function syncSchool(
  item: SyncQueueItem
): Promise<void> {
  const payload: any = { ...(item.payload || {}) };

  delete payload.cached_at;

  if (item.operation === "create") {
    const { error } = await supabase
      .from("schools")
      .insert({
        ...payload,
        id: item.recordId,
      });

    if (error && error.code !== "23505") {
      throw error;
    }

    return;
  }

  if (item.operation === "update") {
    delete payload.id;

    const { error } = await supabase
      .from("schools")
      .update(payload)
      .eq("id", item.recordId);

    if (error) throw error;
    return;
  }

  const { error } = await supabase
    .from("schools")
    .delete()
    .eq("id", item.recordId);

  if (error) throw error;
}

/* =========================================================
   EXAM MUTATION
========================================================= */

async function syncExamMutation(
  item: SyncQueueItem
): Promise<void> {
  const payload: any = { ...(item.payload || {}) };

  delete payload.cached_at;
  delete payload.updated_at;

  if (item.operation === "create") {
    const { error } = await supabase
      .from("exams")
      .insert({
        ...payload,
        id: item.recordId,
        school_id: item.schoolId,
      });

    if (error) {
      if (error.code !== "23505") throw error;

      const {
        data,
        error: lookupError,
      } = await supabase
        .from("exams")
        .select("id")
        .eq("id", item.recordId)
        .eq("school_id", item.schoolId)
        .maybeSingle();

      if (lookupError) throw lookupError;
      if (!data) throw error;
    }

    return;
  }

  let query: any;

  if (item.operation === "update") {
    delete payload.id;

    query = supabase
      .from("exams")
      .update(payload)
      .eq("id", item.recordId)
      .eq("school_id", item.schoolId);
  } else {
    query = supabase
      .from("exams")
      .delete()
      .eq("id", item.recordId)
      .eq("school_id", item.schoolId);
  }

  // Manager mutations stay inside the manager's assigned branch.
  if (item.branchId) {
    query = query.eq("school_branch_id", item.branchId);
  }

  const { error } = await query;

  if (error) throw error;
}

/* =========================================================
   EXAM PAPER FILE UPLOAD
========================================================= */

async function syncExamPaperUpload(
  item: SyncQueueItem
): Promise<void> {
  const raw: any = { ...(item.payload || {}) };

  const file = raw._offline_file_blob;
  const bucket = String(
    raw._offline_bucket || "exam-papers"
  );

  const contentType = String(
    raw._offline_file_type || "application/octet-stream"
  );

  if (!(file instanceof Blob)) {
    throw new Error(
      "Offline exam paper file is missing from the local queue."
    );
  }

  if (!isOnline()) {
    throw new Error("Network is offline.");
  }

  delete raw._offline_file_blob;
  delete raw._offline_file_type;
  delete raw._offline_bucket;
  delete raw.cached_at;

  const filePath = String(raw.file_path || "");

  if (!filePath) {
    throw new Error("Exam paper storage path is missing.");
  }

  // upsert makes retries safe if Storage succeeded before the connection dropped.
  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      upsert: true,
      contentType,
      cacheControl: "3600",
    });

  if (uploadError) throw uploadError;

  const { error: insertError } = await supabase
    .from("exam_papers")
    .insert({
      ...raw,
      id: item.recordId,
    });

  if (insertError) {
    if (insertError.code !== "23505") {
      throw insertError;
    }

    const {
      data: existing,
      error: lookupError,
    } = await supabase
      .from("exam_papers")
      .select("id")
      .eq("id", item.recordId)
      .maybeSingle();

    if (lookupError) throw lookupError;
    if (!existing) throw insertError;
  }

  await db.examPapers.update(item.recordId, {
    _offline_pending: false,
    cached_at: new Date().toISOString(),
  });
}

/* =========================================================
   GENERIC SYNC
========================================================= */

async function syncGeneric(
  item: SyncQueueItem
): Promise<void> {
  const payload: any = { ...(item.payload || {}) };

  delete payload.cached_at;
  delete payload.updated_at;

  if (item.operation === "create") {
    const { error } = await supabase
      .from(item.entity)
      .insert({
        ...payload,
        id: payload.id ?? item.recordId,
      });

    if (error && error.code !== "23505") {
      throw error;
    }

    return;
  }

  if (item.operation === "update") {
    delete payload.id;

    const { error } = await supabase
      .from(item.entity)
      .update(payload)
      .eq("id", item.recordId);

    if (error) throw error;
    return;
  }

  const { error } = await supabase
    .from(item.entity)
    .delete()
    .eq("id", item.recordId);

  if (error) throw error;
}

/* =========================================================
   SYNC SINGLE ITEM
========================================================= */

async function syncSingleItem(
  item: SyncQueueItem
): Promise<void> {
  /* STUDENTS */

  if (isStudentMutation(item)) {
    await syncStudentMutation(item);
    return;
  }

  /* SCHOOL SETTINGS */

  if (item.entity === "school_settings") {
    await syncSchoolSettings(item);
    return;
  }

  /* SCHOOLS */

  if (item.entity === "schools") {
    await syncSchool(item);
    return;
  }

  /* EXAMS */

  if (item.entity === "exams") {
    await syncExamMutation(item);
    return;
  }

  /* EXAM PAPER FILE UPLOAD */

  if (
    item.entity === "exam_papers" &&
    item.operation === "create" &&
    item.payload?._offline_file_blob
  ) {
    await syncExamPaperUpload(item);
    return;
  }

  /* GENERIC */

  await syncGeneric(item);
}

/* =========================================================
   MAIN OFFLINE SYNC
========================================================= */

export async function syncOfflineData() {
  if (syncing || !isOnline()) {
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
    await recoverStaleSyncItems();

    const items = await getPendingSyncItems();

    for (const item of items) {
      if (!isOnline()) break;

      if (item.id == null) continue;

      await markSyncing(item.id);

      try {
        await syncSingleItem(item);

        await markSyncCompleted(item.id);

        synced += 1;
      } catch (error) {
        failed += 1;

        await markSyncFailed(
          item.id,
          error instanceof Error
            ? error.message
            : String(error)
        );

        continue;
      }
    }

    const remaining = (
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
    if (!isOnline()) {
      return lastResult;
    }

    lastResult = await syncOfflineData();

    if (
      lastResult.remaining === 0 ||
      !isOnline()
    ) {
      return lastResult;
    }

    if (attempt < maxRetries - 1) {
      await sleep(1000 * 2 ** attempt);
    }
  }

  return lastResult;
}

/* =========================================================
   INITIALIZE AUTOMATIC SYNC
========================================================= */

export function initializeOfflineSync(): void {
  if (
    initialized ||
    typeof window === "undefined"
  ) {
    return;
  }

  initialized = true;

  void syncWithRetry();

  onlineHandler = () => {
    void syncWithRetry();
  };

  window.addEventListener(
    "online",
    onlineHandler
  );

  intervalId = setInterval(() => {
    if (isOnline()) {
      void syncWithRetry();
    }
  }, 60_000);
}

/* =========================================================
   STOP AUTOMATIC SYNC
========================================================= */

export function stopOfflineSync(): void {
  if (
    typeof window !== "undefined" &&
    onlineHandler
  ) {
    window.removeEventListener(
      "online",
      onlineHandler
    );
  }

  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }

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
  return syncWithRetry(maxRetries);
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
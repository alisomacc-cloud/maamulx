// src/services/studentService.ts

import {
  createStudentOffline,
  updateStudentOffline,
  deleteStudentOffline,
  getOfflineStudents,
} from "../offline/offlineData";

import { supabase } from "../lib/supabase";


export async function getStudents(
  schoolId: string,
  branchId?: string
) {

  if (
    !navigator.onLine
  ) {

    return getOfflineStudents(
      schoolId,
      branchId
    );

  }


  const {
    data,
    error,
  } =
    await supabase
      .from("students")
      .select("*")
      .eq(
        "school_id",
        schoolId
      );


  if (error) {
    throw error;
  }


  /*
   * Cache data locally.
   *
   * We will add this next.
   */


  return data;

}
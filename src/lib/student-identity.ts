import "server-only";
import { createClient } from "@/lib/supabase/server";
import {
  canClaimCoupons,
  resolveStudentStatus,
  type StudentStatus,
} from "@/lib/student-status";

export type StudentIdentity = {
  userId: string;
  role: string | null;
  profileStatus: StudentStatus;
  status: StudentStatus;
  awaitingSync: boolean;
  canClaim: boolean;
  universityId: string;
  latest: {
    id: string;
    status: string;
    reviewNote: string;
    createdAt: string;
    universityId: string;
    studentIdNumber: string;
    note: string;
    documentPath: string;
  } | null;
};

export async function loadStudentIdentity(userId: string): Promise<StudentIdentity | null> {
  if (!userId) return null;
  const supabase = await createClient();
  const [{ data: profile }, { data: latest }] = await Promise.all([
    supabase
      .from("profiles")
      .select("role, student_status, university_id")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("student_verifications")
      .select("id, status, review_note, created_at, university_id, student_id_number, note, document_path")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const profileStatus = (profile?.student_status ?? "unverified") as StudentStatus;
  return {
    userId,
    role: profile?.role ?? null,
    profileStatus,
    status: resolveStudentStatus(profile?.student_status, latest?.status),
    awaitingSync: latest?.status === "verified" && profile?.student_status !== "verified",
    canClaim: canClaimCoupons(profile?.student_status),
    universityId: profile?.university_id ?? latest?.university_id ?? "",
    latest: latest
      ? {
          id: latest.id,
          status: latest.status,
          reviewNote: latest.review_note ?? "",
          createdAt: latest.created_at ?? "",
          universityId: latest.university_id ?? "",
          studentIdNumber: latest.student_id_number ?? "",
          note: latest.note ?? "",
          documentPath: latest.document_path ?? "",
        }
      : null,
  };
}

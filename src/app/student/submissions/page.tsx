import { SubmissionList } from "@/components/student/SubmissionList";
import { formatStudentTime } from "@/lib/student-format";
import { createClient } from "@/lib/supabase/server";

export default async function MySubmissionsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data } = user
    ? await supabase
        .from("campus_resource_submissions")
        .select("id, name_zh, name_en, provider_name, status, created_at, review_note")
        .eq("submitter_id", user.id)
        .order("created_at", { ascending: false })
    : { data: [] };

  return (
    <SubmissionList
      rows={(data ?? []).map((row) => ({
        id: row.id,
        name: row.name_zh,
        nameEn: row.name_en ?? "",
        provider: row.provider_name ?? "",
        status: row.status,
        createdAt: formatStudentTime(row.created_at),
        note: row.status === "revision_required" || row.status === "rejected" ? row.review_note ?? "" : "",
      }))}
    />
  );
}

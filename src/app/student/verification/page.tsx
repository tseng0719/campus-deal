import { VerificationPanel } from "@/components/student/VerificationPanel";
import { DUAL_TAIPEI_REGIONS } from "@/lib/data/universities";
import { getRequestLocale } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { verificationBucket } from "@/lib/roles";
import { formatStudentTime } from "@/lib/student-format";
import { loadStudentIdentity } from "@/lib/student-identity";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function StudentVerificationPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/student/verification");
  const locale = await getRequestLocale();

  const [identity, { data: schools }] = await Promise.all([
    loadStudentIdentity(user.id),
    supabase
      .from("universities")
      .select("id, name_zh, name_en")
      .eq("is_active", true)
      .in("region", [...DUAL_TAIPEI_REGIONS])
      .order("name_zh"),
  ]);

  let proofUrl = "";
  if (identity?.latest?.documentPath) {
    const signed = await supabase.storage
      .from(verificationBucket(identity.latest.documentPath))
      .createSignedUrl(identity.latest.documentPath, 3600);
    proofUrl = signed.data?.signedUrl ?? "";
  }

  return (
    <VerificationPanel
      status={identity?.status ?? "unverified"}
      awaitingSync={Boolean(identity?.awaitingSync)}
      canClaim={Boolean(identity?.canClaim)}
      reviewNote={presentText(locale, identity?.latest?.reviewNote ?? "")}
      submittedAt={formatStudentTime(identity?.latest?.createdAt)}
      proofUrl={proofUrl}
      universityId={identity?.latest?.universityId || identity?.universityId || ""}
      schools={(schools ?? []).map((school) => ({
        id: school.id,
        nameZh: school.name_zh,
        nameEn: school.name_en,
      }))}
      studentIdNumber={identity?.latest?.studentIdNumber ?? ""}
      note={identity?.latest?.note ?? ""}
      hasDocument={Boolean(identity?.latest?.documentPath)}
    />
  );
}

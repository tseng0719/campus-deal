import { StudentRegisterForm } from "@/components/auth/StudentRegisterForm";
import { fetchUniversities } from "@/lib/data/universities";
import { getRequestLocale, tx } from "@/lib/i18n/server";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: tx(locale, "學生註冊", "Student sign-up") };
}

export default async function StudentRegisterPage() {
  const universities = await fetchUniversities();

  return (
    <StudentRegisterForm
      universities={universities.map((u) => ({
        id: u.id,
        nameZh: u.nameZh,
        nameEn: u.nameEn,
        region: u.region || u.city,
      }))}
    />
  );
}

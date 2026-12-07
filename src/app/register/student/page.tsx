import { StudentRegisterForm } from "@/components/auth/StudentRegisterForm";
import { fetchUniversities } from "@/lib/data/universities";

export const metadata = {
  title: "Student sign-up / 學生註冊",
};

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

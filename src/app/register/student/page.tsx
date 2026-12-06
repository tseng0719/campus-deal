import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { UniversitySelect } from "@/components/ui/UniversitySelect";
import { signUpStudent } from "@/app/auth/actions";
import { fetchUniversities } from "@/lib/data/universities";

export const metadata = {
  title: "學生註冊",
};

export default async function StudentRegisterPage() {
  const universities = await fetchUniversities();

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <p className="font-serif text-sm tracking-[0.14em] text-brand-teal">
        STUDENT
      </p>
      <h1 className="mt-2 font-serif text-3xl text-brand-deep">註冊學生會員</h1>
      <p className="mt-3 text-sm leading-7 text-brand-deep/65">
        建立帳號後，還需完成學生身分驗證，通過後才能領取平台合作優惠券。
      </p>

      <AuthForm action={signUpStudent} submitLabel="建立學生帳號">
        <label className="block text-sm">
          顯示名稱
          <input
            name="display_name"
            required
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          />
        </label>
        <label className="block text-sm">
          電子郵件
          <input
            name="email"
            type="email"
            required
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          />
        </label>
        <UniversitySelect
          universities={universities.map((u) => ({
            id: u.id,
            nameZh: u.nameZh,
            region: u.region || u.city,
          }))}
          required
        />
        <label className="block text-sm">
          密碼
          <input
            name="password"
            type="password"
            required
            minLength={6}
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          />
        </label>
      </AuthForm>

      <p className="mt-6 text-sm text-brand-deep/65">
        已有帳號？
        <Link href="/login" className="ml-2 text-brand-teal">
          前往登入
        </Link>
      </p>
    </div>
  );
}

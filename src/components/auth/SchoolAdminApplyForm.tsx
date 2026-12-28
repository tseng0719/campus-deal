"use client";

import { applySchoolAdmin } from "@/app/auth/actions";
import { AuthForm } from "@/components/auth/AuthForm";
import { Button } from "@/components/ui/Button";
import { UniversitySelect } from "@/components/ui/UniversitySelect";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import { isAdminRole, portalHome } from "@/lib/roles";

export function SchoolAdminApplyForm({
  signedIn,
  role,
  displayName,
  universityId,
  email,
  application,
  universities,
}: {
  signedIn: boolean;
  role: string;
  displayName: string;
  universityId: string;
  email: string;
  application: { status: string; reviewNote: string; school: string } | null;
  universities: { id: string; nameZh: string; nameEn: string; region: string }[];
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const pending = application?.status === "pending";

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="p-2 md:p-4">
        <p className="font-serif text-sm tracking-[0.18em] text-brand-teal">SCHOOL ADMIN</p>
        <h1 className="mt-2 font-serif text-3xl text-brand-deep">{en ? "Apply as a school admin" : "學校管理員申請"}</h1>
        <p className="mt-3 text-sm leading-7 text-brand-deep/65">
          {en
            ? "School staff or authorized student representatives can apply. The platform reviews each application."
            : "校方人員、學生會或校方授權單位可提出申請，由平台最高管理員審核。通過後可管理本校的學生驗證、校級投稿、校園福利與校級特約優惠。"}
        </p>

        {!signedIn ? (
          <div className="mt-8 space-y-4">
            <p className="text-sm text-brand-deep/70">
              {en ? "Sign in with a member account first." : "請先登入會員帳號。還沒有帳號的話，請先註冊一般會員。"}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button href="/login?next=/register/school-admin">{en ? "Log in" : "登入"}</Button>
              <Button href="/register/student" variant="secondary">
                {en ? "Create an account" : "註冊會員"}
              </Button>
            </div>
          </div>
        ) : isAdminRole(role) ? (
          <div className="mt-8">
            <Button href={portalHome(role)}>{en ? "Open admin portal" : "前往管理後台"}</Button>
          </div>
        ) : role !== "student" ? (
          <p className="status-banner mt-8 text-sm">
            {en ? "This account type cannot apply." : "目前的帳號身分不能申請學校管理員。"}
          </p>
        ) : pending ? (
          <p className="status-banner mt-8 text-sm">
            {en ? `Your application for ${presentText(locale, application.school)} is under review.` : `${application.school}的管理員申請審核中。`}
          </p>
        ) : (
          <>
            {application?.status === "rejected" ? (
              <p className="status-banner mt-6 text-sm">
                {en ? "Previous application was rejected: " : "上次申請未通過："}
                {presentText(locale, application.reviewNote)}
              </p>
            ) : null}
            <AuthForm action={applySchoolAdmin} submitLabel={en ? "Submit application" : "提交申請"}>
              <UniversitySelect
                universities={universities}
                defaultValue={universityId}
                required
                label={en ? "School to manage" : "申請管理的學校"}
              />
              <label className="block text-sm">
                {en ? "Full name" : "申請人姓名"}
                <input name="applicant_name" required maxLength={60} defaultValue={displayName} className="field-input" />
              </label>
              <label className="block text-sm">
                {en ? "Unit and title" : "單位與職稱"}
                <input
                  name="unit_title"
                  required
                  maxLength={100}
                  placeholder={en ? "e.g. Student union president" : "例如：學務處課外活動組、學生會會長"}
                  className="field-input"
                />
              </label>
              <label className="block text-sm">
                {en ? "Contact" : "聯絡方式"}
                <input name="contact" required maxLength={120} defaultValue={email} className="field-input" />
              </label>
              <label className="block text-sm">
                {en ? "Notes" : "補充說明"}
                <textarea name="note" rows={3} maxLength={1000} className="field-input" />
              </label>
            </AuthForm>
          </>
        )}
      </div>
    </div>
  );
}

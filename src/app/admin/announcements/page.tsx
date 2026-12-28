import { deleteAnnouncement, saveAnnouncement } from "@/app/admin/actions";
import { DeleteRecordButton } from "@/components/admin/DeleteRecordButton";
import { AdminForm } from "@/components/admin/AdminForm";
import { PhotoField } from "@/components/ui/PhotoField";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { loadPhotos } from "@/lib/content-photos";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/lib/i18n/config";

function Fields({
  row,
  photoUrl = "",
  locale,
}: {
  row?: { id: string; title: string; body: string; title_en?: string | null; body_en?: string | null; is_published: boolean | null };
  photoUrl?: string;
  locale: Locale;
}) {
  return (
    <>
      {row ? <input type="hidden" name="id" value={row.id} /> : null}
      <label className="block text-sm">
        {tx(locale, "標題", "Title")}
        <input name="title" required maxLength={120} defaultValue={row?.title} className="field-input" />
      </label>
      <label className="block text-sm">
        {tx(locale, "內容", "Body")}
        <textarea name="body" rows={4} required maxLength={2000} defaultValue={row?.body} className="field-input" />
      </label>
      <label className="block text-sm">
        {tx(locale, "英文標題", "English title")}
        <input name="title_en" maxLength={120} defaultValue={row?.title_en ?? ""} className="field-input" />
      </label>
      <label className="block text-sm">
        {tx(locale, "英文內容", "English body")}
        <textarea name="body_en" rows={4} maxLength={2000} defaultValue={row?.body_en ?? ""} className="field-input" />
      </label>
      <PhotoField current={photoUrl} label={tx(locale, "公告照片", "Announcement photo")} />
      <label className="inline-flex items-center gap-2 text-sm">
        <input name="is_published" type="checkbox" defaultChecked={row ? Boolean(row.is_published) : true} /> {tx(locale, "公開顯示", "Show publicly")}
      </label>
    </>
  );
}

export default async function AdminAnnouncementsPage() {
  await requireSuperAdminPage("/admin/announcements");
  const locale = await getRequestLocale();
  const supabase = await createClient();
  const [listed, photo] = await Promise.all([
    supabase.from("announcements").select("id, title, body, title_en, body_en, is_published, created_at").order("created_at", { ascending: false }),
    loadPhotos(),
  ]);
  const rows = listed.error
    ? (await supabase.from("announcements").select("id, title, body, is_published, created_at").order("created_at", { ascending: false })).data
    : listed.data;

  return (
    <div className="max-w-xl space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "公告管理", "Announcements")}</h1>
        <p className="mt-2 text-sm text-brand-deep/65">{tx(locale, "最新一則公開公告會顯示在學生會員中心首頁。", "The latest public announcement appears on the student member home page.")}</p>
      </div>
      <AdminForm action={saveAnnouncement} submitLabel={tx(locale, "新增公告", "Add announcement")}>
        <Fields locale={locale} />
      </AdminForm>
      <div>
        {(rows ?? []).map((row) => (
          <details key={row.id} className="border-t border-brand-deep/15 py-3">
            <summary className="cursor-pointer text-brand-deep">
              {presentText(locale, row.title, "title_en" in row ? String(row.title_en ?? "") : "")}{" "}
              <span className="ml-2 text-xs text-brand-deep/55">{row.is_published ? tx(locale, "公開中", "Public") : tx(locale, "未公開", "Hidden")}</span>
              <span className="ml-3 text-sm text-brand-teal">{tx(locale, "編輯", "Edit")}</span>
            </summary>
            <div className="mt-4">
              <AdminForm action={saveAnnouncement} submitLabel={tx(locale, "儲存公告", "Save announcement")}>
                <Fields row={row} photoUrl={photo("announcement", row.id)} locale={locale} />
              </AdminForm>
              <div className="mt-3">
                <DeleteRecordButton
                  action={deleteAnnouncement}
                  id={row.id}
                  confirmText={tx(locale, `確定刪除公告「${row.title}」？`, `Delete the announcement “${presentText(locale, row.title, "title_en" in row ? String(row.title_en ?? "") : "")}”?`)}
                />
              </div>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

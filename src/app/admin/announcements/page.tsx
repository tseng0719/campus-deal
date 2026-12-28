import { deleteAnnouncement, saveAnnouncement } from "@/app/admin/actions";
import { DeleteRecordButton } from "@/components/admin/DeleteRecordButton";
import { AdminForm } from "@/components/admin/AdminForm";
import { PhotoField } from "@/components/ui/PhotoField";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { loadPhotos } from "@/lib/content-photos";
import { createClient } from "@/lib/supabase/server";

function Fields({
  row,
  photoUrl = "",
}: {
  row?: { id: string; title: string; body: string; title_en?: string | null; body_en?: string | null; is_published: boolean | null };
  photoUrl?: string;
}) {
  return (
    <>
      {row ? <input type="hidden" name="id" value={row.id} /> : null}
      <label className="block text-sm">
        標題
        <input name="title" required maxLength={120} defaultValue={row?.title} className="field-input" />
      </label>
      <label className="block text-sm">
        內容
        <textarea name="body" rows={4} required maxLength={2000} defaultValue={row?.body} className="field-input" />
      </label>
      <label className="block text-sm">
        英文標題
        <input name="title_en" maxLength={120} defaultValue={row?.title_en ?? ""} className="field-input" />
      </label>
      <label className="block text-sm">
        英文內容
        <textarea name="body_en" rows={4} maxLength={2000} defaultValue={row?.body_en ?? ""} className="field-input" />
      </label>
      <PhotoField current={photoUrl} label="公告照片" />
      <label className="inline-flex items-center gap-2 text-sm">
        <input name="is_published" type="checkbox" defaultChecked={row ? Boolean(row.is_published) : true} /> 公開顯示
      </label>
    </>
  );
}

export default async function AdminAnnouncementsPage() {
  await requireSuperAdminPage("/admin/announcements");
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
        <h1 className="font-serif text-3xl text-brand-deep">公告管理</h1>
        <p className="mt-2 text-sm text-brand-deep/65">最新一則公開公告會顯示在學生會員中心首頁。</p>
      </div>
      <AdminForm action={saveAnnouncement} submitLabel="新增公告">
        <Fields />
      </AdminForm>
      <div>
        {(rows ?? []).map((row) => (
          <details key={row.id} className="border-t border-brand-deep/15 py-3">
            <summary className="cursor-pointer text-brand-deep">
              {row.title} <span className="ml-2 text-xs text-brand-deep/55">{row.is_published ? "公開中" : "未公開"}</span>
              <span className="ml-3 text-sm text-brand-teal">編輯</span>
            </summary>
            <div className="mt-4">
              <AdminForm action={saveAnnouncement} submitLabel="儲存公告">
                <Fields row={row} photoUrl={photo("announcement", row.id)} />
              </AdminForm>
              <div className="mt-3">
                <DeleteRecordButton
                  action={deleteAnnouncement}
                  id={row.id}
                  confirmText={`確定刪除公告「${row.title}」？`}
                />
              </div>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

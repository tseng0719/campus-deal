import { saveAnnouncement } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { createClient } from "@/lib/supabase/server";

function Fields({ row }: { row?: { id: string; title: string; body: string; is_published: boolean | null } }) {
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
      <label className="inline-flex items-center gap-2 text-sm">
        <input name="is_published" type="checkbox" defaultChecked={row ? Boolean(row.is_published) : true} /> 公開顯示
      </label>
    </>
  );
}

export default async function AdminAnnouncementsPage() {
  await requireSuperAdminPage("/admin/announcements");
  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("announcements")
    .select("id, title, body, is_published, created_at")
    .order("created_at", { ascending: false });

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
            </summary>
            <div className="mt-4">
              <AdminForm action={saveAnnouncement} submitLabel="儲存公告">
                <Fields row={row} />
              </AdminForm>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

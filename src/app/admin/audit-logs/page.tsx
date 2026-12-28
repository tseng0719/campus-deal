import Link from "next/link";
import { redirect } from "next/navigation";
import { parseDateRange } from "@/lib/admin-range";
import { getAdminScope } from "@/lib/admin-scope";
import { portalHome } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

export default async function AdminAuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const scope = await getAdminScope();
  if (!scope) redirect("/login?next=/admin/audit-logs");
  const params = await searchParams;
  const range = parseDateRange(params.from, params.to);
  const supabase = await createClient();
  let query = supabase
    .from("audit_logs")
    .select("id, actor_id, action, entity_type, entity_id, meta, created_at")
    .gte("created_at", range.fromIso)
    .lte("created_at", range.toIso)
    .order("created_at", { ascending: false })
    .limit(120);
  if (scope.universityId) query = query.eq("actor_id", scope.userId);
  const { data: rows } = await query;

  const actorIds = [...new Set((rows ?? []).map((row) => row.actor_id).filter(Boolean))];
  const { data: actors } = actorIds.length
    ? await supabase.from("profiles").select("id, display_name").in("id", actorIds)
    : { data: [] };
  const names = new Map((actors ?? []).map((row) => [row.id, row.display_name]));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-brand-deep">{scope.universityId ? "我的操作紀錄" : "系統管理紀錄"}</h1>
          <p className="mt-2 text-sm text-brand-deep/65">
            {range.from} 至 {range.to} 的後台操作
          </p>
        </div>
        <Link
          href={`${portalHome(scope.role)}/export?kind=audit&from=${range.from}&to=${range.to}`}
          className="border border-brand-deep/25 px-3 py-2 text-sm text-brand-deep"
        >
          匯出 CSV
        </Link>
      </div>

      <form className="mt-6 flex flex-wrap items-end gap-3" method="get">
        <label className="text-sm">
          開始日
          <input type="date" name="from" defaultValue={range.from} className="mt-1 block border border-brand-deep/20 bg-white px-3 py-2" />
        </label>
        <label className="text-sm">
          結束日
          <input type="date" name="to" defaultValue={range.to} className="mt-1 block border border-brand-deep/20 bg-white px-3 py-2" />
        </label>
        <button type="submit" className="bg-brand-deep px-4 py-2 text-sm text-brand-cream">
          套用區間
        </button>
      </form>

      <ul className="mt-8 space-y-3 text-sm text-brand-deep/80">
        {(rows ?? []).map((row) => (
          <li key={row.id} className="border-t border-brand-deep/15 pt-3">
            <p>
              {row.created_at?.slice(0, 19).replace("T", " ")} · {names.get(row.actor_id) || "管理員"} · {row.action}
            </p>
            <p className="mt-1 text-brand-deep/55">
              {row.entity_type} {row.entity_id}
            </p>
            {row.meta && typeof row.meta === "object" && ("before" in row.meta || "after" in row.meta) ? (
              <div className="mt-2 grid gap-2 text-xs sm:grid-cols-2">
                <pre className="whitespace-pre-wrap break-words bg-brand-cream px-2 py-2">
                  修改前：{JSON.stringify((row.meta as { before?: unknown }).before ?? null, null, 2)}
                </pre>
                <pre className="whitespace-pre-wrap break-words bg-brand-mint/40 px-2 py-2">
                  修改後：{JSON.stringify((row.meta as { after?: unknown }).after ?? null, null, 2)}
                </pre>
              </div>
            ) : row.meta ? (
              <p className="mt-1 text-xs text-brand-deep/55">{JSON.stringify(row.meta)}</p>
            ) : null}
          </li>
        ))}
        {!rows?.length ? <li className="pt-4 text-brand-deep/55">這個區間還沒有操作紀錄。</li> : null}
      </ul>
    </div>
  );
}

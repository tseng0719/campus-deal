import { NextResponse } from "next/server";
import { loadAdminDashboard } from "@/lib/admin-dashboard";
import { parseDateRange, toCsv } from "@/lib/admin-range";
import { getAdminScope } from "@/lib/admin-scope";
import { dealTypeOf } from "@/lib/offers/deal-type";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const scope = await getAdminScope();
  if (!scope) {
    return NextResponse.json({ error: "需要管理員權限" }, { status: 403 });
  }

  const url = new URL(request.url);
  const kind = url.searchParams.get("kind") || "dashboard";
  const range = parseDateRange(url.searchParams.get("from") ?? undefined, url.searchParams.get("to") ?? undefined);
  const supabase = await createClient();
  const schoolId = scope.universityId;

  let csv = "";
  const filename = `campus-deal-${kind}-${range.from}-${range.to}.csv`;

  if (kind === "dashboard") {
    const data = await loadAdminDashboard(scope, range);
    csv = toCsv([
      ["kpi", "value", "formula"],
      ...data.kpis.map((kpi) => [kpi.labelZh, kpi.value, kpi.formulaZh]),
      [],
      ["category", "count"],
      ...data.bar.map((row) => [row.name, row.value]),
      [],
      ["status", "count"],
      ...data.pie.map((row) => [row.name, row.value]),
      [],
      ["date", "count"],
      ...data.line.map((row) => [row.date, row.value]),
    ]);
  } else if (kind === "submissions") {
    let query = supabase
      .from("campus_resource_submissions")
      .select("id, name_zh, status, info_scope, provider_name, created_at, university_id")
      .gte("created_at", range.fromIso)
      .lte("created_at", range.toIso)
      .order("created_at", { ascending: false });
    if (schoolId) query = query.eq("university_id", schoolId).eq("info_scope", "campus");
    else query = query.eq("info_scope", "nationwide");
    const { data } = await query;
    csv = toCsv([
      ["id", "name", "status", "scope", "provider", "created_at"],
      ...(data ?? []).map((row) => [row.id, row.name_zh, row.status, row.info_scope, row.provider_name, row.created_at]),
    ]);
  } else if (kind === "audit") {
    let query = supabase
      .from("audit_logs")
      .select("id, actor_id, action, entity_type, entity_id, created_at")
      .gte("created_at", range.fromIso)
      .lte("created_at", range.toIso)
      .order("created_at", { ascending: false })
      .limit(500);
    if (schoolId) query = query.eq("actor_id", scope.userId);
    const { data } = await query;
    csv = toCsv([
      ["id", "actor_id", "action", "entity_type", "entity_id", "created_at"],
      ...(data ?? []).map((row) => [row.id, row.actor_id, row.action, row.entity_type, row.entity_id, row.created_at]),
    ]);
  } else if (kind === "offers") {
    if (schoolId) return NextResponse.json({ error: "只有最高管理員可以匯出全站優惠" }, { status: 403 });
    const { data } = await supabase.from("offers").select("*").order("created_at", { ascending: false });
    csv = toCsv([
      ["id", "title", "status", "deal_type", "claim_count", "created_at"],
      ...(data ?? []).map((row) => [
        row.id,
        row.title,
        row.status,
        dealTypeOf(row.source_type, row.deal_type),
        row.claim_count,
        row.created_at,
      ]),
    ]);
  } else {
    return NextResponse.json({ error: "不支援的匯出類型" }, { status: 400 });
  }

  return new NextResponse(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

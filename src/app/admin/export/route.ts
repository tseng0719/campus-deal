import { NextResponse } from "next/server";
import { loadAdminDashboard } from "@/lib/admin-dashboard";
import { parseDateRange, toCsv } from "@/lib/admin-range";
import { getAdminScope } from "@/lib/admin-scope";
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
  let filename = `campus-deal-${kind}-${range.from}-${range.to}.csv`;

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
    const { data } = await query;
    csv = toCsv([
      ["id", "name", "status", "scope", "provider", "created_at"],
      ...(data ?? []).map((row) => [row.id, row.name_zh, row.status, row.info_scope, row.provider_name, row.created_at]),
    ]);
  } else if (kind === "audit") {
    const { data } = await supabase
      .from("audit_logs")
      .select("id, actor_id, action, entity_type, entity_id, created_at")
      .gte("created_at", range.fromIso)
      .lte("created_at", range.toIso)
      .order("created_at", { ascending: false })
      .limit(500);
    csv = toCsv([
      ["id", "actor_id", "action", "entity_type", "entity_id", "created_at"],
      ...(data ?? []).map((row) => [row.id, row.actor_id, row.action, row.entity_type, row.entity_id, row.created_at]),
    ]);
  } else if (kind === "offers") {
    let query = supabase
      .from("offers")
      .select("id, title, status, source_type, created_at, claim_count")
      .order("created_at", { ascending: false });
    const { data } = await query;
    csv = toCsv([
      ["id", "title", "status", "source_type", "claim_count", "created_at"],
      ...(data ?? []).map((row) => [row.id, row.title, row.status, row.source_type, row.claim_count, row.created_at]),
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

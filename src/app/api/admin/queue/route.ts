import { getAdminScope } from "@/lib/admin-scope";
import { loadReviewQueue } from "@/lib/data/deal-workflow";

export async function GET() {
  const scope = await getAdminScope();
  if (!scope) return Response.json({ error: "需要管理員權限" }, { status: 403 });
  const queue = await loadReviewQueue(scope.universityId);
  return Response.json({ queue }, { headers: { "Cache-Control": "no-store" } });
}

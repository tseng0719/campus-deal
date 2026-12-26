import { ReviewActions } from "@/components/admin/ReviewActions";
import { reviewMerchant } from "@/app/admin/ops-actions";
import { getAdminScope } from "@/lib/admin-scope";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function AdminMerchantsPage() {
  const scope = await getAdminScope();
  if (!scope) redirect("/login?next=/admin/merchants");
  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("merchants")
    .select("id, name, status, address, short_description, created_at, owner_id")
    .in("status", ["pending", "approved", "rejected", "suspended"])
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">商家審核與管理</h1>
      <div className="mt-8 space-y-4">
        {(rows ?? []).map((row) => (
          <div key={row.id} className="flex flex-col justify-between gap-3 border-t border-brand-deep/15 py-4 lg:flex-row">
            <div>
              <p className="font-serif text-lg text-brand-deep">{row.name}</p>
              <p className="mt-1 text-sm text-brand-deep/65">
                {row.status} {row.address ? `· ${row.address}` : ""}
              </p>
              {row.short_description ? <p className="mt-1 text-sm text-brand-deep/70">{row.short_description}</p> : null}
            </div>
            {row.status === "pending" || row.status === "suspended" ? (
              <ReviewActions
                action={reviewMerchant}
                id={row.id}
                approveStatus="approved"
                rejectStatus="rejected"
                approveLabel="核准合作"
                rejectLabel="拒絕"
              />
            ) : row.status === "approved" ? (
              <ReviewActions
                action={reviewMerchant}
                id={row.id}
                approveStatus="suspended"
                rejectStatus="rejected"
                approveLabel="停權"
                rejectLabel="拒絕"
              />
            ) : (
              <p className="text-sm text-brand-deep/55">已處理</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

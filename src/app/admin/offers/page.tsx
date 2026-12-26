import Link from "next/link";
import { ReviewActions } from "@/components/admin/ReviewActions";
import { reviewPartnerOffer } from "@/app/admin/ops-actions";
import { getAdminScope } from "@/lib/admin-scope";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function AdminOffersPage() {
  const scope = await getAdminScope();
  if (!scope) redirect("/login?next=/admin/offers");
  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("offers")
    .select("id, title, slug, status, discount_label, claim_count, stock_remaining, created_at, merchants(name)")
    .eq("source_type", "merchant")
    .in("status", ["draft", "published", "rejected"])
    .order("updated_at", { ascending: false });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-serif text-3xl text-brand-deep">合作優惠審核</h1>
        <Link href="/admin/export?kind=offers" className="border border-brand-deep/25 px-3 py-2 text-sm">
          匯出 CSV
        </Link>
      </div>
      <div className="mt-8 space-y-4">
        {(rows ?? []).map((row) => {
          const merchant = Array.isArray(row.merchants) ? row.merchants[0] : row.merchants;
          return (
            <div key={row.id} className="flex flex-col justify-between gap-3 border-t border-brand-deep/15 py-4 lg:flex-row">
              <div>
                <p className="font-serif text-lg text-brand-deep">{row.title}</p>
                <p className="mt-1 text-sm text-brand-deep/65">
                  {merchant?.name || "合作商家"} · {row.status} · {row.discount_label}
                </p>
                <p className="mt-1 text-sm text-brand-deep/55">
                  已領取 {row.claim_count} · 剩餘 {row.stock_remaining}
                </p>
              </div>
              {row.status === "draft" || row.status === "rejected" ? (
                <ReviewActions
                  action={reviewPartnerOffer}
                  id={row.id}
                  approveStatus="published"
                  rejectStatus="rejected"
                  approveLabel="通過上架"
                  rejectLabel="退回"
                />
              ) : row.status === "published" ? (
                <ReviewActions
                  action={reviewPartnerOffer}
                  id={row.id}
                  approveStatus="archived"
                  rejectStatus="archived"
                  approveLabel="下架"
                  rejectLabel="下架"
                />
              ) : (
                <p className="text-sm text-brand-deep/55">{row.status}</p>
              )}
            </div>
          );
        })}
        {!rows?.length ? <p className="text-sm text-brand-deep/55">目前沒有合作商家優惠。</p> : null}
      </div>
    </div>
  );
}

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/server";

export default async function MerchantOffersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: merchant } = await supabase
    .from("merchants")
    .select("id")
    .eq("owner_id", user?.id ?? "")
    .maybeSingle();
  const { data: rows } = merchant
    ? await supabase
        .from("offers")
        .select("id, title, status, claim_count, slug")
        .eq("merchant_id", merchant.id)
        .order("created_at", { ascending: false })
    : { data: [] };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-3xl text-brand-deep">優惠活動列表</h1>
        <Button href="/merchant/offers/new">新增優惠</Button>
      </div>
      <div className="mt-8 space-y-4">
        {(rows ?? []).map((row) => (
          <div key={row.id} className="flex flex-col justify-between gap-2 border-t border-brand-deep/15 py-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-serif text-lg text-brand-deep">{row.title}</p>
              <p className="text-sm text-brand-deep/60">已領取 {row.claim_count}</p>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span>{row.status}</span>
              {row.status === "published" ? (
                <Link href={`/offers/${row.slug}`} className="text-brand-teal">
                  查看
                </Link>
              ) : null}
            </div>
          </div>
        ))}
        {!rows?.length ? <p className="text-sm text-brand-deep/55">尚未建立優惠。送出後會進入管理員審核。</p> : null}
      </div>
    </div>
  );
}

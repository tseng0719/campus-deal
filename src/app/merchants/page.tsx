import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { fetchApprovedMerchants } from "@/lib/data/merchants";
import { illustrationForCategorySlug } from "@/lib/illustrations";

export const metadata = {
  title: "Partner Merchants / 合作商家",
};

export default async function MerchantsPage() {
  const merchants = await fetchApprovedMerchants();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <SectionHeading
        eyebrow="MERCHANTS"
        title="合作商家"
        description="只展示通過平台審核的真實合作夥伴。目前沒有正式合作商家時，會顯示招募狀態而非範例店家。"
      />

      {merchants.length ? (
        <div className="grid gap-8 md:grid-cols-2">
          {merchants.map((merchant, index) => (
            <Link
              key={merchant.id}
              href={`/merchants/${merchant.slug}`}
              className={`group border border-brand-deep/10 p-6 transition-colors hover:border-brand-deep/30 md:p-8 ${
                index % 3 === 0 ? "bg-[#F3EFE3]" : "bg-brand-cream"
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center font-serif text-xl text-brand-cream"
                  style={{ backgroundColor: merchant.accent }}
                >
                  {merchant.logoInitials}
                </div>
                <div>
                  <p className="text-sm text-brand-teal">{merchant.city}</p>
                  <h2 className="mt-1 font-serif text-2xl text-brand-deep group-hover:text-brand-teal">
                    {merchant.nameZh}
                  </h2>
                  <p className="mt-3 text-base leading-7 text-brand-deep/70">
                    {merchant.shortDescriptionZh}
                  </p>
                  <p className="mt-4 text-sm text-brand-apricot">
                    {merchant.offerCount} 筆進行中優惠
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="grid gap-8 border border-brand-deep/10 bg-[#F7F3E8] p-8 md:grid-cols-[1.05fr_0.95fr] md:p-10">
          <div>
            <div className="relative mb-6 aspect-[16/10] w-full overflow-hidden bg-brand-mint/35">
              <Image
                src={illustrationForCategorySlug("food")}
                alt=""
                fill
                className="object-cover"
                sizes="520px"
              />
            </div>
            <h2 className="font-serif text-3xl text-brand-deep">
              下一個校園好夥伴，正在路上。
            </h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-brand-deep/70 md:text-lg">
              我們正在尋找願意為大學生提供專屬優惠的店家，一起讓學生生活多一點美好。
              不會把範例資料標示成真實合作商家。
            </p>
          </div>
          <div className="flex flex-col justify-center gap-4">
            <Button href="/register/merchant">成為合作商家 →</Button>
            <Button href="/offers?source=admin_curated" variant="secondary">
              先看官方優惠資訊
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

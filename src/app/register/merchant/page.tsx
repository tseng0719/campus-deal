import { MerchantRegisterForm } from "@/components/auth/MerchantRegisterForm";
import { categories as mockCategories } from "@/data/mock";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: tx(locale, "商家合作申請", "Merchant application") };
}

export default async function MerchantRegisterPage() {
  let categories = mockCategories.map((c) => ({
    id: c.id,
    nameZh: c.nameZh,
    nameEn: c.nameEn,
  }));

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("categories")
      .select("id, name_zh, name_en")
      .order("sort_order");
    if (data?.length) {
      categories = data.map((c) => ({
        id: c.id,
        nameZh: c.name_zh,
        nameEn: c.name_en,
      }));
    }
  } catch {
    // keep mock fallback
  }

  return <MerchantRegisterForm categories={categories} />;
}

import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { signUpMerchant } from "@/app/auth/actions";
import { createClient } from "@/lib/supabase/server";
import { categories as mockCategories } from "@/data/mock";

export const metadata = {
  title: "商家合作申請",
};

export default async function MerchantRegisterPage() {
  let categories = mockCategories.map((c) => ({
    id: c.id,
    nameZh: c.nameZh,
  }));

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("categories")
      .select("id, name_zh")
      .order("sort_order");
    if (data?.length) {
      categories = data.map((c) => ({ id: c.id, nameZh: c.name_zh }));
    }
  } catch {
    // keep mock fallback
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <p className="font-serif text-sm tracking-[0.18em] text-brand-teal">
        MERCHANT
      </p>
      <h1 className="mt-2 font-serif text-3xl text-brand-deep">商家合作申請</h1>
      <p className="mt-3 text-sm leading-7 text-brand-deep/65">
        填寫商家資料並提交申請，通過平台審核後即可建立與發布優惠。
      </p>

      <AuthForm action={signUpMerchant} submitLabel="提交合作申請">
        <label className="block text-sm">
          商家名稱
          <input
            name="merchant_name"
            required
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          />
        </label>
        <label className="block text-sm">
          聯絡人電子郵件
          <input
            name="email"
            type="email"
            required
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          />
        </label>
        <label className="block text-sm">
          密碼
          <input
            name="password"
            type="password"
            required
            minLength={6}
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          />
        </label>
        <label className="block text-sm">
          經營類別
          <select
            name="category_id"
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          >
            <option value="">請選擇</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nameZh}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          店址／服務範圍
          <input
            name="address"
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          />
        </label>
        <label className="block text-sm">
          簡介
          <textarea
            name="description"
            rows={4}
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          />
        </label>
      </AuthForm>

      <p className="mt-6 text-sm text-brand-deep/65">
        已有商家帳號？
        <Link href="/login" className="ml-2 text-brand-teal">
          前往登入
        </Link>
      </p>
    </div>
  );
}

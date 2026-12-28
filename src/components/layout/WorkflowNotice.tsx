import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";

export async function WorkflowNotice({ title }: { title: string }) {
  const locale = await getRequestLocale();
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">{presentText(locale, title)}</h1>
      <p className="status-banner mt-6 text-sm">
        {tx(
          locale,
          "資料庫尚未套用新版角色權限與審核設定。請先在 Supabase SQL Editor 執行",
          "The database has not applied the latest role and review settings. Run this in the Supabase SQL Editor:",
        )}
        <code className="mx-1">supabase/migrations/20261228000000_roles_and_review_workflow.sql</code>
        {tx(locale, "後重新整理。", "then refresh.")}
      </p>
    </div>
  );
}

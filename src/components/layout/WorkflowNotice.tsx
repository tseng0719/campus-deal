export function WorkflowNotice({ title }: { title: string }) {
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">{title}</h1>
      <p className="status-banner mt-6 text-sm">
        資料庫尚未套用新版角色權限與審核設定。請先在 Supabase SQL Editor 執行
        <code className="mx-1">supabase/migrations/20261228000000_roles_and_review_workflow.sql</code>
        後重新整理。
      </p>
    </div>
  );
}

"use client";

import { useState } from "react";
import { resolveBenefitReport } from "@/app/admin/review-actions";
import { notifyAdminQueueChanged } from "@/components/admin/AdminQueue";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";

export type ManagedReport = {
  id: string;
  kind: "campus" | "offer";
  title: string;
  reason: string;
  detail: string;
  status: string;
  createdAt: string;
  href: string;
};

export function ReportManager({ reports }: { reports: ManagedReport[] }) {
  const { locale } = useLocale();
  const en = locale === "en";
  const [message, setMessage] = useState("");

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">{en ? "Information reports" : "資訊回報管理"}</h1>
      <ul className="mt-8 space-y-6">
        {reports.map((report) => (
          <li key={`${report.kind}-${report.id}`} className="border-t border-brand-deep/15 pt-4 text-sm">
            <p className="font-serif text-lg">{presentText(locale, report.title)}</p>
            <p className="mt-1 text-brand-deep/60">
              {report.createdAt} · {presentText(locale, report.reason)} · {presentText(locale, report.status)}
            </p>
            <p className="mt-1">{presentText(locale, report.detail)}</p>
            {report.href ? (
              <a href={report.href} className="text-brand-teal">
                {en ? "Open the public record" : "查看公開資料"}
              </a>
            ) : null}
            <form
              className="mt-3 grid gap-2"
              action={async (formData) => {
                const result = await resolveBenefitReport(formData);
                notifyAdminQueueChanged();
                setMessage(result.error ? presentText(locale, result.error) : en ? "Report updated." : "已更新回報。");
              }}
            >
              <input type="hidden" name="kind" value={report.kind} />
              <input type="hidden" name="id" value={report.id} />
              <input name="source_url" type="url" placeholder={en ? "Updated official URL" : "更新後的官方網址"} className="field-input mt-0" />
              <textarea name="note" rows={2} placeholder={en ? "Resolution note" : "處理結果"} className="field-input mt-0" />
              <label className="flex items-center gap-2">
                <input name="unpublish" type="checkbox" />
                {en ? "Unpublish this record" : "下架這則資料"}
              </label>
              <div className="flex flex-wrap gap-3">
                <button name="decision" value="in_review" className="underline">{en ? "Mark in review" : "標為處理中"}</button>
                <button name="decision" value="resolved" className="text-brand-teal">{en ? "Resolve" : "結案"}</button>
                <button name="decision" value="dismissed" className="underline">{en ? "Dismiss" : "回報不成立"}</button>
              </div>
            </form>
          </li>
        ))}
        {!reports.length ? <li className="text-brand-deep/60">{en ? "No reports." : "目前沒有回報。"}</li> : null}
      </ul>
      {message ? <p className="mt-4 text-sm">{message}</p> : null}
    </div>
  );
}

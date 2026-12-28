"use client";

import {
  reviewCampusReport,
  reviewCampusSubmission,
} from "@/app/campus-life/actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";

type Submission = {
  id: string;
  name_zh: string;
  source_url: string;
  status: string;
  summary_zh: string;
};

type Report = {
  id: string;
  reason: string;
  status: string;
};

export function LibraryReviewBoard({
  submissions,
  reports,
}: {
  submissions: Submission[];
  reports: Report[];
}) {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div className="space-y-12">
      <div>
        <h1 className="font-serif text-3xl text-brand-deep">
          {en ? "Library resource review" : "圖書館資源審核"}
        </h1>
        <p className="mt-2 text-sm text-brand-deep/65">
          {en
            ? "Student submissions and expiry reports. Nothing is public until approved, and approval does not create a shop or a coupon."
            : "學生投稿與過期回報。核准後才公開，不會建立商家或優惠券。"}
        </p>
      </div>

      <section>
        <h2 className="font-serif text-2xl">{en ? "Submissions" : "投稿"}</h2>
        <ul className="mt-4 space-y-4">
          {submissions.map((item) => (
            <li key={item.id} className="border-t border-brand-deep/15 pt-3 text-sm">
              <p className="font-serif text-lg">{presentText(locale, item.name_zh)}</p>
              <p className="text-brand-deep/70">{presentText(locale, item.summary_zh)}</p>
              <a href={item.source_url} className="text-brand-teal" target="_blank" rel="noreferrer">
                {en ? "Source" : "來源"}
              </a>
              <p className="mt-1 text-brand-deep/50">{presentText(locale, item.status)}</p>
              {item.status === "pending" ? (
                <div className="mt-2 flex gap-3">
                  <form action={async (formData) => { await reviewCampusSubmission(formData); }}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="decision" value="approved" />
                    <button className="text-brand-teal">{en ? "Publish" : "核准上架"}</button>
                  </form>
                  <form action={async (formData) => { await reviewCampusSubmission(formData); }}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="decision" value="rejected" />
                    <button>{en ? "Reject" : "退回"}</button>
                  </form>
                </div>
              ) : null}
            </li>
          ))}
          {!submissions.length ? (
            <li>{en ? "No submissions yet." : "目前沒有投稿。"}</li>
          ) : null}
        </ul>
      </section>

      <section>
        <h2 className="font-serif text-2xl">{en ? "Expiry reports" : "過期回報"}</h2>
        <ul className="mt-4 space-y-4">
          {reports.map((report) => (
            <li key={report.id} className="border-t border-brand-deep/15 pt-3 text-sm">
              <p>{presentText(locale, report.reason)}</p>
              <p className="text-brand-deep/50">{presentText(locale, report.status)}</p>
              {report.status === "open" ? (
                <div className="mt-2 flex gap-3">
                  <form action={async (formData) => { await reviewCampusReport(formData); }}>
                    <input type="hidden" name="id" value={report.id} />
                    <input type="hidden" name="decision" value="confirmed" />
                    <button className="text-brand-teal">
                      {en ? "Confirm as expired" : "確認並標為過期"}
                    </button>
                  </form>
                  <form action={async (formData) => { await reviewCampusReport(formData); }}>
                    <input type="hidden" name="id" value={report.id} />
                    <input type="hidden" name="decision" value="dismissed" />
                    <button>{en ? "No change" : "無需變更"}</button>
                  </form>
                </div>
              ) : null}
            </li>
          ))}
          {!reports.length ? <li>{en ? "No reports yet." : "目前沒有回報。"}</li> : null}
        </ul>
      </section>
    </div>
  );
}

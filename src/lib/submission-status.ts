export const submissionLabels: Record<string, { zh: string; en: string; tone: string }> = {
  draft: { zh: "草稿", en: "Draft", tone: "bg-brand-deep/10 text-brand-deep" },
  pending: { zh: "待審核", en: "Pending", tone: "bg-brand-butter/80 text-brand-deep" },
  approved: { zh: "審核通過", en: "Approved", tone: "bg-brand-sage/35 text-brand-deep" },
  revision_required: { zh: "待補充資料", en: "Revision required", tone: "bg-brand-coral text-white" },
  rejected: { zh: "審核未通過", en: "Rejected", tone: "bg-brand-peach/60 text-brand-deep" },
  withdrawn: { zh: "已撤回", en: "Withdrawn", tone: "bg-brand-deep/10 text-brand-muted" },
};

export function submissionLabel(status: string, en: boolean) {
  const entry = submissionLabels[status];
  return entry ? (en ? entry.en : entry.zh) : status;
}

export function submissionTone(status: string) {
  return submissionLabels[status]?.tone ?? "bg-brand-mint text-brand-deep";
}

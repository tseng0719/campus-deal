import { Button } from "@/components/ui/Button";

export default function AdminVerificationsPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">學生身分審核</h1>
      <div className="mt-8 space-y-4">
        {["小榆 · 國立臺灣大學", "阿哲 · 國立清華大學"].map((item) => (
          <div
            key={item}
            className="flex flex-col justify-between gap-3 border-t border-brand-deep/15 py-4 sm:flex-row sm:items-center"
          >
            <p className="font-serif text-lg text-brand-deep">{item}</p>
            <div className="flex gap-2">
              <Button variant="secondary" className="px-3 py-1.5 text-xs">
                退回
              </Button>
              <Button className="px-3 py-1.5 text-xs">通過</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

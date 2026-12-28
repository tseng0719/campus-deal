"use client";

export function DeleteRecordButton({
  action,
  id,
  label = "刪除",
  confirmText,
}: {
  action: (formData: FormData) => Promise<void>;
  id: string;
  label?: string;
  confirmText: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirmText)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-sm text-brand-coral underline underline-offset-4">
        {label}
      </button>
    </form>
  );
}

"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CONTENT_PHOTO_MAX_BYTES, CONTENT_PHOTO_TYPES } from "@/lib/content-photo-url";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";

const TARGET_BYTES = 700 * 1024;

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

/** Resize and recompress a photo in the browser before it is sent to the server. */
export async function compressPhoto(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  try {
    let scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    let quality = 0.82;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) break;
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      let blob = await toBlob(canvas, "image/webp", quality);
      if (!blob || blob.type !== "image/webp") {
        context.globalCompositeOperation = "destination-over";
        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        blob = await toBlob(canvas, "image/jpeg", quality);
      }
      if (!blob) break;
      if (blob.size <= TARGET_BYTES || attempt === 4) {
        const ext = blob.type === "image/webp" ? "webp" : "jpg";
        return new File([blob], `photo.${ext}`, { type: blob.type });
      }
      quality -= 0.1;
      scale *= 0.85;
    }
  } finally {
    bitmap.close();
  }
  return file;
}

export function setInputFile(input: HTMLInputElement, file: File | null) {
  if (!file) {
    input.value = "";
    return;
  }
  const transfer = new DataTransfer();
  transfer.items.add(file);
  input.files = transfer.files;
}

export function PhotoField({
  current = "",
  fallback = "",
  label,
  hint,
  className = "",
}: {
  current?: string;
  /** Default artwork shown when no photo has been uploaded. */
  fallback?: string;
  label?: string;
  hint?: string;
  className?: string;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState("");
  const [removed, setRemoved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const reset = () => {
      setPreview("");
      setRemoved(false);
      setError("");
      inputRef.current?.setCustomValidity("");
    };
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, []);

  async function choose(input: HTMLInputElement) {
    const file = input.files?.[0];
    setError("");
    if (!file) {
      setPreview("");
      return;
    }
    if (!CONTENT_PHOTO_TYPES.includes(file.type)) {
      setInputFile(input, null);
      setPreview("");
      setError(en ? "Use a JPG, PNG or WebP photo." : "照片請使用 JPG、PNG 或 WebP");
      return;
    }
    setBusy(true);
    input.setCustomValidity(en ? "Preparing photo…" : "照片處理中，請稍候");
    try {
      const compressed = await compressPhoto(file);
      if (compressed.size > CONTENT_PHOTO_MAX_BYTES) throw new Error("too large");
      setInputFile(input, compressed);
      setPreview(URL.createObjectURL(compressed));
      setRemoved(false);
    } catch {
      setInputFile(input, null);
      setPreview("");
      setError(en ? "This photo could not be read. Try another one." : "無法讀取這張照片，請換一張試試");
    } finally {
      input.setCustomValidity("");
      setBusy(false);
    }
  }

  function clear() {
    if (inputRef.current) setInputFile(inputRef.current, null);
    setPreview("");
    setError("");
    setRemoved(Boolean(current));
  }

  const shown = preview || (removed ? "" : current);
  const image = shown || fallback;
  const title = presentText(locale, label) || (en ? "Photo" : "照片");
  const hintText = presentText(locale, hint);

  return (
    <div className={`text-sm ${className}`} role="group" aria-labelledby={`${id}-label`}>
      <p id={`${id}-label`} className="font-medium text-brand-ink">{title}</p>
      <div className="mt-1.5 flex flex-col gap-4 border border-dashed border-brand-deep/25 bg-white/70 p-3 sm:flex-row sm:items-center">
        <div className="relative aspect-[4/3] w-40 max-w-full shrink-0 overflow-hidden bg-brand-surface">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt={title} className={`h-full w-full object-cover ${shown ? "" : "opacity-60"}`} />
          ) : (
            <span className="flex h-full items-center justify-center text-xs text-brand-muted">
              {en ? "No photo" : "尚未上傳照片"}
            </span>
          )}
        </div>
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor={id}
              className="cursor-pointer bg-brand-deep px-3 py-2 text-sm text-brand-cream hover:bg-brand-teal focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-deep"
            >
              {busy ? (en ? "Preparing…" : "處理中…") : shown ? (en ? "Replace photo" : "更換照片") : en ? "Upload photo" : "上傳照片"}
              <input
                ref={inputRef}
                id={id}
                name="photo"
                type="file"
                accept={CONTENT_PHOTO_TYPES.join(",")}
                className="sr-only"
                onChange={(event) => void choose(event.currentTarget)}
              />
            </label>
            {shown ? (
              <button type="button" onClick={clear} className="text-sm text-brand-coral underline underline-offset-4">
                {en ? "Remove photo" : "移除照片"}
              </button>
            ) : null}
            {removed && !preview ? (
              <button type="button" onClick={() => setRemoved(false)} className="text-sm text-brand-teal underline underline-offset-4">
                {en ? "Undo" : "復原"}
              </button>
            ) : null}
          </div>
          <input type="hidden" name="photo_remove" value={removed ? "1" : ""} />
          <p className="text-xs leading-5 text-brand-muted">
            {preview
              ? en ? "The new photo is saved with this form." : "新照片會在儲存後生效。"
              : removed
                ? en ? "The photo will be removed when you save." : "儲存後會移除照片。"
                : hintText || (en ? "JPG, PNG or WebP. Large photos are resized automatically." : "支援 JPG、PNG、WebP，過大的照片會自動縮小。")}
          </p>
          {error ? <p role="alert" className="text-xs text-brand-coral">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}

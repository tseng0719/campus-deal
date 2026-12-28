import "server-only";
import { cache } from "react";
import { CONTENT_PHOTO_BUCKET, CONTENT_PHOTO_MAX_BYTES, CONTENT_PHOTO_TYPES, isUploadedPhoto } from "@/lib/content-photo-url";
import { createServiceClient, hasServiceRoleKey } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type PhotoKind = "offer" | "merchant" | "brand" | "announcement" | "category" | "submission" | "campus";

type PhotoIndex = Record<string, string>;
type Client = Awaited<ReturnType<typeof createClient>>;

const INDEX = "index.json";
const MISSING = "照片功能尚未啟用，請先在 Supabase 執行 supabase/migrations/20261228020000_content_photos.sql";

function baseUrl() {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "")}/storage/v1/object/public/${CONTENT_PHOTO_BUCKET}/`;
}

function keyOf(kind: PhotoKind, id: string) {
  return `${kind}:${id}`;
}

function publicUrl(path: string) {
  return `${baseUrl()}${path}`;
}

function pathFromUrl(url: string) {
  const base = baseUrl();
  return isUploadedPhoto(url) && url.startsWith(base) ? url.slice(base.length) : "";
}

function missingTable(error: { code?: string; message?: string } | null) {
  return Boolean(error && (error.code === "PGRST205" || error.code === "42P01" || /content_photos/.test(error.message ?? "") && /schema cache|does not exist/.test(error.message ?? "")));
}

// Until the content_photos migration is applied, environments with a service key
// keep the mapping in a storage index file.
async function readLegacyIndex(): Promise<PhotoIndex> {
  try {
    if (hasServiceRoleKey()) {
      const { data } = await createServiceClient().storage.from(CONTENT_PHOTO_BUCKET).download(INDEX, { cacheNonce: String(Date.now()) });
      return data ? (JSON.parse(await data.text()) as PhotoIndex) : {};
    }
    const response = await fetch(`${publicUrl(INDEX)}?t=${Date.now()}`, { cache: "no-store" });
    return response.ok ? ((await response.json()) as PhotoIndex) : {};
  } catch {
    return {};
  }
}

async function readState(supabase: Client): Promise<{ legacy: boolean; index: PhotoIndex }> {
  const index: PhotoIndex = {};
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("content_photos")
      .select("kind, entity_id, path")
      .order("kind")
      .order("entity_id")
      .range(from, from + 999);
    if (error) return missingTable(error) ? { legacy: true, index: await readLegacyIndex() } : { legacy: false, index };
    for (const row of data ?? []) index[`${row.kind}:${row.entity_id}`] = row.path;
    if (!data || data.length < 1000) break;
  }
  return { legacy: false, index };
}

const cachedState = cache(async () => {
  try {
    return await readState(await createClient());
  } catch {
    return { legacy: false, index: {} as PhotoIndex };
  }
});

export async function loadPhotos() {
  const { index } = await cachedState();
  return (kind: PhotoKind, id: string | null | undefined) => {
    if (!id) return "";
    const path = index[keyOf(kind, id)];
    return path ? publicUrl(path) : "";
  };
}

export async function loadPhoto(kind: PhotoKind, id: string | null | undefined) {
  if (!id) return "";
  return (await loadPhotos())(kind, id);
}

export async function loadPhotosOf(kind: PhotoKind) {
  const { index } = await cachedState();
  const prefix = `${kind}:`;
  const result: Record<string, string> = {};
  for (const [key, path] of Object.entries(index)) {
    if (key.startsWith(prefix)) result[key.slice(prefix.length)] = publicUrl(path);
  }
  return result;
}

async function backend() {
  const supabase = await createClient();
  const probe = await supabase.from("content_photos").select("kind").limit(1);
  if (!missingTable(probe.error)) return { legacy: false, supabase, bucket: supabase.storage.from(CONTENT_PHOTO_BUCKET) };
  if (!hasServiceRoleKey()) return null;
  return { legacy: true, supabase, bucket: createServiceClient().storage.from(CONTENT_PHOTO_BUCKET) };
}

type Backend = NonNullable<Awaited<ReturnType<typeof backend>>>;

function sniff(bytes: Uint8Array) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) return "image/webp";
  return "";
}

type PhotoChange =
  | { action: "keep" }
  | { action: "remove" }
  | { action: "upload"; bytes: Uint8Array; type: string };

export type PreparedPhoto = { error: string; change?: undefined } | { error?: undefined; change: PhotoChange };

/** Validate the photo fields before the owning record is written. */
export async function preparePhoto(formData: FormData): Promise<PreparedPhoto> {
  const file = formData.get("photo");
  const remove = formData.get("photo_remove") === "1";
  const upload = file instanceof File && file.size > 0;
  if (!upload && !remove) return { change: { action: "keep" } };
  if (!(await backend())) return { error: MISSING };
  if (!upload) return { change: { action: "remove" } };
  if (!CONTENT_PHOTO_TYPES.includes(file.type)) return { error: "照片請使用 JPG、PNG 或 WebP" };
  if (file.size > CONTENT_PHOTO_MAX_BYTES) return { error: "照片檔案太大，請換一張較小的照片" };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniff(bytes);
  if (!type) return { error: "無法讀取這張照片，請改用 JPG、PNG 或 WebP" };
  return { change: { action: "upload", bytes, type } };
}

let bucketReady = false;
async function ensureLegacyBucket() {
  if (bucketReady) return;
  const storage = createServiceClient().storage;
  const existing = await storage.getBucket(CONTENT_PHOTO_BUCKET);
  if (!existing.data) {
    const created = await storage.createBucket(CONTENT_PHOTO_BUCKET, {
      public: true,
      fileSizeLimit: CONTENT_PHOTO_MAX_BYTES,
      allowedMimeTypes: [...CONTENT_PHOTO_TYPES, "application/json"],
    });
    if (created.error && !/exist/i.test(created.error.message)) throw new Error(created.error.message);
  }
  bucketReady = true;
}

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

async function uploadObject(store: Backend, kind: PhotoKind, id: string, body: Uint8Array | Blob, type: string) {
  if (store.legacy) await ensureLegacyBucket();
  const path = `${kind}/${id}/${crypto.randomUUID()}.${EXT[type] ?? "jpg"}`;
  const { error } = await store.bucket.upload(path, body, { contentType: type, cacheControl: "31536000", upsert: false });
  if (error) throw new Error(error.message);
  return path;
}

let queue: Promise<unknown> = Promise.resolve();

function updateLegacyIndex(store: Backend, mutate: (index: PhotoIndex) => void) {
  const run = queue.then(async () => {
    await ensureLegacyBucket();
    const current = await store.bucket.download(INDEX, { cacheNonce: String(Date.now()) });
    const index: PhotoIndex = current.data ? (JSON.parse(await current.data.text()) as PhotoIndex) : {};
    mutate(index);
    const { error } = await store.bucket.upload(INDEX, new Blob([JSON.stringify(index)], { type: "application/json" }), {
      contentType: "application/json",
      cacheControl: "0",
      upsert: true,
    });
    if (error) throw new Error(error.message);
  });
  queue = run.catch(() => undefined);
  return run;
}

async function currentPath(store: Backend, kind: PhotoKind, id: string) {
  if (store.legacy) return (await readLegacyIndex())[keyOf(kind, id)] ?? "";
  const { data } = await store.supabase.from("content_photos").select("path").eq("kind", kind).eq("entity_id", id).maybeSingle();
  return (data?.path as string | undefined) ?? "";
}

async function replaceEntry(store: Backend, kind: PhotoKind, id: string, next: string) {
  let previous = "";
  if (store.legacy) {
    await updateLegacyIndex(store, (index) => {
      const key = keyOf(kind, id);
      previous = index[key] ?? "";
      if (next) index[key] = next;
      else delete index[key];
    });
  } else {
    previous = await currentPath(store, kind, id);
    if (next) {
      const { error } = await store.supabase.from("content_photos").upsert({ kind, entity_id: id, path: next }, { onConflict: "kind,entity_id" });
      if (error) throw new Error(error.message);
    } else if (previous) {
      const { data, error } = await store.supabase.from("content_photos").delete().eq("kind", kind).eq("entity_id", id).select("path");
      if (error || !data?.length) throw new Error(error?.message ?? "photo delete denied");
    }
  }
  if (previous && previous !== next) await store.bucket.remove([previous]);
}

/** Apply a validated photo change. Callers must have already authorized writes to this record. */
export async function commitPhoto(
  kind: PhotoKind,
  id: string,
  change: PhotoChange,
  returnCurrent = false,
): Promise<{ error?: string; url: string }> {
  if (change.action === "keep" && !returnCurrent) return { url: "" };
  try {
    const store = await backend();
    if (!store) return change.action === "keep" ? { url: "" } : { error: MISSING, url: "" };
    if (change.action === "keep") {
      const path = await currentPath(store, kind, id);
      return { url: path ? publicUrl(path) : "" };
    }
    if (change.action === "remove") {
      await replaceEntry(store, kind, id, "");
      return { url: "" };
    }
    const path = await uploadObject(store, kind, id, change.bytes, change.type);
    try {
      await replaceEntry(store, kind, id, path);
    } catch (error) {
      await store.bucket.remove([path]);
      throw error;
    }
    return { url: publicUrl(path) };
  } catch (error) {
    console.error("content photo", error);
    return { error: "內容已儲存，但照片上傳失敗，請重新編輯並上傳照片", url: "" };
  }
}

/** Copy a photo onto another record so each record owns its own file. */
export async function copyPhoto(fromUrl: string, kind: PhotoKind, id: string, indexed = true) {
  const source = pathFromUrl(fromUrl);
  if (!source) return "";
  try {
    const store = await backend();
    if (!store) return "";
    const { data, error } = await store.bucket.download(source);
    if (error || !data) return "";
    const type = source.endsWith(".png") ? "image/png" : source.endsWith(".webp") ? "image/webp" : "image/jpeg";
    const path = await uploadObject(store, kind, id, data, type);
    if (indexed) await replaceEntry(store, kind, id, path);
    return publicUrl(path);
  } catch (error) {
    console.error("content photo copy", error);
    return "";
  }
}

export async function freshPhoto(kind: PhotoKind, id: string) {
  const store = await backend();
  if (!store) return "";
  const path = await currentPath(store, kind, id);
  return path ? publicUrl(path) : "";
}

/** Upload a standalone photo whose URL is stored on the record itself. */
export async function uploadStandalonePhoto(kind: PhotoKind, id: string, change: PhotoChange) {
  if (change.action !== "upload") return "";
  const store = await backend();
  if (!store) throw new Error(MISSING);
  return publicUrl(await uploadObject(store, kind, id, change.bytes, change.type));
}

export async function deleteStandalonePhoto(url: string) {
  const path = pathFromUrl(url);
  if (!path) return;
  const store = await backend();
  if (store) await store.bucket.remove([path]);
}

export const CONTENT_PHOTO_BUCKET = "content-photos";
export const CONTENT_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const CONTENT_PHOTO_MAX_BYTES = 2 * 1024 * 1024;

export function isUploadedPhoto(src: string | null | undefined) {
  return Boolean(src?.includes(`/storage/v1/object/public/${CONTENT_PHOTO_BUCKET}/`));
}

export function isRemoteImage(src: string) {
  return /^https?:\/\//i.test(src);
}

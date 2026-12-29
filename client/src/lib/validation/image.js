// Server-side checks for uploaded photos.
// The browser's "file type" can be faked, so we also read the file's first
// bytes ("magic numbers") to confirm it really is a JPEG, PNG or WebP.
// SVG is not allowed: it can contain scripts.

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB

const SIGNATURES = {
  "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  "image/webp": (b) =>
    String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP",
};

export async function checkImage(file) {
  if (!file || typeof file === "string" || file.size === 0) return "Choose a photo to upload.";
  if (file.size > MAX_IMAGE_BYTES) return "That photo is too large (maximum 3 MB).";
  const looksLike = SIGNATURES[file.type];
  if (!looksLike) return "Use a JPG, PNG or WebP photo.";
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (!looksLike(head)) return "That file isn't a valid image.";
  return null; // OK
}
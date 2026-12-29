// File storage (Vercel Blob). Keeping it in one file means we could
// switch provider later by changing only this file.
import { del, put } from "@vercel/blob";

export async function saveImage(pathname, file) {
  const blob = await put(pathname, file, {
    access: "public",
    addRandomSuffix: true, // unguessable URL, and no clashes between uploads
    contentType: file.type,
  });
  return blob.url;
}

export async function deleteImage(url) {
  if (!url) return;
  try {
    await del(url);
  } catch (error) {
    // A leftover file costs a little storage; it must never break the page.
    console.error("deleteImage failed:", error);
  }
}
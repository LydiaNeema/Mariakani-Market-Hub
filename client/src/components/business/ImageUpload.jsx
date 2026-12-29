"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { uploadBusinessImage } from "@/app/business/[id]/edit/actions";

// Shrinks a photo in the browser before upload: a 6 MB phone photo becomes
// roughly 200–400 KB, which saves the uploader's mobile data and makes the
// page faster for every visitor.
async function shrinkImage(file, maxSize) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff"; // JPEG has no transparency: use a white background
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("Could not process this photo.");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

const MAX_SIZE = { logo: 512, cover: 1600, gallery: 1600 };

export default function ImageUpload({ businessId, kind, label, disabled = false }) {
  const router = useRouter();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleChange(e) {
    const original = e.target.files?.[0];
    e.target.value = ""; // allow choosing the same file again later
    if (!original) return;

    setError("");
    setBusy(true);
    try {
      const file = await shrinkImage(original, MAX_SIZE[kind]);
      const formData = new FormData();
      formData.set("businessId", businessId);
      formData.set("kind", kind);
      formData.set("file", file);
      const result = await uploadBusinessImage(formData);
      if (result?.error) setError(result.error);
      else router.refresh();
    } catch {
      setError("We couldn't read that photo. Try a JPG or PNG.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        id={`upload-${kind}`}
        onChange={handleChange}
        disabled={busy || disabled}
      />
      <label
        htmlFor={`upload-${kind}`}
        aria-disabled={busy || disabled}
        className={`inline-flex cursor-pointer items-center rounded-lg border border-brand px-4 py-2 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white ${
          busy || disabled ? "pointer-events-none opacity-50" : ""
        }`}
      >
        {busy ? "Uploading…" : label}
      </label>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
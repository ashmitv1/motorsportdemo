"use client";

import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { getMediaUrl } from "@/lib/utils/slug";

interface ImageUploadFieldProps {
  label: string;
  folder: "drivers" | "events" | "media" | "articles";
  value: string;
  onChange: (newPath: string) => void;
}

export function ImageUploadField({
  label,
  folder,
  value,
  onChange,
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as { path?: string; error?: string };
      if (!res.ok || !json.path) {
        setError(json.error || "Image upload failed.");
        return;
      }
      onChange(json.path);
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-2.5">
      <label className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4D4D8]">
        {label}
      </label>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/hero-car.jpg or upload below"
          className="flex-1 border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#E10600] focus:outline-none"
        />
        <label className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[#3A3A40] bg-[#161618] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#F5F5F5] hover:border-[#E10600]">
          {uploading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Uploading
            </>
          ) : (
            <>
              <Upload className="h-3.5 w-3.5 text-[#E10600]" aria-hidden="true" />
              Upload Image
            </>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            disabled={uploading}
            className="sr-only"
          />
        </label>
      </div>

      <p className="text-[11px] text-[#71717A]">
        JPEG, PNG or WebP · Max 5 MB · Server-validated magic bytes.
      </p>
      {error ? <p className="text-xs text-[#FF6B66]">{error}</p> : null}

      {value ? (
        <div className="w-40 overflow-hidden border border-[#262626] bg-[#080808]">
          <img
            src={getMediaUrl(value)}
            alt="Asset preview"
            className="aspect-[16/10] w-full object-cover"
          />
        </div>
      ) : null}
    </div>
  );
}

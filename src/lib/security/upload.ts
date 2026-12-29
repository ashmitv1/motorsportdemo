import { randomUUID } from "crypto";
import { ALLOWED_IMAGE_MIME_TYPES, MAX_UPLOAD_BYTES } from "@/config/site";

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
  detectedType?: "jpeg" | "png" | "webp";
  extension?: ".jpg" | ".png" | ".webp";
  mimeType?: "image/jpeg" | "image/png" | "image/webp";
}

function detectImageSignature(buffer: Uint8Array): "jpeg" | "png" | "webp" | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }

  // WebP: RIFF....WEBP
  const riff = String.fromCharCode(buffer[0]!, buffer[1]!, buffer[2]!, buffer[3]!);
  const webp = String.fromCharCode(buffer[8]!, buffer[9]!, buffer[10]!, buffer[11]!);
  if (riff === "RIFF" && webp === "WEBP") {
    return "webp";
  }

  return null;
}

export function validateImageUpload(file: {
  size: number;
  type: string;
  bytes: Uint8Array;
}): ImageValidationResult {
  if (file.size <= 0) {
    return { valid: false, error: "File is empty." };
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return { valid: false, error: "Image must be 5 MB or smaller." };
  }

  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    return { valid: false, error: "Only JPEG, PNG and WebP images are allowed." };
  }

  const detected = detectImageSignature(file.bytes);
  if (!detected) {
    return {
      valid: false,
      error: "File contents do not match a valid JPEG, PNG or WebP image.",
    };
  }

  const map = {
    jpeg: { extension: ".jpg" as const, mimeType: "image/jpeg" as const },
    png: { extension: ".png" as const, mimeType: "image/png" as const },
    webp: { extension: ".webp" as const, mimeType: "image/webp" as const },
  };

  const expectedMime = map[detected].mimeType;
  if (file.type !== expectedMime) {
    return {
      valid: false,
      error: "Declared MIME type does not match the actual image file format.",
    };
  }

  return {
    valid: true,
    detectedType: detected,
    extension: map[detected].extension,
    mimeType: expectedMime,
  };
}

export function generateSafeStorageFilename(
  folder: "drivers" | "events" | "media" | "articles",
  extension: ".jpg" | ".png" | ".webp"
): string {
  const safeFolder = folder.replace(/[^a-z0-9_-]/g, "");
  return `${safeFolder}/${randomUUID()}${extension}`;
}

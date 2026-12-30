import fs from "fs";
import path from "path";
import crypto from "crypto";
import { NextResponse } from "next/server";
import { getAppMode } from "@/config/site";
import { getAuthenticatedAdmin } from "@/lib/auth/require-admin";
import { ensureDemoUploadsDir } from "@/lib/data/demo-store";
import {
  generateSafeStorageFilename,
  validateImageUpload,
} from "@/lib/security/upload";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const ALLOWED_FOLDERS = new Set(["drivers", "events", "media", "articles"]);

export async function POST(req: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "media");
    const visibility = String(formData.get("visibility") || "public");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const folder = (ALLOWED_FOLDERS.has(folderRaw) ? folderRaw : "media") as
      | "drivers"
      | "events"
      | "media"
      | "articles";

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    const validation = validateImageUpload({
      size: file.size,
      type: file.type,
      bytes,
    });

    if (!validation.valid || !validation.extension || !validation.mimeType) {
      return NextResponse.json(
        { error: validation.error || "Invalid image file." },
        { status: 400 }
      );
    }

    if (getAppMode() === "demo") {
      const uploadsDir = ensureDemoUploadsDir();
      if (!uploadsDir) {
        return NextResponse.json(
          {
            error:
              "Writable demo storage is unavailable in this environment. Paste an image URL or connect Supabase Storage.",
          },
          { status: 503 }
        );
      }
      const safeFilename = `${folder}-${crypto.randomUUID()}${validation.extension}`;
      const targetPath = path.join(uploadsDir, safeFilename);
      fs.writeFileSync(targetPath, Buffer.from(bytes));
      const demoPath = `demo:${safeFilename}`;
      return NextResponse.json(
        {
          path: demoPath,
          previewUrl: `/api/demo-media/${encodeURIComponent(safeFilename)}`,
          mode: "demo",
        },
        { status: 201 }
      );
    }

    const bucket =
      visibility === "private"
        ? process.env.SUPABASE_PRIVATE_BUCKET || "private-media"
        : process.env.SUPABASE_PUBLIC_BUCKET || "public-media";

    const storagePath = generateSafeStorageFilename(folder, validation.extension);
    const supabaseAdmin = createSupabaseAdminClient();
    const { error } = await supabaseAdmin.storage
      .from(bucket)
      .upload(storagePath, bytes, {
        contentType: validation.mimeType,
        upsert: false,
      });

    if (error) {
      return NextResponse.json(
        { error: "Storage upload failed. Please verify bucket policies." },
        { status: 500 }
      );
    }

    const { data: pubData } = supabaseAdmin.storage.from(bucket).getPublicUrl(storagePath);

    return NextResponse.json(
      {
        path: storagePath,
        previewUrl: pubData.publicUrl,
        bucket,
        mode: "production",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Upload error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Unable to process image upload." }, { status: 500 });
  }
}

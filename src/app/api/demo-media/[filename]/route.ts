import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getAppMode } from "@/config/site";
import { DEMO_UPLOADS_DIR } from "@/lib/data/demo-store";

const MIME_MAP: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ filename: string }> }
) {
  if (getAppMode() !== "demo") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { filename } = await context.params;
  const decoded = decodeURIComponent(filename);

  // Prevent path traversal strictly
  const baseName = path.basename(decoded);
  if (
    baseName !== decoded ||
    !/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(baseName)
  ) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  const fullPath = path.join(DEMO_UPLOADS_DIR, baseName);
  if (!fullPath.startsWith(DEMO_UPLOADS_DIR) || !fs.existsSync(fullPath)) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }

  const ext = path.extname(baseName).toLowerCase();
  const contentType = MIME_MAP[ext] || "application/octet-stream";
  const fileBuffer = fs.readFileSync(fullPath);

  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

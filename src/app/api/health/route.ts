import { NextResponse } from "next/server";
import { getAppMode, isSupabaseConfigured } from "@/config/site";
import { getActiveDemoStorageBackend } from "@/lib/data/demo-store";

export async function GET() {
  const mode = getAppMode();
  return NextResponse.json({
    status: "ok",
    mode,
    demoStorage: mode === "demo" ? getActiveDemoStorageBackend() : null,
    supabaseConfigured: isSupabaseConfigured(),
    timestamp: new Date().toISOString(),
  });
}

import { NextResponse } from "next/server";
import { getAppMode } from "@/config/site";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    mode: getAppMode(),
    timestamp: new Date().toISOString(),
  });
}

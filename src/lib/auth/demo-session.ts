import crypto from "crypto";
import { cookies } from "next/headers";
import { getAppMode } from "@/config/site";

export const DEMO_COOKIE_NAME = "velox_demo_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

const globalForDemoAuth = globalThis as typeof globalThis & {
  __veloxDemoSessionSecret?: string;
};

function getSessionSecret(): string {
  if (process.env.DEMO_SESSION_SECRET && process.env.DEMO_SESSION_SECRET.length >= 16) {
    return process.env.DEMO_SESSION_SECRET;
  }
  // Deterministic fallback ONLY for demo mode so cookies remain valid across
  // serverless function instances (e.g. Netlify) even before DEMO_SESSION_SECRET is set.
  if (!globalForDemoAuth.__veloxDemoSessionSecret) {
    const scope =
      process.env.SITE_ID ||
      process.env.URL ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "local-demo";
    const seed = `velox-demo-only:${scope}:${getDemoAdminCredentials().password}`;
    globalForDemoAuth.__veloxDemoSessionSecret = crypto
      .createHash("sha256")
      .update(seed)
      .digest("hex");
  }
  return globalForDemoAuth.__veloxDemoSessionSecret;
}

export function getDemoAdminCredentials(): { email: string; password: string } {
  return {
    email: (process.env.DEMO_ADMIN_EMAIL || "admin@velox-demo.local").toLowerCase().trim(),
    password: process.env.DEMO_ADMIN_PASSWORD || "VeloxDemo!2026",
  };
}

export function verifyDemoCredentials(email: string, password: string): boolean {
  if (getAppMode() !== "demo") return false;
  const configured = getDemoAdminCredentials();
  const normalizedEmail = email.toLowerCase().trim();
  const emailBuf = Buffer.from(normalizedEmail);
  const expectedEmailBuf = Buffer.from(configured.email);
  const passBuf = Buffer.from(password);
  const expectedPassBuf = Buffer.from(configured.password);

  const emailMatch =
    emailBuf.length === expectedEmailBuf.length &&
    crypto.timingSafeEqual(emailBuf, expectedEmailBuf);
  const passMatch =
    passBuf.length === expectedPassBuf.length &&
    crypto.timingSafeEqual(passBuf, expectedPassBuf);

  return emailMatch && passMatch;
}

interface DemoSessionPayload {
  sub: string;
  email: string;
  role: "admin";
  displayName: string;
  exp: number;
}

function signPayload(data: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");
}

export function createDemoSessionToken(email: string): string {
  const payload: DemoSessionPayload = {
    sub: "demo-admin-001",
    email,
    role: "admin",
    displayName: "Demo Administrator",
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifyDemoSessionToken(token: string | undefined): DemoSessionPayload | null {
  if (!token || getAppMode() !== "demo") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = signPayload(encoded);
  const providedBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as DemoSessionPayload;
    if (!payload.exp || payload.exp < Date.now() || payload.role !== "admin") {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function getDemoAdminSession(): Promise<DemoSessionPayload | null> {
  if (getAppMode() !== "demo") return null;
  const store = await cookies();
  const token = store.get(DEMO_COOKIE_NAME)?.value;
  return verifyDemoSessionToken(token);
}

export async function setDemoSessionCookie(email: string): Promise<void> {
  const store = await cookies();
  const token = createDemoSessionToken(email);
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.URL ||
    process.env.DEPLOY_PRIME_URL ||
    "";
  const isHttps = siteUrl.startsWith("https://") || Boolean(process.env.NETLIFY);
  store.set(DEMO_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export async function clearDemoSessionCookie(): Promise<void> {
  const store = await cookies();
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.URL ||
    process.env.DEPLOY_PRIME_URL ||
    "";
  const isHttps = siteUrl.startsWith("https://") || Boolean(process.env.NETLIFY);
  store.set(DEMO_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
}

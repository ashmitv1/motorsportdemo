import fs from "fs";
import os from "os";
import path from "path";
import type {
  AboutContent,
  Article,
  ContactSettings,
  Driver,
  Enquiry,
  MediaItem,
  MotorsportEvent,
  RaceResult,
} from "@/types/database";
import {
  DEMO_ABOUT_CONTENT,
  DEMO_ARTICLES,
  DEMO_CONTACT_SETTINGS,
  DEMO_DRIVERS,
  DEMO_ENQUIRIES,
  DEMO_EVENTS,
  DEMO_MEDIA,
  DEMO_RESULTS,
} from "@/lib/data/demo-seed";

export interface DemoDatabaseState {
  version: number;
  drivers: Driver[];
  events: MotorsportEvent[];
  results: RaceResult[];
  media: MediaItem[];
  articles: Article[];
  enquiries: Enquiry[];
  settings: {
    contact: ContactSettings;
    about: AboutContent;
  };
}

export type DemoStorageBackend = "local" | "tmp" | "memory";

const globalForDemoStore = globalThis as typeof globalThis & {
  __veloxDemoMemoryStore?: DemoDatabaseState;
  __veloxDemoStorageBackend?: DemoStorageBackend;
};

function isServerlessRuntime(): boolean {
  return Boolean(
    process.env.NETLIFY ||
      process.env.NETLIFY_LOCAL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.LAMBDA_TASK_ROOT ||
      process.env.VERCEL
  );
}

function getPreferredDemoDir(): string {
  // Serverless environments (Netlify, AWS Lambda, Vercel) mount process.cwd() read-only.
  if (isServerlessRuntime()) {
    return path.join(os.tmpdir(), "velox-demo-data");
  }
  return path.join(process.cwd(), ".demo-data");
}

function getDbPath(dir: string): string {
  return path.join(dir, "store.json");
}

export function getDemoUploadsDir(): string {
  return path.join(getPreferredDemoDir(), "uploads");
}

export const DEMO_UPLOADS_DIR = getDemoUploadsDir();

export function getActiveDemoStorageBackend(): DemoStorageBackend {
  if (globalForDemoStore.__veloxDemoStorageBackend) {
    return globalForDemoStore.__veloxDemoStorageBackend;
  }
  return isServerlessRuntime() ? "tmp" : "local";
}

function createInitialState(): DemoDatabaseState {
  return {
    version: 1,
    drivers: structuredClone(DEMO_DRIVERS),
    events: structuredClone(DEMO_EVENTS),
    results: structuredClone(DEMO_RESULTS),
    media: structuredClone(DEMO_MEDIA),
    articles: structuredClone(DEMO_ARTICLES),
    enquiries: structuredClone(DEMO_ENQUIRIES),
    settings: {
      contact: structuredClone(DEMO_CONTACT_SETTINGS),
      about: structuredClone(DEMO_ABOUT_CONTENT),
    },
  };
}

function ensureDirSafe(dir: string): boolean {
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    return true;
  } catch {
    return false;
  }
}

function resolveWritableDir(): { dir: string; backend: DemoStorageBackend } | null {
  const preferred = getPreferredDemoDir();
  if (ensureDirSafe(preferred)) {
    return { dir: preferred, backend: isServerlessRuntime() ? "tmp" : "local" };
  }
  const tmpFallback = path.join(os.tmpdir(), "velox-demo-data");
  if (tmpFallback !== preferred && ensureDirSafe(tmpFallback)) {
    return { dir: tmpFallback, backend: "tmp" };
  }
  return null;
}

export function ensureDemoUploadsDir(): string | null {
  const resolved = resolveWritableDir();
  if (!resolved) return null;
  const uploadsDir = path.join(resolved.dir, "uploads");
  return ensureDirSafe(uploadsDir) ? uploadsDir : null;
}

export function readDemoStore(): DemoDatabaseState {
  const resolved = resolveWritableDir();
  if (!resolved) {
    globalForDemoStore.__veloxDemoStorageBackend = "memory";
    if (!globalForDemoStore.__veloxDemoMemoryStore) {
      globalForDemoStore.__veloxDemoMemoryStore = createInitialState();
    }
    return globalForDemoStore.__veloxDemoMemoryStore;
  }

  globalForDemoStore.__veloxDemoStorageBackend = resolved.backend;
  const dbPath = getDbPath(resolved.dir);

  if (!fs.existsSync(dbPath)) {
    const initial = globalForDemoStore.__veloxDemoMemoryStore ?? createInitialState();
    globalForDemoStore.__veloxDemoMemoryStore = initial;
    try {
      fs.writeFileSync(dbPath, JSON.stringify(initial, null, 2), "utf8");
    } catch {
      globalForDemoStore.__veloxDemoStorageBackend = "memory";
    }
    return initial;
  }

  try {
    const raw = fs.readFileSync(dbPath, "utf8");
    const parsed = JSON.parse(raw) as DemoDatabaseState;
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.drivers)) {
      throw new Error("Invalid demo store format");
    }
    globalForDemoStore.__veloxDemoMemoryStore = parsed;
    return parsed;
  } catch {
    const reset = globalForDemoStore.__veloxDemoMemoryStore ?? createInitialState();
    globalForDemoStore.__veloxDemoMemoryStore = reset;
    try {
      fs.writeFileSync(dbPath, JSON.stringify(reset, null, 2), "utf8");
    } catch {
      globalForDemoStore.__veloxDemoStorageBackend = "memory";
    }
    return reset;
  }
}

export function writeDemoStore(state: DemoDatabaseState): void {
  globalForDemoStore.__veloxDemoMemoryStore = state;
  const resolved = resolveWritableDir();
  if (!resolved) {
    globalForDemoStore.__veloxDemoStorageBackend = "memory";
    return;
  }

  globalForDemoStore.__veloxDemoStorageBackend = resolved.backend;
  const dbPath = getDbPath(resolved.dir);
  const tmpPath = `${dbPath}.tmp`;

  try {
    fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), "utf8");
    fs.renameSync(tmpPath, dbPath);
  } catch {
    try {
      fs.writeFileSync(dbPath, JSON.stringify(state, null, 2), "utf8");
    } catch {
      globalForDemoStore.__veloxDemoStorageBackend = "memory";
    }
  }
}

export function resetDemoStore(): DemoDatabaseState {
  const initial = createInitialState();
  writeDemoStore(initial);
  return initial;
}

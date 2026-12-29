import fs from "fs";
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

const DEMO_DIR = path.join(process.cwd(), ".demo-data");
const DEMO_DB_PATH = path.join(DEMO_DIR, "store.json");
export const DEMO_UPLOADS_DIR = path.join(DEMO_DIR, "uploads");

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

function ensureDemoDir(): void {
  if (!fs.existsSync(DEMO_DIR)) {
    fs.mkdirSync(DEMO_DIR, { recursive: true });
  }
  if (!fs.existsSync(DEMO_UPLOADS_DIR)) {
    fs.mkdirSync(DEMO_UPLOADS_DIR, { recursive: true });
  }
}

export function readDemoStore(): DemoDatabaseState {
  ensureDemoDir();
  if (!fs.existsSync(DEMO_DB_PATH)) {
    const initial = createInitialState();
    fs.writeFileSync(DEMO_DB_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(DEMO_DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as DemoDatabaseState;
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.drivers)) {
      throw new Error("Invalid demo store format");
    }
    return parsed;
  } catch {
    const reset = createInitialState();
    fs.writeFileSync(DEMO_DB_PATH, JSON.stringify(reset, null, 2), "utf8");
    return reset;
  }
}

export function writeDemoStore(state: DemoDatabaseState): void {
  ensureDemoDir();
  const tmpPath = `${DEMO_DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), "utf8");
  fs.renameSync(tmpPath, DEMO_DB_PATH);
}

export function resetDemoStore(): DemoDatabaseState {
  const initial = createInitialState();
  writeDemoStore(initial);
  return initial;
}

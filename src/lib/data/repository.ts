import crypto from "crypto";
import { getAppMode, ITEMS_PER_PAGE } from "@/config/site";
import { readDemoStore, writeDemoStore } from "@/lib/data/demo-store";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AboutContent,
  Article,
  ArticleCategory,
  ContactSettings,
  DashboardMetrics,
  Driver,
  Enquiry,
  EnquiryStatus,
  EnquiryType,
  EventStatus,
  EventType,
  MediaItem,
  MotorsportEvent,
  PaginatedResult,
  PublicationStatus,
  RaceResult,
  RaceResultWithEvent,
} from "@/types/database";

/**
 * Dual-mode data repository.
 * - APP_MODE=demo       => local persistent JSON store (.demo-data/store.json)
 * - APP_MODE=production => Supabase PostgreSQL (NO silent fallback to demo mode)
 */

function paginate<T>(items: T[], page: number, pageSize = ITEMS_PER_PAGE): PaginatedResult<T> {
  const safePageSize = Math.max(1, Math.min(pageSize, 100));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const start = (safePage - 1) * safePageSize;
  return {
    items: items.slice(start, start + safePageSize),
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
  };
}

function nowIso(): string {
  return new Date().toISOString();
}

function isMediaPathReferenced(
  assetPath: string,
  state: {
    drivers: Driver[];
    events: MotorsportEvent[];
    articles: Article[];
    media: MediaItem[];
  },
  excludeMediaId?: string
): boolean {
  if (!assetPath) return false;
  if (state.drivers.some((d) => d.photo_path === assetPath)) return true;
  if (state.events.some((e) => e.cover_path === assetPath)) return true;
  if (state.articles.some((a) => a.cover_path === assetPath)) return true;
  if (
    state.media.some(
      (m) =>
        m.id !== excludeMediaId &&
        (m.asset_path === assetPath || m.thumbnail_path === assetPath)
    )
  ) {
    return true;
  }
  return false;
}

// ==============================================================================
// PUBLIC READS (strictly published content only)
// ==============================================================================

export async function getContactSettings(): Promise<ContactSettings> {
  if (getAppMode() === "demo") {
    return readDemoStore().settings.contact;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "contact")
    .eq("is_public", true)
    .single();
  if (error || !data?.value) {
    throw new Error("Unable to load contact settings from Supabase.");
  }
  return data.value as ContactSettings;
}

export async function getAboutContent(): Promise<AboutContent> {
  if (getAppMode() === "demo") {
    return readDemoStore().settings.about;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "about")
    .eq("is_public", true)
    .single();
  if (error || !data?.value) {
    throw new Error("Unable to load about content from Supabase.");
  }
  return data.value as AboutContent;
}

export async function getPublishedDrivers(options?: {
  category?: string;
  featuredOnly?: boolean;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResult<Driver>> {
  const page = options?.page ?? 1;
  const pageSize = options?.pageSize ?? ITEMS_PER_PAGE;

  if (getAppMode() === "demo") {
    let list = readDemoStore().drivers.filter((d) => d.publication_status === "published");
    if (options?.category && options.category !== "all") {
      list = list.filter((d) => d.category === options.category);
    }
    if (options?.featuredOnly) {
      list = list.filter((d) => d.is_featured);
    }
    list.sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
    return paginate(list, page, pageSize);
  }

  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("drivers")
    .select("*", { count: "exact" })
    .eq("publication_status", "published")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (options?.category && options.category !== "all") {
    query = query.eq("category", options.category);
  }
  if (options?.featuredOnly) {
    query = query.eq("is_featured", true);
  }

  const from = (Math.max(1, page) - 1) * pageSize;
  const { data, count, error } = await query.range(from, from + pageSize - 1);
  if (error) throw new Error(error.message);
  const total = count ?? 0;
  return {
    items: (data as Driver[]) ?? [],
    total,
    page: Math.max(1, page),
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getPublishedDriverBySlug(slug: string): Promise<Driver | null> {
  if (getAppMode() === "demo") {
    const found = readDemoStore().drivers.find(
      (d) => d.slug === slug && d.publication_status === "published"
    );
    return found ?? null;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("drivers")
    .select("*")
    .eq("slug", slug)
    .eq("publication_status", "published")
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Driver | null) ?? null;
}

export async function getPublishedEvents(options?: {
  type?: EventType | "all";
  category?: string;
  timeframe?: "upcoming" | "past" | "all";
  year?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResult<MotorsportEvent>> {
  const page = options?.page ?? 1;
  const pageSize = options?.pageSize ?? ITEMS_PER_PAGE;
  const nowMs = Date.now();

  if (getAppMode() === "demo") {
    let list = readDemoStore().events.filter((e) => e.publication_status === "published");
    if (options?.type && options.type !== "all") {
      list = list.filter((e) => e.type === options.type);
    }
    if (options?.category && options.category !== "all") {
      list = list.filter((e) => e.category === options.category);
    }
    if (options?.timeframe === "upcoming") {
      list = list.filter((e) => new Date(e.start_at).getTime() >= nowMs);
      list.sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime());
    } else if (options?.timeframe === "past") {
      list = list.filter((e) => new Date(e.start_at).getTime() < nowMs);
      list.sort((a, b) => new Date(b.start_at).getTime() - new Date(a.start_at).getTime());
    } else {
      // Show upcoming events first (soonest first), then past events (most recent first)
      list.sort((a, b) => {
        const aTime = new Date(a.start_at).getTime();
        const bTime = new Date(b.start_at).getTime();
        const aUp = aTime >= nowMs;
        const bUp = bTime >= nowMs;
        if (aUp && !bUp) return -1;
        if (!aUp && bUp) return 1;
        if (aUp && bUp) return aTime - bTime;
        return bTime - aTime;
      });
    }
    if (options?.year && options.year !== "all") {
      list = list.filter((e) => e.start_at.startsWith(options.year!));
    }
    return paginate(list, page, pageSize);
  }

  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("events")
    .select("*", { count: "exact" })
    .eq("publication_status", "published");

  if (options?.type && options.type !== "all") {
    query = query.eq("type", options.type);
  }
  if (options?.category && options.category !== "all") {
    query = query.eq("category", options.category);
  }
  if (options?.timeframe === "upcoming") {
    query = query
      .gte("start_at", new Date().toISOString())
      .order("start_at", { ascending: true });
  } else if (options?.timeframe === "past") {
    query = query
      .lt("start_at", new Date().toISOString())
      .order("start_at", { ascending: false });
  } else {
    query = query.order("start_at", { ascending: true });
  }
  if (options?.year && /^\d{4}$/.test(options.year)) {
    query = query
      .gte("start_at", `${options.year}-01-01T00:00:00.000Z`)
      .lte("start_at", `${options.year}-12-31T23:59:59.999Z`);
  }

  const from = (Math.max(1, page) - 1) * pageSize;
  const { data, count, error } = await query.range(from, from + pageSize - 1);
  if (error) throw new Error(error.message);
  const total = count ?? 0;
  return {
    items: (data as MotorsportEvent[]) ?? [],
    total,
    page: Math.max(1, page),
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getPublishedEventBySlug(slug: string): Promise<MotorsportEvent | null> {
  if (getAppMode() === "demo") {
    const found = readDemoStore().events.find(
      (e) => e.slug === slug && e.publication_status === "published"
    );
    return found ?? null;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("slug", slug)
    .eq("publication_status", "published")
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as MotorsportEvent | null) ?? null;
}

export async function getNextUpcomingEvent(): Promise<MotorsportEvent | null> {
  const res = await getPublishedEvents({ timeframe: "upcoming", page: 1, pageSize: 1 });
  return res.items[0] ?? null;
}

export async function getPublishedResults(options?: {
  eventId?: string;
  driverId?: string;
  category?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResult<RaceResultWithEvent>> {
  const page = options?.page ?? 1;
  const pageSize = options?.pageSize ?? 50;

  if (getAppMode() === "demo") {
    const store = readDemoStore();
    const publishedEventMap = new Map(
      store.events
        .filter((e) => e.publication_status === "published")
        .map((e) => [e.id, e])
    );
    const publishedDriverMap = new Map(
      store.drivers
        .filter((d) => d.publication_status === "published")
        .map((d) => [d.id, d])
    );

    let list: RaceResultWithEvent[] = store.results
      .filter(
        (r) =>
          r.publication_status === "published" && publishedEventMap.has(r.event_id)
      )
      .map((r) => {
        const evt = publishedEventMap.get(r.event_id)!;
        const drv = r.driver_id ? publishedDriverMap.get(r.driver_id) : undefined;
        return {
          ...r,
          event_title: evt.title,
          event_slug: evt.slug,
          event_start_at: evt.start_at,
          event_type: evt.type,
          driver_slug: drv?.slug ?? null,
        };
      });

    if (options?.eventId && options.eventId !== "all") {
      list = list.filter((r) => r.event_id === options.eventId);
    }
    if (options?.driverId) {
      list = list.filter((r) => r.driver_id === options.driverId);
    }
    if (options?.category && options.category !== "all") {
      list = list.filter((r) => r.category === options.category);
    }

    list.sort((a, b) => {
      const dateDiff =
        new Date(b.event_start_at || 0).getTime() -
        new Date(a.event_start_at || 0).getTime();
      if (dateDiff !== 0) return dateDiff;
      const posA = a.position ?? 9999;
      const posB = b.position ?? 9999;
      return posA - posB;
    });

    return paginate(list, page, pageSize);
  }

  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("results")
    .select(
      "*, events!inner(title, slug, start_at, type, publication_status), drivers(slug, publication_status)",
      { count: "exact" }
    )
    .eq("publication_status", "published")
    .eq("events.publication_status", "published")
    .order("position", { ascending: true, nullsFirst: false });

  if (options?.eventId && options.eventId !== "all") {
    query = query.eq("event_id", options.eventId);
  }
  if (options?.driverId) {
    query = query.eq("driver_id", options.driverId);
  }
  if (options?.category && options.category !== "all") {
    query = query.eq("category", options.category);
  }

  const from = (Math.max(1, page) - 1) * pageSize;
  const { data, count, error } = await query.range(from, from + pageSize - 1);
  if (error) throw new Error(error.message);

  const items: RaceResultWithEvent[] = (data ?? []).map((row: Record<string, unknown>) => {
    const evt = row.events as { title?: string; slug?: string; start_at?: string; type?: EventType } | null;
    const drv = row.drivers as { slug?: string; publication_status?: string } | null;
    return {
      ...(row as unknown as RaceResult),
      event_title: evt?.title,
      event_slug: evt?.slug,
      event_start_at: evt?.start_at,
      event_type: evt?.type,
      driver_slug: drv?.publication_status === "published" ? (drv.slug ?? null) : null,
    };
  });

  const total = count ?? 0;
  return {
    items,
    total,
    page: Math.max(1, page),
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getPublishedMedia(options?: {
  category?: string;
  featuredOnly?: boolean;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResult<MediaItem>> {
  const page = options?.page ?? 1;
  const pageSize = options?.pageSize ?? ITEMS_PER_PAGE;

  if (getAppMode() === "demo") {
    let list = readDemoStore().media.filter((m) => m.publication_status === "published");
    if (options?.category && options.category !== "all") {
      list = list.filter((m) => m.category === options.category);
    }
    if (options?.featuredOnly) {
      list = list.filter((m) => m.is_featured);
    }
    list.sort((a, b) => a.sort_order - b.sort_order);
    return paginate(list, page, pageSize);
  }

  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("media")
    .select("*", { count: "exact" })
    .eq("publication_status", "published")
    .order("sort_order", { ascending: true });

  if (options?.category && options.category !== "all") {
    query = query.eq("category", options.category);
  }
  if (options?.featuredOnly) {
    query = query.eq("is_featured", true);
  }

  const from = (Math.max(1, page) - 1) * pageSize;
  const { data, count, error } = await query.range(from, from + pageSize - 1);
  if (error) throw new Error(error.message);
  const total = count ?? 0;
  return {
    items: (data as MediaItem[]) ?? [],
    total,
    page: Math.max(1, page),
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getPublishedArticles(options?: {
  category?: ArticleCategory | "all";
  featuredOnly?: boolean;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResult<Article>> {
  const page = options?.page ?? 1;
  const pageSize = options?.pageSize ?? ITEMS_PER_PAGE;
  const nowMs = Date.now();

  if (getAppMode() === "demo") {
    let list = readDemoStore().articles.filter(
      (a) =>
        a.publication_status === "published" &&
        (!a.published_at || new Date(a.published_at).getTime() <= nowMs)
    );
    if (options?.category && options.category !== "all") {
      list = list.filter((a) => a.category === options.category);
    }
    if (options?.featuredOnly) {
      list = list.filter((a) => a.is_featured);
    }
    list.sort(
      (a, b) =>
        new Date(b.published_at || b.created_at).getTime() -
        new Date(a.published_at || a.created_at).getTime()
    );
    return paginate(list, page, pageSize);
  }

  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("articles")
    .select("*", { count: "exact" })
    .eq("publication_status", "published")
    .order("published_at", { ascending: false, nullsFirst: false });

  if (options?.category && options.category !== "all") {
    query = query.eq("category", options.category);
  }
  if (options?.featuredOnly) {
    query = query.eq("is_featured", true);
  }

  const from = (Math.max(1, page) - 1) * pageSize;
  const { data, count, error } = await query.range(from, from + pageSize - 1);
  if (error) throw new Error(error.message);
  const total = count ?? 0;
  return {
    items: (data as Article[]) ?? [],
    total,
    page: Math.max(1, page),
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getPublishedArticleBySlug(slug: string): Promise<Article | null> {
  if (getAppMode() === "demo") {
    const nowMs = Date.now();
    const found = readDemoStore().articles.find(
      (a) =>
        a.slug === slug &&
        a.publication_status === "published" &&
        (!a.published_at || new Date(a.published_at).getTime() <= nowMs)
    );
    return found ?? null;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("slug", slug)
    .eq("publication_status", "published")
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Article | null) ?? null;
}

// ==============================================================================
// PUBLIC ENQUIRY INSERT (server endpoint only)
// ==============================================================================

export async function createEnquiryRecord(input: {
  type: EnquiryType;
  name: string;
  company?: string | null;
  email?: string | null;
  phone?: string | null;
  interest?: string | null;
  subject?: string | null;
  message: string;
}): Promise<{ id: string }> {
  const payload = {
    type: input.type,
    name: input.name,
    company: input.company || null,
    email: input.email || null,
    phone: input.phone || null,
    interest: input.interest || null,
    subject: input.subject || null,
    message: input.message,
    status: "new" as EnquiryStatus,
  };

  if (getAppMode() === "demo") {
    const store = readDemoStore();
    const ts = nowIso();
    const record: Enquiry = {
      id: crypto.randomUUID(),
      ...payload,
      created_at: ts,
      updated_at: ts,
    };
    store.enquiries.unshift(record);
    writeDemoStore(store);
    return { id: record.id };
  }

  // Production: uses service_role strictly on the server after validation & rate-limit
  const adminClient = createSupabaseAdminClient();
  const { data, error } = await adminClient
    .from("enquiries")
    .insert(payload)
    .select("id")
    .single();
  if (error || !data) throw new Error(error?.message || "Failed to persist enquiry.");
  return { id: data.id as string };
}

// ==============================================================================
// ADMIN READS & METRICS (caller MUST have already called requireAdmin())
// ==============================================================================

export async function getAdminDashboardMetrics(): Promise<DashboardMetrics> {
  if (getAppMode() === "demo") {
    const store = readDemoStore();
    const nowMs = Date.now();
    const publishedEventIds = new Set(
      store.events
        .filter((e) => e.publication_status === "published")
        .map((e) => e.id)
    );
    const sortedEnquiries = [...store.enquiries].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    return {
      totalDrivers: store.drivers.filter((d) => d.publication_status !== "archived").length,
      publishedDrivers: store.drivers.filter((d) => d.publication_status === "published").length,
      upcomingEvents: store.events.filter(
        (e) =>
          e.publication_status !== "archived" &&
          new Date(e.start_at).getTime() >= nowMs
      ).length,
      publishedResults: store.results.filter(
        (r) =>
          r.publication_status === "published" && publishedEventIds.has(r.event_id)
      ).length,
      publishedArticles: store.articles.filter((a) => a.publication_status === "published").length,
      totalMedia: store.media.filter((m) => m.publication_status !== "archived").length,
      totalEnquiries: store.enquiries.length,
      newEnquiries: store.enquiries.filter((e) => e.status === "new").length,
      newB2BEnquiries: store.enquiries.filter(
        (e) => e.type === "b2b" && e.status === "new"
      ).length,
      recentEnquiries: sortedEnquiries.slice(0, 5),
    };
  }

  const supabase = await createSupabaseServerClient();
  const [
    driversAll,
    driversPub,
    eventsUp,
    resultsPub,
    articlesPub,
    mediaAll,
    enqAll,
    enqNew,
    enqB2bNew,
    recentEnq,
  ] = await Promise.all([
    supabase.from("drivers").select("id", { count: "exact", head: true }).neq("publication_status", "archived"),
    supabase.from("drivers").select("id", { count: "exact", head: true }).eq("publication_status", "published"),
    supabase.from("events").select("id", { count: "exact", head: true }).neq("publication_status", "archived").gte("start_at", nowIso()),
    supabase.from("results").select("id", { count: "exact", head: true }).eq("publication_status", "published"),
    supabase.from("articles").select("id", { count: "exact", head: true }).eq("publication_status", "published"),
    supabase.from("media").select("id", { count: "exact", head: true }).neq("publication_status", "archived"),
    supabase.from("enquiries").select("id", { count: "exact", head: true }),
    supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("type", "b2b").eq("status", "new"),
    supabase.from("enquiries").select("*").order("created_at", { ascending: false }).limit(5),
  ]);

  return {
    totalDrivers: driversAll.count ?? 0,
    publishedDrivers: driversPub.count ?? 0,
    upcomingEvents: eventsUp.count ?? 0,
    publishedResults: resultsPub.count ?? 0,
    publishedArticles: articlesPub.count ?? 0,
    totalMedia: mediaAll.count ?? 0,
    totalEnquiries: enqAll.count ?? 0,
    newEnquiries: enqNew.count ?? 0,
    newB2BEnquiries: enqB2bNew.count ?? 0,
    recentEnquiries: (recentEnq.data as Enquiry[]) ?? [],
  };
}

export async function adminListDrivers(): Promise<Driver[]> {
  if (getAppMode() === "demo") {
    return [...readDemoStore().drivers].sort(
      (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name)
    );
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("drivers")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw new Error(error.message);
  return (data as Driver[]) ?? [];
}

export async function adminSaveDriver(
  id: string | null,
  input: Omit<Driver, "id" | "created_at" | "updated_at" | "published_at">
): Promise<Driver> {
  if (getAppMode() === "demo") {
    const store = readDemoStore();
    const conflict = store.drivers.find((d) => d.slug === input.slug && d.id !== id);
    if (conflict) throw new Error("A driver with this slug already exists.");

    const ts = nowIso();
    if (id) {
      const idx = store.drivers.findIndex((d) => d.id === id);
      if (idx === -1) throw new Error("Driver record not found.");
      const existing = store.drivers[idx]!;
      const updated: Driver = {
        ...existing,
        ...input,
        published_at:
          input.publication_status === "published"
            ? existing.published_at || ts
            : existing.published_at,
        updated_at: ts,
      };
      store.drivers[idx] = updated;
      writeDemoStore(store);
      return updated;
    }

    const created: Driver = {
      id: crypto.randomUUID(),
      ...input,
      published_at: input.publication_status === "published" ? ts : null,
      created_at: ts,
      updated_at: ts,
    };
    store.drivers.push(created);
    writeDemoStore(store);
    return created;
  }

  const supabase = await createSupabaseServerClient();
  const payload = {
    ...input,
    ...(input.publication_status === "published" ? { published_at: nowIso() } : {}),
  };
  if (id) {
    const { data, error } = await supabase
      .from("drivers")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Driver;
  }
  const { data, error } = await supabase
    .from("drivers")
    .insert(payload)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as Driver;
}

export async function adminSetDriverStatus(id: string, status: PublicationStatus): Promise<void> {
  if (getAppMode() === "demo") {
    const store = readDemoStore();
    const item = store.drivers.find((d) => d.id === id);
    if (!item) throw new Error("Driver not found.");
    item.publication_status = status;
    if (status === "published" && !item.published_at) item.published_at = nowIso();
    item.updated_at = nowIso();
    writeDemoStore(store);
    return;
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("drivers")
    .update({
      publication_status: status,
      ...(status === "published" ? { published_at: nowIso() } : {}),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function adminListEvents(): Promise<MotorsportEvent[]> {
  if (getAppMode() === "demo") {
    return [...readDemoStore().events].sort(
      (a, b) => new Date(b.start_at).getTime() - new Date(a.start_at).getTime()
    );
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("start_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as MotorsportEvent[]) ?? [];
}

export async function adminSaveEvent(
  id: string | null,
  input: Omit<MotorsportEvent, "id" | "created_at" | "updated_at" | "published_at">
): Promise<MotorsportEvent> {
  if (getAppMode() === "demo") {
    const store = readDemoStore();
    const conflict = store.events.find((e) => e.slug === input.slug && e.id !== id);
    if (conflict) throw new Error("An event with this slug already exists.");

    const ts = nowIso();
    if (id) {
      const idx = store.events.findIndex((e) => e.id === id);
      if (idx === -1) throw new Error("Event not found.");
      const existing = store.events[idx]!;
      const updated: MotorsportEvent = {
        ...existing,
        ...input,
        published_at:
          input.publication_status === "published"
            ? existing.published_at || ts
            : existing.published_at,
        updated_at: ts,
      };
      store.events[idx] = updated;
      writeDemoStore(store);
      return updated;
    }

    const created: MotorsportEvent = {
      id: crypto.randomUUID(),
      ...input,
      published_at: input.publication_status === "published" ? ts : null,
      created_at: ts,
      updated_at: ts,
    };
    store.events.push(created);
    writeDemoStore(store);
    return created;
  }

  const supabase = await createSupabaseServerClient();
  const payload = {
    ...input,
    ...(input.publication_status === "published" ? { published_at: nowIso() } : {}),
  };
  if (id) {
    const { data, error } = await supabase
      .from("events")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as MotorsportEvent;
  }
  const { data, error } = await supabase
    .from("events")
    .insert(payload)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as MotorsportEvent;
}

export async function adminSetEventStatus(
  id: string,
  publicationStatus?: PublicationStatus,
  eventStatus?: EventStatus
): Promise<void> {
  if (getAppMode() === "demo") {
    const store = readDemoStore();
    const item = store.events.find((e) => e.id === id);
    if (!item) throw new Error("Event not found.");
    if (publicationStatus) {
      item.publication_status = publicationStatus;
      if (publicationStatus === "published" && !item.published_at) item.published_at = nowIso();
    }
    if (eventStatus) item.status = eventStatus;
    item.updated_at = nowIso();
    writeDemoStore(store);
    return;
  }
  const supabase = await createSupabaseServerClient();
  const update: Record<string, unknown> = {};
  if (publicationStatus) {
    update.publication_status = publicationStatus;
    if (publicationStatus === "published") update.published_at = nowIso();
  }
  if (eventStatus) update.status = eventStatus;
  const { error } = await supabase.from("events").update(update).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function adminListResults(): Promise<RaceResultWithEvent[]> {
  if (getAppMode() === "demo") {
    const store = readDemoStore();
    const eventMap = new Map(store.events.map((e) => [e.id, e]));
    const driverMap = new Map(store.drivers.map((d) => [d.id, d]));
    return store.results
      .map((r) => {
        const evt = eventMap.get(r.event_id);
        const drv = r.driver_id ? driverMap.get(r.driver_id) : undefined;
        return {
          ...r,
          event_title: evt?.title || "Unknown Event",
          event_slug: evt?.slug,
          event_start_at: evt?.start_at,
          driver_slug: drv?.slug ?? null,
        };
      })
      .sort((a, b) => {
        const diff =
          new Date(b.event_start_at || 0).getTime() -
          new Date(a.event_start_at || 0).getTime();
        if (diff !== 0) return diff;
        return (a.position ?? 9999) - (b.position ?? 9999);
      });
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("results")
    .select("*, events(title, slug, start_at), drivers(slug)")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row: Record<string, unknown>) => {
    const evt = row.events as { title?: string; slug?: string; start_at?: string } | null;
    const drv = row.drivers as { slug?: string } | null;
    return {
      ...(row as unknown as RaceResult),
      event_title: evt?.title || "Unknown Event",
      event_slug: evt?.slug,
      event_start_at: evt?.start_at,
      driver_slug: drv?.slug ?? null,
    };
  });
}

export async function adminSaveResult(
  id: string | null,
  input: Omit<RaceResult, "id" | "created_at" | "updated_at" | "published_at">
): Promise<RaceResult> {
  if (getAppMode() === "demo") {
    const store = readDemoStore();
    if (!store.events.some((e) => e.id === input.event_id)) {
      throw new Error("Referenced event does not exist (orphaned result rejected).");
    }
    if (
      input.position !== null &&
      input.position !== undefined &&
      input.publication_status !== "archived"
    ) {
      const dup = store.results.find(
        (r) =>
          r.id !== id &&
          r.event_id === input.event_id &&
          r.category === input.category &&
          r.position === input.position &&
          r.publication_status !== "archived"
      );
      if (dup) {
        throw new Error(
          `Position #${input.position} is already assigned in ${input.category} for this event.`
        );
      }
    }

    const ts = nowIso();
    if (id) {
      const idx = store.results.findIndex((r) => r.id === id);
      if (idx === -1) throw new Error("Result record not found.");
      const existing = store.results[idx]!;
      const updated: RaceResult = {
        ...existing,
        ...input,
        published_at:
          input.publication_status === "published"
            ? existing.published_at || ts
            : existing.published_at,
        updated_at: ts,
      };
      store.results[idx] = updated;
      writeDemoStore(store);
      return updated;
    }

    const created: RaceResult = {
      id: crypto.randomUUID(),
      ...input,
      published_at: input.publication_status === "published" ? ts : null,
      created_at: ts,
      updated_at: ts,
    };
    store.results.push(created);
    writeDemoStore(store);
    return created;
  }

  const supabase = await createSupabaseServerClient();
  const payload = {
    ...input,
    ...(input.publication_status === "published" ? { published_at: nowIso() } : {}),
  };
  if (id) {
    const { data, error } = await supabase
      .from("results")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as RaceResult;
  }
  const { data, error } = await supabase
    .from("results")
    .insert(payload)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as RaceResult;
}

export async function adminSetResultStatus(id: string, status: PublicationStatus): Promise<void> {
  if (getAppMode() === "demo") {
    const store = readDemoStore();
    const item = store.results.find((r) => r.id === id);
    if (!item) throw new Error("Result not found.");
    item.publication_status = status;
    if (status === "published" && !item.published_at) item.published_at = nowIso();
    item.updated_at = nowIso();
    writeDemoStore(store);
    return;
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("results")
    .update({
      publication_status: status,
      ...(status === "published" ? { published_at: nowIso() } : {}),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function adminListMedia(): Promise<MediaItem[]> {
  if (getAppMode() === "demo") {
    return [...readDemoStore().media].sort((a, b) => a.sort_order - b.sort_order);
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("media")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) throw new Error(error.message);
  return (data as MediaItem[]) ?? [];
}

export async function adminSaveMedia(
  id: string | null,
  input: Omit<MediaItem, "id" | "created_at" | "updated_at" | "published_at">
): Promise<MediaItem> {
  if (getAppMode() === "demo") {
    const store = readDemoStore();
    const ts = nowIso();
    if (id) {
      const idx = store.media.findIndex((m) => m.id === id);
      if (idx === -1) throw new Error("Media record not found.");
      const existing = store.media[idx]!;
      const updated: MediaItem = {
        ...existing,
        ...input,
        published_at:
          input.publication_status === "published"
            ? existing.published_at || ts
            : existing.published_at,
        updated_at: ts,
      };
      store.media[idx] = updated;
      writeDemoStore(store);
      return updated;
    }

    const created: MediaItem = {
      id: crypto.randomUUID(),
      ...input,
      published_at: input.publication_status === "published" ? ts : null,
      created_at: ts,
      updated_at: ts,
    };
    store.media.unshift(created);
    writeDemoStore(store);
    return created;
  }

  const supabase = await createSupabaseServerClient();
  const payload = {
    ...input,
    ...(input.publication_status === "published" ? { published_at: nowIso() } : {}),
  };
  if (id) {
    const { data, error } = await supabase
      .from("media")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as MediaItem;
  }
  const { data, error } = await supabase
    .from("media")
    .insert(payload)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as MediaItem;
}

export async function adminSetMediaStatus(id: string, status: PublicationStatus): Promise<void> {
  if (getAppMode() === "demo") {
    const store = readDemoStore();
    const item = store.media.find((m) => m.id === id);
    if (!item) throw new Error("Media item not found.");
    item.publication_status = status;
    if (status === "published" && !item.published_at) item.published_at = nowIso();
    item.updated_at = nowIso();
    writeDemoStore(store);
    return;
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("media")
    .update({
      publication_status: status,
      ...(status === "published" ? { published_at: nowIso() } : {}),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function adminDeleteUnusedMedia(id: string): Promise<void> {
  if (getAppMode() === "demo") {
    const store = readDemoStore();
    const idx = store.media.findIndex((m) => m.id === id);
    if (idx === -1) throw new Error("Media record not found.");
    const target = store.media[idx]!;
    if (target.asset_path && isMediaPathReferenced(target.asset_path, store, id)) {
      throw new Error(
        "This asset is referenced by another driver, event or article. Archive it instead of deleting."
      );
    }
    store.media.splice(idx, 1);
    writeDemoStore(store);
    return;
  }

  const supabase = await createSupabaseServerClient();
  const { data: target, error: findErr } = await supabase
    .from("media")
    .select("asset_path")
    .eq("id", id)
    .single();
  if (findErr || !target) throw new Error("Media record not found.");

  if (target.asset_path) {
    const [d, e, a] = await Promise.all([
      supabase.from("drivers").select("id", { count: "exact", head: true }).eq("photo_path", target.asset_path),
      supabase.from("events").select("id", { count: "exact", head: true }).eq("cover_path", target.asset_path),
      supabase.from("articles").select("id", { count: "exact", head: true }).eq("cover_path", target.asset_path),
    ]);
    if ((d.count ?? 0) + (e.count ?? 0) + (a.count ?? 0) > 0) {
      throw new Error("Cannot delete: asset is still referenced by published content.");
    }
  }

  const { error } = await supabase.from("media").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function adminListArticles(): Promise<Article[]> {
  if (getAppMode() === "demo") {
    return [...readDemoStore().articles].sort(
      (a, b) =>
        new Date(b.published_at || b.created_at).getTime() -
        new Date(a.published_at || a.created_at).getTime()
    );
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .order("published_at", { ascending: false, nullsFirst: false });
  if (error) throw new Error(error.message);
  return (data as Article[]) ?? [];
}

export async function adminSaveArticle(
  id: string | null,
  input: Omit<Article, "id" | "created_at" | "updated_at">
): Promise<Article> {
  if (getAppMode() === "demo") {
    const store = readDemoStore();
    const conflict = store.articles.find((a) => a.slug === input.slug && a.id !== id);
    if (conflict) throw new Error("An article with this slug already exists.");

    const ts = nowIso();
    if (id) {
      const idx = store.articles.findIndex((a) => a.id === id);
      if (idx === -1) throw new Error("Article not found.");
      const existing = store.articles[idx]!;
      const updated: Article = {
        ...existing,
        ...input,
        published_at:
          input.published_at ||
          (input.publication_status === "published" ? existing.published_at || ts : null),
        updated_at: ts,
      };
      store.articles[idx] = updated;
      writeDemoStore(store);
      return updated;
    }

    const created: Article = {
      id: crypto.randomUUID(),
      ...input,
      published_at:
        input.published_at || (input.publication_status === "published" ? ts : null),
      created_at: ts,
      updated_at: ts,
    };
    store.articles.unshift(created);
    writeDemoStore(store);
    return created;
  }

  const supabase = await createSupabaseServerClient();
  const payload = {
    ...input,
    published_at:
      input.published_at || (input.publication_status === "published" ? nowIso() : null),
  };
  if (id) {
    const { data, error } = await supabase
      .from("articles")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Article;
  }
  const { data, error } = await supabase
    .from("articles")
    .insert(payload)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as Article;
}

export async function adminSetArticleStatus(id: string, status: PublicationStatus): Promise<void> {
  if (getAppMode() === "demo") {
    const store = readDemoStore();
    const item = store.articles.find((a) => a.id === id);
    if (!item) throw new Error("Article not found.");
    item.publication_status = status;
    if (status === "published" && !item.published_at) item.published_at = nowIso();
    item.updated_at = nowIso();
    writeDemoStore(store);
    return;
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("articles")
    .update({
      publication_status: status,
      ...(status === "published" ? { published_at: nowIso() } : {}),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function adminListEnquiries(options?: {
  type?: EnquiryType | "all";
  status?: EnquiryStatus | "all";
}): Promise<Enquiry[]> {
  if (getAppMode() === "demo") {
    let list = [...readDemoStore().enquiries];
    if (options?.type && options.type !== "all") {
      list = list.filter((e) => e.type === options.type);
    }
    if (options?.status && options.status !== "all") {
      list = list.filter((e) => e.status === options.status);
    }
    return list.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("enquiries")
    .select("*")
    .order("created_at", { ascending: false });
  if (options?.type && options.type !== "all") query = query.eq("type", options.type);
  if (options?.status && options.status !== "all") query = query.eq("status", options.status);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data as Enquiry[]) ?? [];
}

export async function adminUpdateEnquiryStatus(
  id: string,
  status: EnquiryStatus
): Promise<void> {
  if (getAppMode() === "demo") {
    const store = readDemoStore();
    const item = store.enquiries.find((e) => e.id === id);
    if (!item) throw new Error("Enquiry not found.");
    item.status = status;
    item.updated_at = nowIso();
    writeDemoStore(store);
    return;
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("enquiries").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function adminSaveContactSettings(
  settings: ContactSettings
): Promise<ContactSettings> {
  if (getAppMode() === "demo") {
    const store = readDemoStore();
    store.settings.contact = settings;
    writeDemoStore(store);
    return settings;
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("site_settings")
    .upsert({ key: "contact", value: settings, is_public: true });
  if (error) throw new Error(error.message);
  return settings;
}

export async function adminSaveAboutContent(content: AboutContent): Promise<AboutContent> {
  if (getAppMode() === "demo") {
    const store = readDemoStore();
    store.settings.about = content;
    writeDemoStore(store);
    return content;
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("site_settings")
    .upsert({ key: "about", value: content, is_public: true });
  if (error) throw new Error(error.message);
  return content;
}

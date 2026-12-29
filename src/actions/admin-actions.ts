"use server";

import { revalidatePath } from "next/cache";
import { getAppMode } from "@/config/site";
import { requireAdmin } from "@/lib/auth/require-admin";
import { resetDemoStore } from "@/lib/data/demo-store";
import {
  adminDeleteUnusedMedia,
  adminSaveAboutContent,
  adminSaveArticle,
  adminSaveContactSettings,
  adminSaveDriver,
  adminSaveEvent,
  adminSaveMedia,
  adminSaveResult,
  adminSetArticleStatus,
  adminSetDriverStatus,
  adminSetEventStatus,
  adminSetMediaStatus,
  adminSetResultStatus,
  adminUpdateEnquiryStatus,
} from "@/lib/data/repository";
import {
  aboutContentSchema,
  articleInputSchema,
  contactSettingsSchema,
  driverInputSchema,
  enquiryStatusUpdateSchema,
  eventInputSchema,
  mediaInputSchema,
  resultInputSchema,
} from "@/lib/validation/schemas";
import type { EnquiryStatus, EventStatus, PublicationStatus } from "@/types/database";

export interface ActionResult<T = unknown> {
  ok: boolean;
  message?: string;
  error?: string;
  data?: T;
}

function safeErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    if (err.message === "UNAUTHORIZED_ADMIN") {
      return "Your administrator session has expired. Please sign in again.";
    }
    return err.message;
  }
  return "Operation failed. Please check your inputs and try again.";
}

function revalidatePublicSurface(paths: string[]) {
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  paths.forEach((p) => revalidatePath(p));
}

// ---------- DRIVERS ----------

export async function saveDriverAction(
  id: string | null,
  rawPayload: unknown
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = driverInputSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid driver details." };
    }
    const d = parsed.data;
    const saved = await adminSaveDriver(id, {
      name: d.name,
      slug: d.slug,
      photo_path: d.photo_path ?? null,
      biography: d.biography,
      career_summary: d.career_summary ?? null,
      category: d.category,
      team: d.team ?? null,
      achievements: d.achievements,
      stats: d.stats,
      sort_order: d.sort_order,
      is_featured: d.is_featured,
      publication_status: d.publication_status,
    });
    revalidatePublicSurface(["/drivers", `/drivers/${saved.slug}`, "/admin/drivers"]);
    return { ok: true, message: id ? "Driver updated." : "Driver created.", data: saved };
  } catch (err) {
    return { ok: false, error: safeErrorMessage(err) };
  }
}

export async function setDriverStatusAction(
  id: string,
  status: PublicationStatus
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await adminSetDriverStatus(id, status);
    revalidatePublicSurface(["/drivers", "/admin/drivers"]);
    return { ok: true, message: `Driver status set to ${status}.` };
  } catch (err) {
    return { ok: false, error: safeErrorMessage(err) };
  }
}

// ---------- EVENTS ----------

export async function saveEventAction(
  id: string | null,
  rawPayload: unknown
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = eventInputSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid event details." };
    }
    const e = parsed.data;
    const saved = await adminSaveEvent(id, {
      title: e.title,
      slug: e.slug,
      type: e.type,
      category: e.category,
      start_at: e.start_at,
      end_at: e.end_at ?? null,
      venue: e.venue,
      location: e.location ?? null,
      description: e.description,
      cover_path: e.cover_path ?? null,
      status: e.status,
      is_featured: e.is_featured,
      publication_status: e.publication_status,
    });
    revalidatePublicSurface([
      "/calendar",
      `/calendar/${saved.slug}`,
      "/results",
      "/admin/events",
    ]);
    return { ok: true, message: id ? "Event updated." : "Event created.", data: saved };
  } catch (err) {
    return { ok: false, error: safeErrorMessage(err) };
  }
}

export async function setEventStatusAction(
  id: string,
  publicationStatus?: PublicationStatus,
  eventStatus?: EventStatus
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await adminSetEventStatus(id, publicationStatus, eventStatus);
    revalidatePublicSurface(["/calendar", "/results", "/admin/events"]);
    return { ok: true, message: "Event status updated." };
  } catch (err) {
    return { ok: false, error: safeErrorMessage(err) };
  }
}

// ---------- RESULTS ----------

export async function saveResultAction(
  id: string | null,
  rawPayload: unknown
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = resultInputSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid result record." };
    }
    const r = parsed.data;
    const saved = await adminSaveResult(id, {
      event_id: r.event_id,
      driver_id: r.driver_id ?? null,
      driver_name: r.driver_name,
      category: r.category,
      position: r.position ?? null,
      result_code: r.result_code ?? null,
      team: r.team ?? null,
      timing_text: r.timing_text ?? null,
      points: r.points ?? null,
      publication_status: r.publication_status,
    });
    revalidatePublicSurface(["/results", "/calendar", "/drivers", "/admin/results"]);
    return { ok: true, message: id ? "Result updated." : "Result added.", data: saved };
  } catch (err) {
    return { ok: false, error: safeErrorMessage(err) };
  }
}

export async function setResultStatusAction(
  id: string,
  status: PublicationStatus
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await adminSetResultStatus(id, status);
    revalidatePublicSurface(["/results", "/calendar", "/admin/results"]);
    return { ok: true, message: `Result marked ${status}.` };
  } catch (err) {
    return { ok: false, error: safeErrorMessage(err) };
  }
}

// ---------- MEDIA ----------

export async function saveMediaAction(
  id: string | null,
  rawPayload: unknown
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = mediaInputSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid media details." };
    }
    const m = parsed.data;
    const saved = await adminSaveMedia(id, {
      media_type: m.media_type,
      title: m.title ?? null,
      asset_path: m.media_type === "image" ? (m.asset_path ?? null) : null,
      external_url: m.media_type === "video" ? (m.external_url ?? null) : null,
      thumbnail_path: m.thumbnail_path ?? null,
      caption: m.caption ?? null,
      alt_text: m.alt_text,
      category: m.category,
      is_cover: m.is_cover,
      is_featured: m.is_featured,
      sort_order: m.sort_order,
      publication_status: m.publication_status,
    });
    revalidatePublicSurface(["/media", "/admin/media"]);
    return { ok: true, message: id ? "Media updated." : "Media record added.", data: saved };
  } catch (err) {
    return { ok: false, error: safeErrorMessage(err) };
  }
}

export async function setMediaStatusAction(
  id: string,
  status: PublicationStatus
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await adminSetMediaStatus(id, status);
    revalidatePublicSurface(["/media", "/admin/media"]);
    return { ok: true, message: `Media marked ${status}.` };
  } catch (err) {
    return { ok: false, error: safeErrorMessage(err) };
  }
}

export async function deleteUnusedMediaAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await adminDeleteUnusedMedia(id);
    revalidatePublicSurface(["/media", "/admin/media"]);
    return { ok: true, message: "Unused media record removed." };
  } catch (err) {
    return { ok: false, error: safeErrorMessage(err) };
  }
}

// ---------- ARTICLES ----------

export async function saveArticleAction(
  id: string | null,
  rawPayload: unknown
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = articleInputSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid article details." };
    }
    const a = parsed.data;
    const saved = await adminSaveArticle(id, {
      title: a.title,
      slug: a.slug,
      category: a.category,
      summary: a.summary,
      body: a.body,
      cover_path: a.cover_path ?? null,
      author_name: a.author_name ?? null,
      is_featured: a.is_featured,
      published_at: a.published_at ?? null,
      publication_status: a.publication_status,
    });
    revalidatePublicSurface(["/news", `/news/${saved.slug}`, "/admin/articles"]);
    return { ok: true, message: id ? "Article updated." : "Article created.", data: saved };
  } catch (err) {
    return { ok: false, error: safeErrorMessage(err) };
  }
}

export async function setArticleStatusAction(
  id: string,
  status: PublicationStatus
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await adminSetArticleStatus(id, status);
    revalidatePublicSurface(["/news", "/admin/articles"]);
    return { ok: true, message: `Article marked ${status}.` };
  } catch (err) {
    return { ok: false, error: safeErrorMessage(err) };
  }
}

// ---------- ENQUIRIES ----------

export async function updateEnquiryStatusAction(
  id: string,
  status: EnquiryStatus
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = enquiryStatusUpdateSchema.safeParse({ id, status });
    if (!parsed.success) return { ok: false, error: "Invalid enquiry status update." };
    await adminUpdateEnquiryStatus(parsed.data.id, parsed.data.status);
    revalidatePath("/admin");
    revalidatePath("/admin/enquiries");
    return { ok: true, message: `Enquiry marked as ${status}.` };
  } catch (err) {
    return { ok: false, error: safeErrorMessage(err) };
  }
}

// ---------- SITE SETTINGS ----------

export async function saveContactSettingsAction(rawPayload: unknown): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = contactSettingsSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid contact settings." };
    }
    await adminSaveContactSettings(parsed.data);
    revalidatePublicSurface(["/interaction", "/b2b", "/about", "/admin/settings"]);
    return { ok: true, message: "Organization and contact settings saved." };
  } catch (err) {
    return { ok: false, error: safeErrorMessage(err) };
  }
}

export async function saveAboutContentAction(rawPayload: unknown): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = aboutContentSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid About page content." };
    }
    await adminSaveAboutContent(parsed.data);
    revalidatePublicSurface(["/about", "/admin/settings"]);
    return { ok: true, message: "About Us content updated." };
  } catch (err) {
    return { ok: false, error: safeErrorMessage(err) };
  }
}

export async function resetDemoDataAction(): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (getAppMode() !== "demo") {
      return { ok: false, error: "Demo reset is strictly disabled outside demo mode." };
    }
    resetDemoStore();
    revalidatePublicSurface([
      "/about",
      "/drivers",
      "/calendar",
      "/results",
      "/media",
      "/news",
      "/interaction",
      "/b2b",
      "/admin/drivers",
      "/admin/events",
      "/admin/results",
      "/admin/media",
      "/admin/articles",
      "/admin/enquiries",
      "/admin/settings",
    ]);
    return { ok: true, message: "Demo dataset restored to clean initial seed." };
  } catch (err) {
    return { ok: false, error: safeErrorMessage(err) };
  }
}

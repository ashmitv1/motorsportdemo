import { beforeAll, describe, expect, it } from "vitest";
import {
  getPublishedArticleBySlug,
  getPublishedArticles,
  getPublishedDriverBySlug,
  getPublishedDrivers,
  getPublishedEventBySlug,
  getPublishedMedia,
  getPublishedResults,
} from "@/lib/data/repository";
import { resetDemoStore } from "@/lib/data/demo-store";

describe("Repository publication isolation (demo mode)", () => {
  beforeAll(() => {
    // Isolate test runs in serverless tmp mode without overwriting user's local .demo-data
    process.env.NETLIFY = "true";
    resetDemoStore();
  });

  it("hides draft drivers from public listings and slug lookups", async () => {
    const list = await getPublishedDrivers({ page: 1, pageSize: 50 });
    expect(list.items.every((d) => d.publication_status === "published")).toBe(true);
    const draft = await getPublishedDriverBySlug("tomas-berg-draft");
    expect(draft).toBeNull();
  });

  it("hides draft events from public lookups", async () => {
    const draftEvt = await getPublishedEventBySlug("mid-season-test-day-draft-2027");
    expect(draftEvt).toBeNull();
  });

  it("hides published results whose parent event is unpublished/draft", async () => {
    const results = await getPublishedResults({ page: 1, pageSize: 100 });
    const orphanLeak = results.items.find(
      (r) => r.event_id === "22222222-2222-4222-8222-222222222210"
    );
    expect(orphanLeak).toBeUndefined();
    expect(results.items.length).toBeGreaterThan(20);
  });

  it("hides draft articles from public listing and direct slug", async () => {
    const articles = await getPublishedArticles({ page: 1, pageSize: 50 });
    expect(articles.items.every((a) => a.publication_status === "published")).toBe(true);
    expect(await getPublishedArticleBySlug("pre-season-livery-reveal-draft-note")).toBeNull();
  });

  it("hides draft media from public gallery", async () => {
    const media = await getPublishedMedia({ page: 1, pageSize: 50 });
    expect(media.items.every((m) => m.publication_status === "published")).toBe(true);
  });

  it("handles simulated Netlify serverless runtime using temp/memory store safely", async () => {
    const prev = process.env.NETLIFY;
    process.env.NETLIFY = "true";
    try {
      const { readDemoStore, getActiveDemoStorageBackend } = await import(
        "@/lib/data/demo-store"
      );
      const state = readDemoStore();
      expect(state.drivers.length).toBeGreaterThanOrEqual(8);
      expect(["tmp", "memory"]).toContain(getActiveDemoStorageBackend());
    } finally {
      if (prev === undefined) delete process.env.NETLIFY;
      else process.env.NETLIFY = prev;
    }
  });
});

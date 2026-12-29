import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/config/site";
import {
  getPublishedArticles,
  getPublishedDrivers,
  getPublishedEvents,
} from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const staticRoutes = [
    "",
    "/about",
    "/drivers",
    "/calendar",
    "/results",
    "/media",
    "/interaction",
    "/news",
    "/b2b",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? ("weekly" as const) : ("weekly" as const),
    priority: route === "" ? 1.0 : 0.8,
  }));

  try {
    const [drivers, events, articles] = await Promise.all([
      getPublishedDrivers({ page: 1, pageSize: 100 }),
      getPublishedEvents({ page: 1, pageSize: 100 }),
      getPublishedArticles({ page: 1, pageSize: 100 }),
    ]);

    const driverEntries = drivers.items.map((d) => ({
      url: `${siteUrl}/drivers/${d.slug}`,
      lastModified: new Date(d.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

    const eventEntries = events.items.map((e) => ({
      url: `${siteUrl}/calendar/${e.slug}`,
      lastModified: new Date(e.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

    const articleEntries = articles.items.map((a) => ({
      url: `${siteUrl}/news/${a.slug}`,
      lastModified: new Date(a.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.65,
    }));

    return [...staticRoutes, ...driverEntries, ...eventEntries, ...articleEntries];
  } catch {
    return staticRoutes;
  }
}

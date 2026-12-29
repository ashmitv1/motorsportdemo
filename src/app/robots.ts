import type { MetadataRoute } from "next";
import { getAppMode, getSiteUrl } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  const isNonProd =
    getAppMode() === "demo" || process.env.NEXT_PUBLIC_SITE_ENV !== "production";

  if (isNonProd) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

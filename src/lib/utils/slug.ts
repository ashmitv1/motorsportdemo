export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 120;
}

export function isSafeHttpOrRelativeUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function getMediaUrl(pathOrUrl: string | null | undefined): string {
  if (!pathOrUrl) return "/images/track-action-1.jpg";
  if (pathOrUrl.startsWith("/") || pathOrUrl.startsWith("https://") || pathOrUrl.startsWith("http://")) {
    return pathOrUrl;
  }
  // Demo uploaded file path format: "demo:<filename>"
  if (pathOrUrl.startsWith("demo:")) {
    return `/api/demo-media/${encodeURIComponent(pathOrUrl.slice(5))}`;
  }
  // Supabase public-media storage relative path
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const bucket = process.env.SUPABASE_PUBLIC_BUCKET || "public-media";
  if (supabaseUrl) {
    return `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/${bucket}/${pathOrUrl}`;
  }
  return `/${pathOrUrl}`;
}

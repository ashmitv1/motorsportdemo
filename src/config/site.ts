export const SITE_TIMEZONE = "Asia/Kolkata";
export const ITEMS_PER_PAGE = 12;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const ALLOWED_VIDEO_HOSTS = [
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtube-nocookie.com",
  "vimeo.com",
  "www.vimeo.com",
  "player.vimeo.com",
] as const;

export const PUBLIC_NAV_LINKS = [
  { href: "/about", label: "About" },
  { href: "/drivers", label: "Drivers" },
  { href: "/calendar", label: "Calendar" },
  { href: "/results", label: "Results" },
  { href: "/media", label: "Media" },
  { href: "/news", label: "News" },
  { href: "/interaction", label: "Contact" },
  { href: "/b2b", label: "Partnerships", highlight: true },
] as const;

export const ADMIN_NAV_LINKS = [
  { href: "/admin", label: "Overview", icon: "LayoutDashboard" },
  { href: "/admin/drivers", label: "Drivers", icon: "Users" },
  { href: "/admin/events", label: "Events", icon: "Calendar" },
  { href: "/admin/results", label: "Results", icon: "Trophy" },
  { href: "/admin/media", label: "Media", icon: "Image" },
  { href: "/admin/articles", label: "News & Reports", icon: "Newspaper" },
  { href: "/admin/enquiries", label: "Enquiries", icon: "Inbox" },
  { href: "/admin/settings", label: "Settings", icon: "Settings" },
] as const;

export const RACING_CATEGORIES = [
  "Formula Open-Wheel",
  "GT3 Endurance",
  "Touring & Saloon",
  "Junior Karting",
  "Driver Academy",
] as const;

export const ARTICLE_CATEGORIES = [
  { value: "news", label: "Latest News" },
  { value: "race_report", label: "Race Report" },
  { value: "championship_update", label: "Championship Update" },
  { value: "driver_announcement", label: "Driver Announcement" },
  { value: "training_update", label: "Training Update" },
] as const;

export const MEDIA_CATEGORIES = [
  "Racing",
  "Championships",
  "Drivers",
  "Training",
  "Behind the Scenes",
  "Video Highlights",
] as const;

export const PARTNERSHIP_INTERESTS = [
  "Brand Sponsorship",
  "Championship Partnership",
  "Corporate Collaboration",
  "Motorsport Marketing",
  "Media Partnership",
  "Training Partnership",
  "Other Business Opportunity",
] as const;

export const ENQUIRY_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "closed", label: "Closed" },
] as const;

export const PUBLICATION_STATUSES = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
] as const;

export const EVENT_STATUSES = [
  { value: "scheduled", label: "Scheduled" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
  { value: "postponed", label: "Postponed" },
  { value: "cancelled", label: "Cancelled" },
] as const;

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.URL ||
    process.env.DEPLOY_PRIME_URL ||
    "http://localhost:3000";
  return raw.replace(/\/$/, "");
}

export function getAppMode(): "demo" | "production" {
  return process.env.APP_MODE === "production" ? "production" : "demo";
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

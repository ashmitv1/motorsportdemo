export type PublicationStatus = "draft" | "published" | "archived";
export type EventType = "championship" | "training";
export type EventStatus = "scheduled" | "ongoing" | "completed" | "postponed" | "cancelled";
export type MediaType = "image" | "video";
export type ArticleCategory =
  | "news"
  | "race_report"
  | "championship_update"
  | "driver_announcement"
  | "training_update";
export type EnquiryType = "general" | "b2b";
export type EnquiryStatus = "new" | "contacted" | "closed";

export interface DriverStats {
  starts?: number;
  wins?: number;
  podiums?: number;
  poles?: number;
  championships?: number;
  fastest_laps?: number;
  nationality?: string;
  car_number?: string;
  debut_year?: number;
}

export interface AdminProfile {
  user_id: string;
  role: "admin";
  display_name: string;
  created_at: string;
  updated_at: string;
}

export interface Driver {
  id: string;
  slug: string;
  name: string;
  photo_path: string | null;
  biography: string;
  career_summary: string | null;
  category: string;
  team: string | null;
  achievements: string[];
  stats: DriverStats;
  sort_order: number;
  is_featured: boolean;
  publication_status: PublicationStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MotorsportEvent {
  id: string;
  slug: string;
  title: string;
  type: EventType;
  category: string;
  start_at: string;
  end_at: string | null;
  venue: string;
  location: string | null;
  description: string;
  cover_path: string | null;
  status: EventStatus;
  is_featured: boolean;
  publication_status: PublicationStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface RaceResult {
  id: string;
  event_id: string;
  driver_id: string | null;
  driver_name: string;
  category: string;
  position: number | null;
  result_code: string | null; // e.g. null (classified), "DNF", "DNS", "DSQ"
  team: string | null;
  timing_text: string | null;
  points: number | null;
  publication_status: PublicationStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface RaceResultWithEvent extends RaceResult {
  event_title?: string;
  event_slug?: string;
  event_start_at?: string;
  event_type?: EventType;
  driver_slug?: string | null;
}

export interface MediaItem {
  id: string;
  media_type: MediaType;
  title: string | null;
  asset_path: string | null;
  external_url: string | null;
  thumbnail_path: string | null;
  caption: string | null;
  alt_text: string;
  category: string;
  is_cover: boolean;
  is_featured: boolean;
  sort_order: number;
  publication_status: PublicationStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  category: ArticleCategory;
  summary: string;
  body: string;
  cover_path: string | null;
  author_name: string | null;
  is_featured: boolean;
  published_at: string | null;
  publication_status: PublicationStatus;
  created_at: string;
  updated_at: string;
}

export interface Enquiry {
  id: string;
  type: EnquiryType;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  interest: string | null;
  subject: string | null;
  message: string;
  status: EnquiryStatus;
  created_at: string;
  updated_at: string;
}

export interface SiteSettingRecord<T = Record<string, unknown>> {
  key: string;
  value: T;
  is_public: boolean;
  updated_at: string;
}

export interface AboutContent {
  headline: string;
  intro: string;
  history: string;
  mission: string;
  vision: string;
  philosophy: string;
  values: { title: string; description: string }[];
  milestones: { year: string; title: string; description: string }[];
  leadership: { name: string; role: string; bio: string }[];
  championship_initiatives: string;
  training_initiatives: string;
}

export interface ContactSettings {
  organization_name: string;
  tagline: string;
  email: string;
  b2b_email: string;
  phone: string;
  whatsapp_number: string;
  location: string;
  privacy_notice: string;
  socials: {
    instagram: string;
    youtube: string;
    x: string;
    linkedin: string;
  };
}

export interface DashboardMetrics {
  totalDrivers: number;
  publishedDrivers: number;
  upcomingEvents: number;
  publishedResults: number;
  publishedArticles: number;
  totalMedia: number;
  totalEnquiries: number;
  newEnquiries: number;
  newB2BEnquiries: number;
  recentEnquiries: Enquiry[];
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

import { z } from "zod";
import { isValidSlug, isSafeHttpOrRelativeUrl } from "@/lib/utils/slug";
import { isAllowlistedVideoUrl } from "@/lib/utils/video";

const publicationStatusSchema = z.enum(["draft", "published", "archived"]);
const eventTypeSchema = z.enum(["championship", "training"]);
const eventStatusSchema = z.enum(["scheduled", "ongoing", "completed", "postponed", "cancelled"]);
const articleCategorySchema = z.enum([
  "news",
  "race_report",
  "championship_update",
  "driver_announcement",
  "training_update",
]);
const enquiryStatusSchema = z.enum(["new", "contacted", "closed"]);

const optionalSafeUrl = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine((v) => v === null || v.startsWith("demo:") || isSafeHttpOrRelativeUrl(v), {
    message: "Please provide a valid http(s) or relative path.",
  });

export const driverStatsSchema = z.object({
  starts: z.coerce.number().int().min(0).max(1000).optional(),
  wins: z.coerce.number().int().min(0).max(1000).optional(),
  podiums: z.coerce.number().int().min(0).max(1000).optional(),
  poles: z.coerce.number().int().min(0).max(1000).optional(),
  championships: z.coerce.number().int().min(0).max(100).optional(),
  fastest_laps: z.coerce.number().int().min(0).max(1000).optional(),
  nationality: z.string().trim().max(60).optional(),
  car_number: z.string().trim().max(10).optional(),
  debut_year: z.coerce.number().int().min(1950).max(2035).optional(),
});

export const driverInputSchema = z.object({
  name: z.string().trim().min(2, "Driver name is required").max(120),
  slug: z.string().trim().min(2).max(120).refine(isValidSlug, {
    message: "Slug may only contain lowercase letters, numbers and hyphens",
  }),
  photo_path: optionalSafeUrl,
  biography: z.string().trim().min(10, "Biography must be at least 10 characters").max(5000),
  career_summary: z.string().trim().max(3000).optional().nullable(),
  category: z.string().trim().min(2, "Category is required").max(80),
  team: z.string().trim().max(120).optional().nullable(),
  achievements: z.array(z.string().trim().min(1).max(240)).max(30).default([]),
  stats: driverStatsSchema.default({}),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  is_featured: z.boolean().default(false),
  publication_status: publicationStatusSchema.default("draft"),
});

export const eventInputSchema = z
  .object({
    title: z.string().trim().min(3, "Event title is required").max(160),
    slug: z.string().trim().min(2).max(140).refine(isValidSlug, {
      message: "Slug may only contain lowercase letters, numbers and hyphens",
    }),
    type: eventTypeSchema,
    category: z.string().trim().min(2, "Category is required").max(80),
    start_at: z.string().datetime({ message: "Valid start date/time is required" }),
    end_at: z.string().datetime().optional().nullable(),
    venue: z.string().trim().min(2, "Venue is required").max(160),
    location: z.string().trim().max(160).optional().nullable(),
    description: z.string().trim().min(10, "Description must be at least 10 characters").max(5000),
    cover_path: optionalSafeUrl,
    status: eventStatusSchema.default("scheduled"),
    is_featured: z.boolean().default(false),
    publication_status: publicationStatusSchema.default("draft"),
  })
  .refine(
    (data) => !data.end_at || new Date(data.end_at).getTime() >= new Date(data.start_at).getTime(),
    {
      message: "End date/time must be on or after start date/time",
      path: ["end_at"],
    }
  );

export const resultInputSchema = z
  .object({
    event_id: z.string().uuid("Please select a valid event"),
    driver_id: z.string().uuid().optional().nullable(),
    driver_name: z.string().trim().min(2, "Driver name is required").max(120),
    category: z.string().trim().min(2, "Racing category is required").max(80),
    position: z.coerce.number().int().min(1).max(200).optional().nullable(),
    result_code: z
      .enum(["DNF", "DNS", "DSQ"])
      .optional()
      .nullable(),
    team: z.string().trim().max(120).optional().nullable(),
    timing_text: z
      .string()
      .trim()
      .max(40)
      .optional()
      .nullable()
      .refine((v) => !v || /^[0-9:.\-+a-zA-Z\s]+$/.test(v), {
        message: "Timing format contains invalid characters",
      }),
    points: z.coerce.number().min(0).max(1000).optional().nullable(),
    publication_status: publicationStatusSchema.default("draft"),
  })
  .refine((d) => (d.position !== null && d.position !== undefined) || Boolean(d.result_code), {
    message: "Provide either a finishing position or a status code (DNF/DNS/DSQ)",
    path: ["position"],
  });

export const mediaInputSchema = z
  .object({
    media_type: z.enum(["image", "video"]),
    title: z.string().trim().max(140).optional().nullable(),
    asset_path: optionalSafeUrl,
    external_url: z
      .string()
      .trim()
      .optional()
      .nullable()
      .transform((v) => (v && v.length > 0 ? v : null)),
    thumbnail_path: optionalSafeUrl,
    caption: z.string().trim().max(400).optional().nullable(),
    alt_text: z.string().trim().min(3, "Alt text is required for accessibility").max(220),
    category: z.string().trim().min(2, "Category is required").max(80),
    is_cover: z.boolean().default(false),
    is_featured: z.boolean().default(false),
    sort_order: z.coerce.number().int().min(0).max(9999).default(0),
    publication_status: publicationStatusSchema.default("draft"),
  })
  .superRefine((data, ctx) => {
    if (data.media_type === "image" && !data.asset_path) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Image records require an uploaded image path",
        path: ["asset_path"],
      });
    }
    if (data.media_type === "video") {
      if (!data.external_url) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Video records require an approved YouTube or Vimeo URL",
          path: ["external_url"],
        });
      } else if (!isAllowlistedVideoUrl(data.external_url)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Only YouTube and Vimeo video URLs are supported for embedding",
          path: ["external_url"],
        });
      }
    }
  });

export const articleInputSchema = z.object({
  title: z.string().trim().min(4, "Title is required").max(180),
  slug: z.string().trim().min(2).max(150).refine(isValidSlug, {
    message: "Slug may only contain lowercase letters, numbers and hyphens",
  }),
  category: articleCategorySchema,
  summary: z.string().trim().min(10, "Summary must be at least 10 characters").max(400),
  body: z.string().trim().min(20, "Article content must be at least 20 characters").max(30000),
  cover_path: optionalSafeUrl,
  author_name: z.string().trim().max(100).optional().nullable(),
  is_featured: z.boolean().default(false),
  published_at: z.string().datetime().optional().nullable(),
  publication_status: publicationStatusSchema.default("draft"),
});

export const enquirySubmissionSchema = z
  .object({
    type: z.enum(["general", "b2b"]),
    name: z.string().trim().min(2, "Please enter your full name").max(120),
    company: z.string().trim().max(160).optional().nullable(),
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address")
      .max(160)
      .optional()
      .or(z.literal("")),
    phone: z
      .string()
      .trim()
      .max(30)
      .refine((v) => !v || /^[0-9+\-\s()]{7,25}$/.test(v), {
        message: "Please enter a valid contact number",
      })
      .optional()
      .or(z.literal("")),
    interest: z.string().trim().max(120).optional().nullable(),
    subject: z.string().trim().max(160).optional().nullable(),
    message: z.string().trim().min(10, "Please share at least 10 characters").max(3000),
    /** Honeypot field — must stay empty for human submissions */
    website_url: z.string().max(0).optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    const hasEmail = Boolean(data.email && data.email.trim().length > 0);
    const hasPhone = Boolean(data.phone && data.phone.trim().length > 0);

    if (!hasEmail && !hasPhone) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please provide either an email address or a phone number",
        path: ["email"],
      });
    }

    if (data.type === "b2b") {
      if (!data.company || data.company.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Company or organization name is required for business enquiries",
          path: ["company"],
        });
      }
      if (!hasEmail) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "A valid business email address is required",
          path: ["email"],
        });
      }
      if (!data.interest || data.interest.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please select a partnership interest",
          path: ["interest"],
        });
      }
    }
  });

export const enquiryStatusUpdateSchema = z.object({
  id: z.string().uuid(),
  status: enquiryStatusSchema,
});

export const contactSettingsSchema = z.object({
  organization_name: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(200),
  email: z.string().trim().email().max(160),
  b2b_email: z.string().trim().email().max(160),
  phone: z.string().trim().min(6).max(40),
  whatsapp_number: z.string().trim().max(25),
  location: z.string().trim().min(2).max(200),
  privacy_notice: z.string().trim().min(10).max(1000),
  socials: z.object({
    instagram: z.string().trim().url().or(z.literal("")),
    youtube: z.string().trim().url().or(z.literal("")),
    x: z.string().trim().url().or(z.literal("")),
    linkedin: z.string().trim().url().or(z.literal("")),
  }),
});

export const aboutContentSchema = z.object({
  headline: z.string().trim().min(4).max(180),
  intro: z.string().trim().min(10).max(2000),
  history: z.string().trim().min(10).max(4000),
  mission: z.string().trim().min(10).max(1000),
  vision: z.string().trim().min(10).max(1000),
  philosophy: z.string().trim().min(10).max(2000),
  values: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(80),
        description: z.string().trim().min(5).max(400),
      })
    )
    .max(8),
  milestones: z
    .array(
      z.object({
        year: z.string().trim().min(4).max(12),
        title: z.string().trim().min(2).max(120),
        description: z.string().trim().min(5).max(400),
      })
    )
    .max(12),
  leadership: z
    .array(
      z.object({
        name: z.string().trim().min(2).max(100),
        role: z.string().trim().min(2).max(100),
        bio: z.string().trim().min(5).max(500),
      })
    )
    .max(12),
  championship_initiatives: z.string().trim().min(10).max(2000),
  training_initiatives: z.string().trim().min(10).max(2000),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid administrator email"),
  password: z.string().min(6, "Password must be at least 6 characters").max(200),
});

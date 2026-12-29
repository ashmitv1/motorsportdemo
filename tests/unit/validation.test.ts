import { describe, expect, it } from "vitest";
import {
  driverInputSchema,
  enquirySubmissionSchema,
  eventInputSchema,
  mediaInputSchema,
  resultInputSchema,
} from "@/lib/validation/schemas";

describe("Zod validation schemas", () => {
  it("accepts valid general enquiry with phone only", () => {
    const res = enquirySubmissionSchema.safeParse({
      type: "general",
      name: "Asha Rao",
      phone: "+91 98765 43210",
      message: "Interested in the upcoming winter training clinic.",
    });
    expect(res.success).toBe(true);
  });

  it("rejects enquiry when both email and phone are missing", () => {
    const res = enquirySubmissionSchema.safeParse({
      type: "general",
      name: "Asha Rao",
      message: "Interested in training details.",
    });
    expect(res.success).toBe(false);
  });

  it("rejects B2B enquiry without company or interest", () => {
    const res = enquirySubmissionSchema.safeParse({
      type: "b2b",
      name: "Vikram Patel",
      email: "vikram@example.com",
      message: "We would like to discuss sponsorship tiers.",
    });
    expect(res.success).toBe(false);
  });

  it("rejects enquiry when honeypot field is filled", () => {
    const res = enquirySubmissionSchema.safeParse({
      type: "general",
      name: "Bot",
      email: "bot@example.com",
      message: "Automated spam message.",
      website_url: "https://spam.example",
    });
    expect(res.success).toBe(false);
  });

  it("rejects event where end_at precedes start_at", () => {
    const res = eventInputSchema.safeParse({
      title: "Invalid Order Round",
      slug: "invalid-order-round",
      type: "championship",
      category: "GT3 Endurance",
      start_at: "2027-02-10T10:00:00.000Z",
      end_at: "2027-02-09T10:00:00.000Z",
      venue: "Test Circuit",
      description: "Valid description with sufficient length.",
    });
    expect(res.success).toBe(false);
  });

  it("rejects unsafe video URL outside YouTube/Vimeo allowlist", () => {
    const res = mediaInputSchema.safeParse({
      media_type: "video",
      external_url: "https://evil.example/video.mp4",
      alt_text: "Unsafe embed test",
      category: "Video Highlights",
    });
    expect(res.success).toBe(false);
  });

  it("rejects result without position or DNF/DNS/DSQ code", () => {
    const res = resultInputSchema.safeParse({
      event_id: "22222222-2222-4222-8222-222222222205",
      driver_name: "Test Driver",
      category: "Formula Open-Wheel",
    });
    expect(res.success).toBe(false);
  });

  it("rejects driver slug with invalid uppercase/spaces", () => {
    const res = driverInputSchema.safeParse({
      name: "Bad Slug",
      slug: "Bad Slug!",
      biography: "Long enough biography text for validation test.",
      category: "Formula Open-Wheel",
    });
    expect(res.success).toBe(false);
  });
});

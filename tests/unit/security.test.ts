import { describe, expect, it } from "vitest";
import { validateImageUpload } from "@/lib/security/upload";
import {
  __resetMemoryRateLimits,
  checkEnquiryRateLimit,
} from "@/lib/security/rate-limit";
import { parseSafeVideoUrl } from "@/lib/utils/video";
import { getCountdownParts, formatEventDate } from "@/lib/utils/dates";
import { slugify } from "@/lib/utils/slug";

describe("Upload magic-byte validation", () => {
  it("accepts genuine JPEG magic bytes", () => {
    const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const res = validateImageUpload({ size: bytes.length, type: "image/jpeg", bytes });
    expect(res.valid).toBe(true);
    expect(res.extension).toBe(".jpg");
  });

  it("accepts genuine PNG magic bytes", () => {
    const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const res = validateImageUpload({ size: bytes.length, type: "image/png", bytes });
    expect(res.valid).toBe(true);
    expect(res.extension).toBe(".png");
  });

  it("rejects spoofed MIME type (text disguised as JPEG)", () => {
    const bytes = new TextEncoder().encode("<script>alert(1)</script>");
    const res = validateImageUpload({ size: bytes.length, type: "image/jpeg", bytes });
    expect(res.valid).toBe(false);
  });

  it("rejects oversized image > 5 MB", () => {
    const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const res = validateImageUpload({
      size: 6 * 1024 * 1024,
      type: "image/jpeg",
      bytes,
    });
    expect(res.valid).toBe(false);
  });
});

describe("Rate limiter", () => {
  it("allows up to limit and blocks subsequent requests", async () => {
    __resetMemoryRateLimits();
    for (let i = 0; i < 3; i++) {
      const r = await checkEnquiryRateLimit("test-client", 3, 60000);
      expect(r.allowed).toBe(true);
    }
    const blocked = await checkEnquiryRateLimit("test-client", 3, 60000);
    expect(blocked.allowed).toBe(false);
  });
});

describe("Video URL allowlist & helpers", () => {
  it("parses valid YouTube URL to nocookie embed", () => {
    const parsed = parseSafeVideoUrl("https://www.youtube.com/watch?v=aqz-KE-bpKQ");
    expect(parsed.provider).toBe("youtube");
    expect(parsed.embedUrl).toBe(
      "https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?rel=0&modestbranding=1"
    );
  });

  it("parses valid Vimeo URL", () => {
    const parsed = parseSafeVideoUrl("https://vimeo.com/76979871");
    expect(parsed.provider).toBe("vimeo");
    expect(parsed.embedUrl).toBe("https://player.vimeo.com/video/76979871");
  });

  it("blocks javascript: and unknown hosts", () => {
    expect(parseSafeVideoUrl("javascript:alert(1)").provider).toBe("unsupported");
    expect(parseSafeVideoUrl("https://unknown.example/v/123").provider).toBe("unsupported");
  });

  it("formats dates in Asia/Kolkata and calculates countdown", () => {
    const formatted = formatEventDate("2027-01-24T04:00:00.000Z");
    expect(formatted).toContain("2027");
    const future = getCountdownParts("2027-01-24T04:00:00.000Z", new Date("2027-01-23T04:00:00.000Z").getTime());
    expect(future.days).toBe(1);
    expect(future.isPast).toBe(false);
    expect(getCountdownParts("2020-01-01T00:00:00.000Z").isPast).toBe(true);
  });

  it("slugifies titles safely", () => {
    expect(slugify("Deccan 6-Hour Twilight Endurance!")).toBe("deccan-6-hour-twilight-endurance");
  });
});

import { ALLOWED_VIDEO_HOSTS } from "@/config/site";

export interface ParsedVideoUrl {
  provider: "youtube" | "vimeo" | "unsupported";
  embedUrl: string | null;
  safeExternalUrl: string | null;
  thumbnailUrl: string | null;
}

export function parseSafeVideoUrl(rawUrl: string): ParsedVideoUrl {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return {
      provider: "unsupported",
      embedUrl: null,
      safeExternalUrl: null,
      thumbnailUrl: null,
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      provider: "unsupported",
      embedUrl: null,
      safeExternalUrl: null,
      thumbnailUrl: null,
    };
  }

  const host = parsed.hostname.toLowerCase();
  const safeExternalUrl = parsed.toString();

  if (!ALLOWED_VIDEO_HOSTS.includes(host as (typeof ALLOWED_VIDEO_HOSTS)[number])) {
    return {
      provider: "unsupported",
      embedUrl: null,
      safeExternalUrl,
      thumbnailUrl: null,
    };
  }

  // YouTube
  if (host.includes("youtube") || host === "youtu.be") {
    let videoId = "";
    if (host === "youtu.be") {
      videoId = parsed.pathname.slice(1).split("/")[0] ?? "";
    } else if (parsed.pathname.startsWith("/embed/")) {
      videoId = parsed.pathname.split("/embed/")[1]?.split("/")[0] ?? "";
    } else if (parsed.pathname.startsWith("/shorts/")) {
      videoId = parsed.pathname.split("/shorts/")[1]?.split("/")[0] ?? "";
    } else {
      videoId = parsed.searchParams.get("v") ?? "";
    }

    if (/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
      return {
        provider: "youtube",
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
        safeExternalUrl,
        thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      };
    }
  }

  // Vimeo
  if (host.includes("vimeo")) {
    const match = parsed.pathname.match(/\/(?:video\/)?(\d+)/);
    const vimeoId = match?.[1];
    if (vimeoId && /^\d{5,15}$/.test(vimeoId)) {
      return {
        provider: "vimeo",
        embedUrl: `https://player.vimeo.com/video/${vimeoId}`,
        safeExternalUrl,
        thumbnailUrl: null,
      };
    }
  }

  return {
    provider: "unsupported",
    embedUrl: null,
    safeExternalUrl,
    thumbnailUrl: null,
  };
}

export function isAllowlistedVideoUrl(rawUrl: string): boolean {
  const parsed = parseSafeVideoUrl(rawUrl);
  return parsed.provider === "youtube" || parsed.provider === "vimeo";
}

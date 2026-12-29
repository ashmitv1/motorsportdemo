export const brandConfig = {
  /** Provisional brand name — replace once final client identity is confirmed */
  name: "VELOX MOTORSPORT",
  shortName: "VELOX",
  wordmarkSuffix: "RACING",
  tagline: "Built for the Limit. Engineered to Win.",
  agencyCredit: "THE VISION SOCIAL",
  isProvisional: true,
  logoAlt: "Velox Motorsport provisional wordmark",
  colors: {
    background: "#080808",
    backgroundSecondary: "#121212",
    surface: "#18181B",
    textPrimary: "#F5F5F5",
    textSecondary: "#A1A1AA",
    accent: "#E10600",
    accentHover: "#FF2A24",
    border: "#262626",
  },
  fonts: {
    display: "Barlow Condensed",
    body: "Inter",
  },
  defaultSeo: {
    titleTemplate: "%s | Velox Motorsport",
    defaultTitle: "Velox Motorsport — Racing, Championships & Driver Development",
    description:
      "Official digital platform for Velox Motorsport (provisional demo). Discover championships, training programmes, driver profiles, race results, media and commercial partnerships.",
    ogImage: "/images/hero-car.jpg",
  },
  contactDefaults: {
    email: "contact@velox-demo.example",
    b2bEmail: "partnerships@velox-demo.example",
    phone: "+91 98000 00000",
    whatsappNumber: "919800000000",
    location: "Coimbatore & Chennai Motorsport Corridor, India",
    socials: {
      instagram: "https://instagram.com",
      youtube: "https://youtube.com",
      x: "https://x.com",
      linkedin: "https://linkedin.com",
    },
  },
  model3d: {
    /** Drop a licensed GLB/glTF model (<= 5 MB) at /public/models/race-car.glb to replace procedural scene */
    glbPath: "",
    maxSizeMb: 5,
  },
} as const;

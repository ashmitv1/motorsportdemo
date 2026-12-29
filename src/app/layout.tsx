import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import { brandConfig } from "@/config/brand";
import { getAppMode, getSiteUrl } from "@/config/site";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const isNonProd =
  getAppMode() === "demo" || process.env.NEXT_PUBLIC_SITE_ENV !== "production";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: brandConfig.defaultSeo.defaultTitle,
    template: brandConfig.defaultSeo.titleTemplate,
  },
  description: brandConfig.defaultSeo.description,
  openGraph: {
    type: "website",
    siteName: brandConfig.name,
    title: brandConfig.defaultSeo.defaultTitle,
    description: brandConfig.defaultSeo.description,
    images: [{ url: brandConfig.defaultSeo.ogImage, width: 1200, height: 630, alt: brandConfig.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: brandConfig.defaultSeo.defaultTitle,
    description: brandConfig.defaultSeo.description,
    images: [brandConfig.defaultSeo.ogImage],
  },
  robots: isNonProd
    ? { index: false, follow: false }
    : { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#080808",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${barlowCondensed.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-[#080808] text-[#F5F5F5] antialiased selection:bg-[#E10600] selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-[#E10600] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}

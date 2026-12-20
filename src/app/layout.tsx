import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { CommandPaletteHost } from "@/components/CommandPalette";
import { KeyboardShortcuts } from "@/components/KeyboardShortcuts";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SiteJsonLd } from "@/components/SiteJsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SkipLink } from "@/components/SkipLink";
import { ThemeInitScript } from "@/components/ThemeInitScript";
import { DEFAULT_DESCRIPTION, getSiteUrl, SITE_NAME } from "@/lib/seo";
import "./globals.css";
import "./monitor.css";

const literata = localFont({
  src: [
    { path: "./fonts/literata-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/literata-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/literata-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/literata-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-literata",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const plex = localFont({
  src: [
    { path: "./fonts/ibm-plex-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/ibm-plex-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-plex",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${SITE_NAME} — Forensic psychological case archive`,
    template: `%s · ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${literata.variable} ${plex.variable} h-full antialiased`}
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        <ThemeInitScript />
        <SiteJsonLd />
      </head>
      <body className="flex min-h-full flex-col bg-[var(--bg)] text-[var(--ink)]">
        <SkipLink />
        <SiteHeader />
        <main id="main-content" className="flex min-w-0 flex-1 flex-col overflow-x-clip">
          {children}
        </main>
        <SiteFooter />
        <ScrollToTop />
        <Suspense fallback={null}>
          <KeyboardShortcuts />
          <CommandPaletteHost />
        </Suspense>
      </body>
    </html>
  );
}

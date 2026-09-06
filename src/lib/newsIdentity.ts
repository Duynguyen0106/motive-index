/**
 * Stable news identity + dedupe keys (link/title hashing, URL normalization).
 */

import { createHash } from "crypto";

/** Stable live-RSS id from canonical URL or headline (no Date.now). */
export function stableLiveNewsId(link: string | undefined, title: string): string {
  const raw = (link?.trim() || title.trim().toLowerCase()).slice(0, 500);
  const h = createHash("sha1").update(raw).digest("hex").slice(0, 12);
  return `wn-live-${h}`;
}

export function normalizeHeadlineKey(headline: string): string {
  return headline
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

/** Collapse Google News / tracking URLs to a stable comparison key. */
export function normalizeNewsUrlKey(url?: string): string | null {
  if (!url?.trim()) return null;
  try {
    const u = new URL(url.trim());
    if (u.hostname.includes("news.google.")) {
      const article = u.pathname.match(/\/articles\/([^/?]+)/);
      if (article?.[1]) return `gnews:${article[1]}`;
      const id = u.searchParams.get("id") ?? u.searchParams.get("url");
      if (id) return `gnews:${id.slice(0, 120)}`;
    }
    u.hash = "";
    for (const key of [...u.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid|mc_|ref)/i.test(key) || key === "oc" || key === "hl") {
        u.searchParams.delete(key);
      }
    }
    return `${u.hostname}${u.pathname}`.toLowerCase().replace(/\/$/, "");
  } catch {
    return url.trim().toLowerCase().slice(0, 160);
  }
}

/**
 * Google News RSS titles are often "Headline - Outlet".
 * Returns cleaned headline + optional outlet name.
 */
export function splitGoogleNewsTitle(title: string): {
  headline: string;
  sourceName?: string;
} {
  const trimmed = title.trim();
  const parts = trimmed.split(/\s+[-–—]\s+/);
  if (parts.length < 2) return { headline: trimmed.slice(0, 200) };
  const sourceName = parts.pop()!.trim();
  const headline = parts.join(" - ").trim();
  if (!headline || !sourceName || sourceName.length > 60) {
    return { headline: trimmed.slice(0, 200) };
  }
  return { headline: headline.slice(0, 200), sourceName };
}

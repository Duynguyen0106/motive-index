import { WORLD_NEWS_SEED } from "@/data/worldNewsSeed";
import { getAllCases } from "@/lib/data";
import { matchCaseSlugFromText } from "@/lib/newsCaseMatcher";
import {
  normalizeHeadlineKey,
  normalizeNewsUrlKey,
} from "@/lib/newsIdentity";
import type { CountryCode } from "@/lib/types";
import {
  fetchLiveWorldNewsDetailed,
  filterWorldNewsByCountry,
  type WorldNewsItem,
} from "@/lib/worldNews";

export type WorldNewsPayload = {
  items: WorldNewsItem[];
  generatedAt: string;
  liveCount: number;
  seedCount: number;
  /** True when the live RSS pipeline was attempted. */
  liveAttempted: boolean;
  /** True when at least one regional feed responded successfully. */
  liveAvailable: boolean;
  feedsOk: number;
  feedsTotal: number;
};

function isLiveItem(item: WorldNewsItem): boolean {
  return item.id.startsWith("wn-live");
}

/** Prefer live RSS over curated seed when headlines/URLs collide. */
export function dedupeNews(items: WorldNewsItem[]): WorldNewsItem[] {
  const byKey = new Map<string, WorldNewsItem>();

  function keysFor(item: WorldNewsItem): string[] {
    const keys: string[] = [];
    const urlKey = normalizeNewsUrlKey(item.sourceUrl);
    if (urlKey) keys.push(`url:${urlKey}`);
    const headlineKey = normalizeHeadlineKey(item.headline);
    if (headlineKey) keys.push(`h:${headlineKey}`);
    keys.push(`id:${item.id}`);
    return keys;
  }

  for (const item of items) {
    const keys = keysFor(item);
    const existing = keys.map((k) => byKey.get(k)).find(Boolean);
    if (!existing) {
      for (const k of keys) byKey.set(k, item);
      continue;
    }
    // Prefer live over seed; otherwise keep the newer story.
    const preferIncoming =
      (isLiveItem(item) && !isLiveItem(existing)) ||
      (!isLiveItem(item) && !isLiveItem(existing) &&
        +new Date(item.createdAt) > +new Date(existing.createdAt)) ||
      (isLiveItem(item) && isLiveItem(existing) &&
        +new Date(item.createdAt) > +new Date(existing.createdAt));

    if (!preferIncoming) continue;

    // Drop prior keys that pointed at the replaced item.
    for (const [k, v] of byKey) {
      if (v.id === existing.id) byKey.delete(k);
    }
    for (const k of keys) byKey.set(k, item);
  }

  const unique = [...new Map([...byKey.values()].map((i) => [i.id, i])).values()];
  return unique.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

function linkNewsToDossiers(items: WorldNewsItem[]): WorldNewsItem[] {
  const catalog = getAllCases();
  return items.map((item) => ({
    ...item,
    caseSlug:
      item.caseSlug ??
      matchCaseSlugFromText(`${item.headline} ${item.summary}`, catalog, {
        country: item.country,
      }),
  }));
}

/** Merge live RSS + curated seed; prefer freshest unique headlines. */
export async function buildWorldNewsPayload(
  options?: { limit?: number; country?: CountryCode | ""; live?: boolean },
): Promise<WorldNewsPayload> {
  const limit = options?.limit ?? 30;
  let live: WorldNewsItem[] = [];
  let feedsOk = 0;
  let feedsTotal = 0;
  const liveAttempted = options?.live !== false;

  if (liveAttempted) {
    try {
      const result = await fetchLiveWorldNewsDetailed(limit);
      live = result.items;
      feedsOk = result.feedsOk;
      feedsTotal = result.feedsTotal;
    } catch {
      live = [];
      feedsOk = 0;
      feedsTotal = 0;
    }
  }

  const merged = linkNewsToDossiers(dedupeNews([...live, ...WORLD_NEWS_SEED]));
  const filtered = filterWorldNewsByCountry(merged, options?.country ?? "");

  return {
    items: filtered.slice(0, limit),
    generatedAt: new Date().toISOString(),
    liveCount: live.length,
    seedCount: WORLD_NEWS_SEED.length,
    liveAttempted,
    liveAvailable: feedsOk > 0,
    feedsOk,
    feedsTotal,
  };
}

export function getSeedWorldNews(country?: CountryCode | ""): WorldNewsItem[] {
  const items = filterWorldNewsByCountry(WORLD_NEWS_SEED, country ?? "");
  return items;
}

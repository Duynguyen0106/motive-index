import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { matchCaseSlugFromText } from "./newsCaseMatcher";
import {
  normalizeHeadlineKey,
  normalizeNewsUrlKey,
  splitGoogleNewsTitle,
  stableLiveNewsId,
} from "./newsIdentity";
import { dedupeNews } from "./worldNewsService";
import type { CrimeCase } from "./types";
import type { WorldNewsItem } from "./worldNews";

function stubCase(
  partial: Pick<CrimeCase, "slug" | "name"> &
    Partial<Pick<CrimeCase, "country" | "nameOriginal" | "aliases">>,
): CrimeCase {
  return {
    slug: partial.slug,
    name: partial.name,
    country: partial.country ?? "US",
    nameOriginal: partial.nameOriginal,
    aliases: partial.aliases,
  } as CrimeCase;
}

function stubNews(
  partial: Pick<WorldNewsItem, "id" | "headline"> & Partial<WorldNewsItem>,
): WorldNewsItem {
  return {
    createdAt: "2026-09-01T12:00:00.000Z",
    summary: "",
    kind: "world_news",
    status: "published",
    region: "Global",
    ...partial,
  } as WorldNewsItem;
}

describe("newsIdentity", () => {
  it("builds stable live ids from the same link", () => {
    const a = stableLiveNewsId("https://example.com/a", "One");
    const b = stableLiveNewsId("https://example.com/a", "Different title");
    assert.equal(a, b);
    assert.match(a, /^wn-live-[a-f0-9]{12}$/);
  });

  it("normalizes Google News article URLs", () => {
    const key = normalizeNewsUrlKey(
      "https://news.google.com/rss/articles/CBMiABCDEF?hl=en-US&gl=US&ceid=US:en",
    );
    assert.equal(key, "gnews:CBMiABCDEF");
  });

  it("splits Google News title outlet suffix", () => {
    const { headline, sourceName } = splitGoogleNewsTitle(
      "Suspect charged in downtown homicide - Reuters",
    );
    assert.equal(headline, "Suspect charged in downtown homicide");
    assert.equal(sourceName, "Reuters");
  });

  it("normalizes headline keys for near-duplicate dedupe", () => {
    assert.equal(
      normalizeHeadlineKey("Suspect Charged — Downtown!"),
      normalizeHeadlineKey("suspect charged downtown"),
    );
  });
});

describe("dedupeNews", () => {
  it("prefers live RSS over curated seed for the same headline", () => {
    const seed = stubNews({
      id: "wn-seed-x",
      headline: "Tokyo court upholds life sentence",
      createdAt: "2026-08-01T00:00:00.000Z",
    });
    const live = stubNews({
      id: "wn-live-abc",
      headline: "Tokyo court upholds life sentence",
      createdAt: "2026-09-01T00:00:00.000Z",
    });
    const out = dedupeNews([live, seed]);
    assert.equal(out.length, 1);
    assert.equal(out[0]!.id, "wn-live-abc");
  });

  it("dedupes by normalized Google News URL", () => {
    const a = stubNews({
      id: "wn-live-1",
      headline: "Story A",
      sourceUrl: "https://news.google.com/rss/articles/XYZ123?hl=en",
    });
    const b = stubNews({
      id: "wn-live-2",
      headline: "Story A alternate wording that is long enough",
      sourceUrl: "https://news.google.com/rss/articles/XYZ123?gl=US",
    });
    const out = dedupeNews([a, b]);
    assert.equal(out.length, 1);
  });
});

describe("matchCaseSlugFromText", () => {
  const catalog = [
    stubCase({ slug: "jeffrey-dahmer", name: "Jeffrey Dahmer", country: "US" }),
    stubCase({ slug: "niels-hoegel", name: "Niels Högel", country: "DE" }),
    stubCase({ slug: "john-smith-case", name: "John Smith", country: "US" }),
  ];

  it("links clear multi-token names", () => {
    assert.equal(
      matchCaseSlugFromText("Court revisits Jeffrey Dahmer evidence", catalog),
      "jeffrey-dahmer",
    );
  });

  it("does not link weak common surnames alone", () => {
    assert.equal(
      matchCaseSlugFromText("Police interview witness named Smith downtown", catalog),
      undefined,
    );
  });

  it("links full names even when country filter is set", () => {
    assert.equal(
      matchCaseSlugFromText("Krankenhausmorde Niels Högel revisited", catalog, {
        country: "DE",
      }),
      "niels-hoegel",
    );
  });
});

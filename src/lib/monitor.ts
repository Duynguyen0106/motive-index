import { searchCasesFrom } from "@/lib/data";
import { getPublicCasesAsync, getUpdatesAsync } from "@/lib/dataServer";
import { toMonitorCaseSummary, getProvenanceTier } from "@/lib/caseSummaries";
import { getPrimaryCaseImage } from "@/lib/caseImages";
import { COUNTRY_LABELS, listCountryOptions, resolveCaseCountry } from "@/lib/country";
import { resolveMonitorCountry, resolveMonitorYear, spreadPins, toMonitorPin } from "@/lib/geo";
import { ghostPinFromCase, newsItemToPin } from "@/lib/monitorMapUtils";
import type { MonitorGhostPin, MonitorNewsPin } from "@/lib/monitorMapTypes";
import { parseSearchParams } from "@/lib/search";
import type { CountryCode, LiveUpdate, MonitorCaseSummary, SearchFilters } from "@/lib/types";
import { CRIME_CATEGORY_LABELS } from "@/lib/types";
import type { CrimeCase } from "@/lib/types";
import { buildWorldNewsPayload, type WorldNewsPayload } from "@/lib/worldNewsService";
import { buildMonitorSignals, type MonitorSignalsPayload } from "@/lib/monitorSignals";

export type CountryMonitorStat = {
  code: CountryCode;
  label: string;
  caseCount: number;
  unsolvedCount: number;
  categories: string[];
};

export type UnplottedCase = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  yearStart: number;
  yearEnd?: number;
  yearUnknown: boolean;
  status: CrimeCase["status"];
  country: CountryCode;
  crimeCategories: CrimeCase["crimeCategories"];
  translated: boolean;
  reason: "no_coordinates" | "unknown_region";
};

export type MonitorPayload = {
  generatedAt: string;
  filters: SearchFilters;
  totalCases: number;
  filteredCount: number;
  plottedCount: number;
  unplottedCases: UnplottedCase[];
  countryOptions: CountryCode[];
  countryStats: CountryMonitorStat[];
  pins: ReturnType<typeof spreadPins>;
  updates: LiveUpdate[];
  worldNews: WorldNewsPayload;
  featuredCase?: MonitorCaseSummary;
  newsPins: MonitorNewsPin[];
  ghostPins: MonitorGhostPin[];
  signals: MonitorSignalsPayload;
};

function casesForMonitor(
  all: CrimeCase[],
  filters: SearchFilters,
): CrimeCase[] {
  const cases = searchCasesFrom(all, { ...filters, country: "" });
  if (!filters.country) return cases;
  return cases.filter((c) => resolveMonitorCountry(c) === filters.country);
}

function buildCountryStats(cases: CrimeCase[], allCases: CrimeCase[]): CountryMonitorStat[] {
  const byCountry = new Map<CountryCode, CountryMonitorStat>();

  for (const c of cases) {
    const code = resolveMonitorCountry(c);
    const existing = byCountry.get(code) ?? {
      code,
      label: COUNTRY_LABELS[code],
      caseCount: 0,
      unsolvedCount: 0,
      categories: [],
    };
    existing.caseCount += 1;
    if (c.status === "unsolved") existing.unsolvedCount += 1;
    for (const cat of c.crimeCategories) {
      const label = CRIME_CATEGORY_LABELS[cat];
      if (!existing.categories.includes(label)) existing.categories.push(label);
    }
    byCountry.set(code, existing);
  }

  const order = listCountryOptions(allCases);
  return order
    .map((code) => byCountry.get(code))
    .filter((s): s is CountryMonitorStat => Boolean(s))
    .sort((a, b) => b.caseCount - a.caseCount);
}

export async function buildMonitorPayload(
  params: Record<string, string | string[] | undefined>,
  updateLimit = 24,
): Promise<MonitorPayload> {
  const filters = parseSearchParams(params);
  const all = await getPublicCasesAsync();
  const cases = casesForMonitor(all, filters);
  const rawPins = cases
    .map((c) => {
      const img = getPrimaryCaseImage(c.slug);
      return toMonitorPin(c, {
        provenanceTier: getProvenanceTier(c),
        imageUrl: img?.url,
      });
    })
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const plottedIds = new Set(rawPins.map((p) => p.id));
  const unplottedCases = cases
    .filter((c) => !plottedIds.has(c.id))
    .map((c) => {
      const country = resolveMonitorCountry(c);
      return {
        id: c.id,
        slug: c.slug,
        name: c.name,
        subtitle: c.subtitle,
        yearStart: resolveMonitorYear(c.name, c.yearStart),
        yearEnd: c.yearEnd,
        yearUnknown:
          resolveMonitorYear(c.name, c.yearStart) === 1900 && !c.name.trim().startsWith("1900"),
        status: c.status,
        country,
        crimeCategories: c.crimeCategories,
        translated: c.tags.includes("translated-en"),
        reason:
          country === "OTHER"
            ? ("unknown_region" as const)
            : ("no_coordinates" as const),
      };
    });

  const ghostPins = unplottedCases
    .map((u) => ghostPinFromCase(u))
    .filter((g): g is MonitorGhostPin => Boolean(g));

  const worldNews = await buildWorldNewsPayload({
    limit: 24,
    country: filters.country ?? "",
    live: false,
  });

  const newsPins = worldNews.items
    .map(newsItemToPin)
    .filter((p): p is MonitorNewsPin => Boolean(p));

  const updates = await getUpdatesAsync(updateLimit);
  const countryStats = buildCountryStats(cases, all);

  return {
    generatedAt: new Date().toISOString(),
    filters,
    totalCases: all.length,
    filteredCount: cases.length,
    plottedCount: rawPins.length,
    unplottedCases,
    countryOptions: [...new Set(all.map((c) => resolveMonitorCountry(c)))]
      .filter((code) => code !== "OTHER")
      .sort((a, b) => COUNTRY_LABELS[a].localeCompare(COUNTRY_LABELS[b])),
    countryStats,
    pins: spreadPins(rawPins),
    updates,
    worldNews,
    newsPins,
    ghostPins,
    signals: buildMonitorSignals({
      updates,
      cases,
      countryStats,
      filters,
    }),
    featuredCase: (() => {
      const featured =
        all.find((c) => c.caseOfWeek) ??
        all.find((c) => c.featured && c.analysis.status === "published");
      return featured ? toMonitorCaseSummary(featured) : undefined;
    })(),
  };
}

/** Lightweight poll payload — live news, updates, and signals only. */
export type MonitorDeltaPayload = Pick<
  MonitorPayload,
  "generatedAt" | "updates" | "worldNews" | "signals" | "newsPins"
>;

export async function buildMonitorDelta(
  params: Record<string, string | string[] | undefined>,
  updateLimit = 24,
): Promise<MonitorDeltaPayload> {
  const filters = parseSearchParams(params);
  const all = await getPublicCasesAsync();
  const cases = casesForMonitor(all, filters);
  const updates = await getUpdatesAsync(updateLimit);
  const countryStats = buildCountryStats(cases, all);
  const worldNews = await buildWorldNewsPayload({
    limit: 24,
    country: filters.country ?? "",
    live: false,
  });
  const newsPins = worldNews.items
    .map(newsItemToPin)
    .filter((p): p is MonitorNewsPin => Boolean(p));

  return {
    generatedAt: new Date().toISOString(),
    updates,
    worldNews,
    newsPins,
    signals: buildMonitorSignals({
      updates,
      cases,
      countryStats,
      filters,
    }),
  };
}

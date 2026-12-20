import type { CrimeCase, CountryCode, CrimeCategory } from "@/lib/types";
import type { CaseProvenanceTier } from "@/lib/validation/caseProvenance";
import { COUNTRY_LABELS, inferCountry, resolveCaseCountry } from "@/lib/country";

const US_STATE_NAME =
  /\b(alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|florida|georgia|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new hampshire|new jersey|new mexico|new york|north carolina|north dakota|ohio|oklahoma|oregon|pennsylvania|rhode island|south carolina|south dakota|tennessee|texas|utah|vermont|virginia|washington|west virginia|wisconsin|wyoming)\b/;

function pointInUnitedStates(lat: number, lng: number): boolean {
  const boxes: [number, number, number, number][] = [
    [24, 50, -125, -66],
    [51, 72, -170, -129],
    [18, 23, -161, -154],
  ];
  return boxes.some(([latMin, latMax, lngMin, lngMax]) => lat >= latMin && lat <= latMax && lng >= lngMin && lng <= lngMax);
}

/** Drop stored points that sit outside the US when the case text names a US state. */
function storedCoordConflictsWithText(text: string, lat: number, lng: number): boolean {
  return US_STATE_NAME.test(text.toLowerCase()) && !pointInUnitedStates(lat, lng);
}
import { inferCityFromText } from "@/lib/cityCoords";
import { MULTILINGUAL_CASE_COORDS } from "@/data/multilingualCases";
import { WORLD_CASE_COORDS } from "@/data/worldCases";

export type GeoPoint = { lat: number; lng: number };

/** Approximate coordinates for catalog cases (city-level where known). */
export const SLUG_COORDS: Record<string, GeoPoint> = {
  "ted-bundy": { lat: 47.6062, lng: -122.3321 },
  "dennis-rader-btk": { lat: 37.6872, lng: -97.3301 },
  "ted-kaczynski": { lat: 46.8797, lng: -110.3626 },
  "aileen-wuornos": { lat: 28.5383, lng: -81.3792 },
  "zodiac-killer": { lat: 38.5816, lng: -121.4944 },
  "charles-manson": { lat: 34.0522, lng: -118.2437 },
  "harold-shipman": { lat: 53.4478, lng: -2.0809 },
};

/** Country centroids when city-level coords are unavailable. */
export const COUNTRY_CENTROIDS: Record<CountryCode, GeoPoint> = {
  AR: { lat: -38.4161, lng: -63.6167 },
  AT: { lat: 47.5162, lng: 14.5501 },
  AU: { lat: -25.2744, lng: 133.7751 },
  BE: { lat: 50.5039, lng: 4.4699 },
  BR: { lat: -14.235, lng: -51.9253 },
  CA: { lat: 56.1304, lng: -106.3468 },
  CH: { lat: 46.8182, lng: 8.2275 },
  CL: { lat: -35.6751, lng: -71.543 },
  CN: { lat: 35.8617, lng: 104.1954 },
  CO: { lat: 4.5709, lng: -74.2973 },
  CZ: { lat: 49.8175, lng: 15.473 },
  DE: { lat: 51.1657, lng: 10.4515 },
  DK: { lat: 56.2639, lng: 9.5018 },
  EG: { lat: 26.8206, lng: 30.8025 },
  ES: { lat: 40.4637, lng: -3.7492 },
  FI: { lat: 61.9241, lng: 25.7482 },
  FR: { lat: 46.2276, lng: 2.2137 },
  GB: { lat: 54.5, lng: -2.5 },
  GR: { lat: 39.0742, lng: 21.8243 },
  HU: { lat: 47.1625, lng: 19.5033 },
  ID: { lat: -0.7893, lng: 113.9213 },
  IE: { lat: 53.4129, lng: -8.2439 },
  IL: { lat: 31.0461, lng: 34.8516 },
  IN: { lat: 20.5937, lng: 78.9629 },
  IR: { lat: 32.4279, lng: 53.688 },
  IT: { lat: 41.8719, lng: 12.5674 },
  JP: { lat: 36.2048, lng: 138.2529 },
  KE: { lat: -0.0236, lng: 37.9062 },
  KR: { lat: 35.9078, lng: 127.7669 },
  MX: { lat: 23.6345, lng: -102.5528 },
  MY: { lat: 4.2105, lng: 101.9758 },
  NG: { lat: 9.082, lng: 8.6753 },
  NL: { lat: 52.1326, lng: 5.2913 },
  NO: { lat: 60.472, lng: 8.4689 },
  NZ: { lat: -40.9006, lng: 174.886 },
  PE: { lat: -9.19, lng: -75.0152 },
  PH: { lat: 12.8797, lng: 121.774 },
  PK: { lat: 30.3753, lng: 69.3451 },
  PL: { lat: 51.9194, lng: 19.1451 },
  PT: { lat: 39.3999, lng: -8.2245 },
  RO: { lat: 45.9432, lng: 24.9668 },
  RU: { lat: 61.524, lng: 105.3188 },
  SE: { lat: 60.1282, lng: 18.6435 },
  SG: { lat: 1.3521, lng: 103.8198 },
  TH: { lat: 15.87, lng: 100.9925 },
  TR: { lat: 38.9637, lng: 35.2433 },
  TW: { lat: 23.6978, lng: 120.9605 },
  UA: { lat: 48.3794, lng: 31.1656 },
  US: { lat: 39.8283, lng: -98.5795 },
  VN: { lat: 14.0583, lng: 108.2772 },
  ZA: { lat: -30.5595, lng: 22.9375 },
  IQ: { lat: 33.2232, lng: 43.6793 },
  BD: { lat: 23.685, lng: 90.3563 },
  LV: { lat: 56.8796, lng: 24.6032 },
  ET: { lat: 9.145, lng: 40.4897 },
  SA: { lat: 23.8859, lng: 45.0792 },
  RS: { lat: 44.0165, lng: 21.0059 },
  BG: { lat: 42.7339, lng: 25.4858 },
  SK: { lat: 48.669, lng: 19.699 },
  MK: { lat: 41.5124, lng: 21.7453 },
  UZ: { lat: 41.3775, lng: 64.5853 },
  OTHER: { lat: 20, lng: 0 },
};

/** Alternate country centroids used by imported catalog rows. */
const ALTERNATE_COUNTRY_CENTROIDS: GeoPoint[] = [
  { lat: 46.6034, lng: 1.8883 }, // France, common gazetteer centroid
  { lat: 54, lng: -2 }, // United Kingdom, Wikidata country coordinate
];

/** True when a point is a country centroid rather than a city location. */
export function isCountryCentroidCoord(lat: number, lng: number): boolean {
  const points = [...Object.values(COUNTRY_CENTROIDS), ...ALTERNATE_COUNTRY_CENTROIDS];
  return points.some(
    (point) => Math.abs(point.lat - lat) < 0.05 && Math.abs(point.lng - lng) < 0.05,
  );
}

type CaseGeoInput = Pick<
  CrimeCase,
  "slug" | "name" | "location" | "jurisdiction" | "country" | "lat" | "lng" | "tags"
>;

export type CoordAccuracy = "city" | "centroid" | "country";

type ResolvedCaseGeo = { point: GeoPoint; accuracy: CoordAccuracy };

/** Wikidata / import placeholders and null-island coords must not be plotted as-is. */
export function isInvalidMapCoord(lat: number, lng: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return true;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return true;
  if (Math.abs(lat) < 0.05 && Math.abs(lng) < 0.05) return true;
  if (Math.abs(lat - 20) < 0.05 && Math.abs(lng) < 0.05) return true;
  return false;
}

/** True when a stored point is too coarse to treat as a city location. */
export function isCoarseMapCoord(lat: number, lng: number): boolean {
  if (isCountryCentroidCoord(lat, lng)) return true;
  return Number.isInteger(lat) && Number.isInteger(lng);
}

function locationHintCoords(text: string): GeoPoint | null {
  const lower = text.toLowerCase();
  if (/\bkansas\b/.test(lower)) return { lat: 38.5, lng: -98.0 };
  if (/\bflorida\b/.test(lower)) return { lat: 27.9944, lng: -81.7603 };
  if (/\bcalifornia\b|northern california/.test(lower)) {
    return { lat: 36.7783, lng: -119.4179 };
  }
  return null;
}

/** Resolve best map coordinates and accuracy tier for a catalog case. */
export function resolveCaseGeo(c: CaseGeoInput): ResolvedCaseGeo | null {
  const resolved = resolveCaseGeoInner(c);
  if (!resolved || isInvalidMapCoord(resolved.point.lat, resolved.point.lng)) return null;
  return resolved;
}

function accuracyForPoint(point: GeoPoint, cityMatched: boolean): CoordAccuracy {
  if (cityMatched) return "city";
  return isCountryCentroidCoord(point.lat, point.lng) ? "centroid" : "city";
}

function resolveCaseGeoInner(c: CaseGeoInput): ResolvedCaseGeo | null {
  const text = `${c.name} ${c.location} ${c.jurisdiction}`;
  let country = resolveCaseCountry(c);
  if (country === "OTHER") {
    const inferred = inferCountry(c.jurisdiction, text);
    if (inferred !== "OTHER") country = inferred;
  }

  const slugPoint = getCatalogCoords(c.slug);
  const storedPoint =
    typeof c.lat === "number" && typeof c.lng === "number"
      ? { lat: c.lat, lng: c.lng }
      : null;
  const precisePoint = [slugPoint, storedPoint].find(
    (point) =>
      point &&
      !isInvalidMapCoord(point.lat, point.lng) &&
      !isCoarseMapCoord(point.lat, point.lng) &&
      !storedCoordConflictsWithText(text, point.lat, point.lng),
  );
  if (precisePoint) {
    return { point: precisePoint, accuracy: accuracyForPoint(precisePoint, false) };
  }

  const city = inferCityFromText(text, country);
  if (city) return { point: city.point, accuracy: "city" };

  const coarsePoint = [slugPoint, storedPoint].find(
    (point) => point && !isInvalidMapCoord(point.lat, point.lng),
  );
  if (country !== "OTHER") {
    const point = COUNTRY_CENTROIDS[country];
    if (!isInvalidMapCoord(point.lat, point.lng)) {
      return { point, accuracy: "centroid" };
    }
  }
  if (coarsePoint) {
    return { point: coarsePoint, accuracy: "centroid" };
  }

  const hint = locationHintCoords(text);
  if (hint) return { point: hint, accuracy: "centroid" };

  return null;
}

/** Static catalog coordinates keyed by slug (world, multilingual, flagship). */
export function getCatalogCoords(slug: string): GeoPoint | undefined {
  return SLUG_COORDS[slug] ?? WORLD_CASE_COORDS[slug] ?? MULTILINGUAL_CASE_COORDS[slug];
}

export function resolveCaseCoordinates(c: CaseGeoInput): GeoPoint | null {
  return resolveCaseGeo(c)?.point ?? null;
}

export function resolveMonitorCountry(c: CaseGeoInput): CountryCode {
  const resolved = resolveCaseCountry(c);
  if (resolved !== "OTHER") return resolved;
  const inferred = inferCountry(c.jurisdiction, `${c.name} ${c.location}`);
  if (inferred !== "OTHER") return inferred;
  const city = inferCityFromText(`${c.name} ${c.location} ${c.jurisdiction}`, "OTHER");
  if (city?.country && city.country in COUNTRY_LABELS) return city.country as CountryCode;
  const geo = resolveCaseGeo(c);
  if (geo) {
    const fromCoord = countryFromCoord(geo.point.lat, geo.point.lng);
    if (fromCoord) return fromCoord;
  }
  return "OTHER";
}

/** Loose boxes used only when a pin has coordinates but no catalog country. */
const COUNTRY_BOXES: Partial<Record<CountryCode, [number, number, number, number][]>> = {
  US: [[24, 50, -125, -66], [51, 72, -170, -129], [18, 23, -161, -154]],
  CA: [[49, 72, -141, -52], [42, 49, -95, -52]],
  GB: [[49.8, 60.9, -8.7, 1.9]],
  IE: [[51.3, 55.5, -10.7, -5.9]],
  FR: [[42.2, 51.2, -5.2, 8.3]],
  DE: [[47.2, 55.1, 5.8, 15.1]],
  ES: [[36, 43.9, -9.4, 3.4]],
  IT: [[36.6, 47.1, 6.6, 18.6]],
  IQ: [[29, 37.4, 38.8, 48.6]],
  IN: [[8, 35.5, 68, 97.4]],
  PK: [[23.6, 37.1, 60.8, 77.8]],
  AU: [[-44, -10, 112, 154]],
  JP: [[30, 45.6, 129, 146]],
  BR: [[-34, 5.3, -74, -34.7]],
  MX: [[14.5, 32.7, -118.4, -86.7]],
  EG: [[22, 31.7, 24.7, 36.9]],
  TR: [[36, 42.1, 26, 44.8]],
  IL: [[29.4, 33.4, 34.2, 35.9]],
  UA: [[44.3, 52.4, 22.1, 40.2]],
  PL: [[49, 54.9, 14.1, 24.2]],
  NL: [[50.7, 53.6, 3.3, 7.3]],
  BE: [[49.4, 51.6, 2.5, 6.4]],
  SE: [[55.3, 69.1, 11, 24.2]],
  NO: [[57.9, 71.2, 4.5, 31.1]],
  ID: [[-11, 6.1, 95, 141]],
  ZA: [[-35, -22, 16.4, 32.9]],
};

function countryFromCoord(lat: number, lng: number): CountryCode | null {
  const hits: CountryCode[] = [];
  for (const [code, boxes] of Object.entries(COUNTRY_BOXES) as [CountryCode, [number, number, number, number][]][]) {
    if (boxes.some(([latMin, latMax, lngMin, lngMax]) => lat >= latMin && lat <= latMax && lng >= lngMin && lng <= lngMax)) {
      hits.push(code);
    }
  }
  return hits.length === 1 ? hits[0] : null;
}

/** Imported rows use 1900 when the source year is missing. Prefer a year written in the title. */
export function resolveMonitorYear(name: string, yearStart: number): number {
  if (yearStart !== 1900) return yearStart;
  const match = /^(\d{3,4})\b/.exec(name.trim());
  if (!match) return yearStart;
  const year = Number(match[1]);
  if (year >= 1000 && year <= 2026) return year;
  return yearStart;
}

export type MonitorCasePin = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  country: CountryCode;
  status: CrimeCase["status"];
  crimeCategories: CrimeCase["crimeCategories"];
  primaryCategory: CrimeCategory;
  yearStart: number;
  yearEnd?: number;
  yearUnknown: boolean;
  lat: number;
  lng: number;
  provenanceTier: CaseProvenanceTier;
  coordAccuracy: CoordAccuracy;
  relatedCaseSlugs: string[];
  imageUrl?: string;
  translated: boolean;
};

export function resolveCoordAccuracy(c: CaseGeoInput): CoordAccuracy {
  return resolveCaseGeo(c)?.accuracy ?? "country";
}

export function toMonitorPin(
  c: CrimeCase,
  extras?: {
    provenanceTier: CaseProvenanceTier;
    imageUrl?: string;
  },
): MonitorCasePin | null {
  const resolved = resolveCaseGeo(c);
  if (!resolved) return null;
  const primaryCategory = c.crimeCategories[0] ?? "homicide";
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    subtitle: c.subtitle,
    country: resolveMonitorCountry(c),
    status: c.status,
    crimeCategories: c.crimeCategories,
    primaryCategory,
    yearStart: resolveMonitorYear(c.name, c.yearStart),
    yearEnd: c.yearEnd,
    yearUnknown: resolveMonitorYear(c.name, c.yearStart) === 1900 && !c.name.trim().startsWith("1900"),
    lat: resolved.point.lat,
    lng: resolved.point.lng,
    provenanceTier: extras?.provenanceTier ?? "curated",
    coordAccuracy: resolved.accuracy,
    relatedCaseSlugs: c.relatedCaseSlugs ?? [],
    imageUrl: extras?.imageUrl,
    translated: c.tags.includes("translated-en"),
  };
}

function hashJitter(seed: string): { lat: number; lng: number } {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  const a = ((h & 0xffff) / 0xffff - 0.5) * 2;
  const b = (((h >> 16) & 0xffff) / 0xffff - 0.5) * 2;
  return { lat: a, lng: b };
}

/** Spread stacked pins so shared coordinates stay selectable without leaving the region. */
export function spreadPins(pins: MonitorCasePin[]): MonitorCasePin[] {
  const counts = new Map<string, number>();
  for (const pin of pins) {
    const key = `${pin.lat.toFixed(4)},${pin.lng.toFixed(4)}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return pins.map((p) => {
    const key = `${p.lat.toFixed(4)},${p.lng.toFixed(4)}`;
    const stacked = (counts.get(key) ?? 0) > 1;
    if (p.coordAccuracy === "city" && !stacked) return p;
    const jitter = hashJitter(p.slug);
    const scale = p.coordAccuracy === "city" ? 0.035 : p.coordAccuracy === "centroid" ? 0.45 : 0.3;
    return {
      ...p,
      lat: p.lat + jitter.lat * scale,
      lng: p.lng + jitter.lng * scale,
    };
  });
}

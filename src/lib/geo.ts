import type { CrimeCase, CountryCode, CrimeCategory } from "@/lib/types";
import type { CaseProvenanceTier } from "@/lib/validation/caseProvenance";
import { inferCountry, resolveCaseCountry } from "@/lib/country";
import { inferAdmin1FromText } from "@/lib/admin1Coords";
import { inferCityFromText } from "@/lib/cityCoords";
import { MULTILINGUAL_CASE_COORDS } from "@/data/multilingualCases";
import { WORLD_CASE_COORDS } from "@/data/worldCases";

export type GeoPoint = { lat: number; lng: number };

/** Approximate coordinates for catalog cases (city-level where known). */
export const SLUG_COORDS: Record<string, GeoPoint> = {
  ...WORLD_CASE_COORDS,
  ...MULTILINGUAL_CASE_COORDS,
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

type CaseGeoInput = Pick<
  CrimeCase,
  "slug" | "name" | "location" | "jurisdiction" | "country" | "lat" | "lng" | "tags"
>;

/** city = place-level; state = admin-1; centroid = country estimate; country = unknown/other. */
export type CoordAccuracy = "city" | "state" | "centroid" | "country";

type ResolvedCaseGeo = { point: GeoPoint; accuracy: CoordAccuracy };

/** Wikidata / import placeholders and null-island coords must not be plotted as-is. */
export function isInvalidMapCoord(lat: number, lng: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return true;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return true;
  if (Math.abs(lat) < 0.05 && Math.abs(lng) < 0.05) return true;
  if (Math.abs(lat - 20) < 0.05 && Math.abs(lng) < 0.05) return true;
  return false;
}

/** True when a point is essentially the geographic center of a country (import fallback). */
export function isNearCountryCentroid(
  point: GeoPoint,
  country: CountryCode,
  radiusDeg = 0.75,
): boolean {
  if (country === "OTHER") return false;
  const centroid = COUNTRY_CENTROIDS[country];
  if (!centroid || isInvalidMapCoord(centroid.lat, centroid.lng)) return false;
  return (
    Math.abs(point.lat - centroid.lat) <= radiusDeg &&
    Math.abs(point.lng - centroid.lng) <= radiusDeg
  );
}


/** Rough country bounding boxes used to reject mismatched city hits (e.g. Belfast, Maine). */
const COUNTRY_BOUNDS: Partial<Record<CountryCode, { minLat: number; maxLat: number; minLng: number; maxLng: number }>> = {
  US: { minLat: 24.5, maxLat: 49.5, minLng: -125, maxLng: -66.9 },
  CA: { minLat: 41.5, maxLat: 83.5, minLng: -141, maxLng: -52 },
  AU: { minLat: -44, maxLat: -10, minLng: 112, maxLng: 154 },
  GB: { minLat: 49.5, maxLat: 61, minLng: -8.5, maxLng: 2 },
  IE: { minLat: 51.3, maxLat: 55.5, minLng: -10.5, maxLng: -5.9 },
  DE: { minLat: 47.2, maxLat: 55.1, minLng: 5.8, maxLng: 15.1 },
  FR: { minLat: 41.2, maxLat: 51.2, minLng: -5.2, maxLng: 9.7 },
  MX: { minLat: 14.5, maxLat: 32.8, minLng: -118.5, maxLng: -86.5 },
  IQ: { minLat: 29, maxLat: 37.5, minLng: 38.7, maxLng: 48.8 },
};

function pointInCountryBounds(point: GeoPoint, country: CountryCode): boolean {
  const b = COUNTRY_BOUNDS[country];
  if (!b) return true;
  return (
    point.lat >= b.minLat &&
    point.lat <= b.maxLat &&
    point.lng >= b.minLng &&
    point.lng <= b.maxLng
  );
}

function firstValidPoint(
  ...candidates: Array<GeoPoint | null | undefined>
): GeoPoint | null {
  for (const p of candidates) {
    if (p && !isInvalidMapCoord(p.lat, p.lng)) return p;
  }
  return null;
}

/** Resolve best map coordinates and accuracy tier for a catalog case. */
export function resolveCaseGeo(c: CaseGeoInput): ResolvedCaseGeo | null {
  const resolved = resolveCaseGeoInner(c);
  if (!resolved || isInvalidMapCoord(resolved.point.lat, resolved.point.lng)) return null;
  return resolved;
}

function resolveCaseGeoInner(c: CaseGeoInput): ResolvedCaseGeo | null {
  const text = `${c.name} ${c.location} ${c.jurisdiction}`;
  let country = resolveCaseCountry(c);
  if (country === "OTHER") {
    const inferred = inferCountry(c.jurisdiction, text);
    if (inferred !== "OTHER") country = inferred;
  }

  const storedPoint = firstValidPoint(
    typeof c.lat === "number" && typeof c.lng === "number"
      ? { lat: c.lat, lng: c.lng }
      : null,
    SLUG_COORDS[c.slug],
  );
  const storedIsCountryCentroid =
    !!storedPoint && country !== "OTHER" && isNearCountryCentroid(storedPoint, country);

  // 1) Prefer an explicit city/place mention in the case text (beats country-centroid imports).
  const city = inferCityFromText(text);
  if (city && (country === "OTHER" || pointInCountryBounds(city.point, country))) {
    return { point: city.point, accuracy: "city" };
  }

  // 2) Real coordinates that are not just the country centroid → treat as place-level.
  //    Also reject stored points that fall outside the case country (bad city matches persisted earlier).
  if (
    storedPoint &&
    !storedIsCountryCentroid &&
    (country === "OTHER" || pointInCountryBounds(storedPoint, country))
  ) {
    return { point: storedPoint, accuracy: "city" };
  }

  // 3) State / province / nation region when named (US states, CA provinces, AU, UK, …).
  const admin1 = inferAdmin1FromText(text);
  if (admin1) {
    return {
      point: { lat: admin1.lat, lng: admin1.lng },
      accuracy: "state",
    };
  }

  // 4) Fall back to country centroid (including stored centroid imports).
  if (storedPoint && storedIsCountryCentroid) {
    return { point: storedPoint, accuracy: "centroid" };
  }

  if (country !== "OTHER") {
    const point = COUNTRY_CENTROIDS[country];
    if (isInvalidMapCoord(point.lat, point.lng)) return null;
    return { point, accuracy: "centroid" };
  }

  return null;
}

/** Static catalog coordinates keyed by slug (world, multilingual, flagship). */
export function getCatalogCoords(slug: string): GeoPoint | undefined {
  return SLUG_COORDS[slug];
}

export function resolveCaseCoordinates(c: CaseGeoInput): GeoPoint | null {
  return resolveCaseGeo(c)?.point ?? null;
}

export type MonitorCasePin = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  location: string;
  country: CountryCode;
  status: CrimeCase["status"];
  crimeCategories: CrimeCase["crimeCategories"];
  primaryCategory: CrimeCategory;
  yearStart: number;
  yearEnd?: number;
  lat: number;
  lng: number;
  provenanceTier: CaseProvenanceTier;
  coordAccuracy: CoordAccuracy;
  relatedCaseSlugs: string[];
  imageUrl?: string;
  tags: string[];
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
    location: c.location,
    country: resolveCaseCountry(c),
    status: c.status,
    crimeCategories: c.crimeCategories,
    primaryCategory,
    yearStart: c.yearStart,
    yearEnd: c.yearEnd,
    lat: resolved.point.lat,
    lng: resolved.point.lng,
    provenanceTier: extras?.provenanceTier ?? "curated",
    coordAccuracy: resolved.accuracy,
    relatedCaseSlugs: c.relatedCaseSlugs ?? [],
    imageUrl: extras?.imageUrl,
    tags: c.tags,
  };
}

function hashJitter(seed: string): { lat: number; lng: number } {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  const a = ((h & 0xffff) / 0xffff - 0.5) * 2;
  const b = (((h >> 16) & 0xffff) / 0xffff - 0.5) * 2;
  return { lat: a, lng: b };
}

/** Spread non-city pins slightly so stacks remain readable without drifting far from true region. */
export function spreadPins(pins: MonitorCasePin[]): MonitorCasePin[] {
  return pins.map((p) => {
    if (p.coordAccuracy === "city") return p;
    const jitter = hashJitter(p.slug);
    const scale =
      p.coordAccuracy === "state" ? 1.1 : p.coordAccuracy === "centroid" ? 2.5 : 1.5;
    return {
      ...p,
      lat: p.lat + jitter.lat * scale,
      lng: p.lng + jitter.lng * scale,
    };
  });
}

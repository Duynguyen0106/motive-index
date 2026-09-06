/**
 * Admin-1 (state / province / region) centroids for map pinning when
 * city-level coordinates are unavailable but a region is mentioned.
 */

export type Admin1Point = { lat: number; lng: number; label: string };

/** US state / DC geographic centers (approx). */
export const US_STATE_CENTROIDS: Record<string, Admin1Point> = {
  alabama: { lat: 32.806671, lng: -86.79113, label: "Alabama" },
  alaska: { lat: 61.370716, lng: -152.404419, label: "Alaska" },
  arizona: { lat: 33.729759, lng: -111.431221, label: "Arizona" },
  arkansas: { lat: 34.969704, lng: -92.373123, label: "Arkansas" },
  california: { lat: 36.116203, lng: -119.681564, label: "California" },
  colorado: { lat: 39.059811, lng: -105.311104, label: "Colorado" },
  connecticut: { lat: 41.597782, lng: -72.755371, label: "Connecticut" },
  delaware: { lat: 39.318523, lng: -75.507141, label: "Delaware" },
  florida: { lat: 27.766279, lng: -81.686783, label: "Florida" },
  georgia: { lat: 33.040619, lng: -83.643074, label: "Georgia" },
  hawaii: { lat: 21.094318, lng: -157.498337, label: "Hawaii" },
  idaho: { lat: 44.240459, lng: -114.478828, label: "Idaho" },
  illinois: { lat: 40.349457, lng: -88.986137, label: "Illinois" },
  indiana: { lat: 39.849426, lng: -86.258278, label: "Indiana" },
  iowa: { lat: 42.011539, lng: -93.210526, label: "Iowa" },
  kansas: { lat: 38.5266, lng: -96.726486, label: "Kansas" },
  kentucky: { lat: 37.66814, lng: -84.670067, label: "Kentucky" },
  louisiana: { lat: 31.169546, lng: -91.867805, label: "Louisiana" },
  maine: { lat: 44.693947, lng: -69.381927, label: "Maine" },
  maryland: { lat: 39.063946, lng: -76.802101, label: "Maryland" },
  massachusetts: { lat: 42.230171, lng: -71.530106, label: "Massachusetts" },
  michigan: { lat: 43.326618, lng: -84.536095, label: "Michigan" },
  minnesota: { lat: 45.694454, lng: -93.900192, label: "Minnesota" },
  mississippi: { lat: 32.741646, lng: -89.678696, label: "Mississippi" },
  missouri: { lat: 38.456085, lng: -92.288368, label: "Missouri" },
  montana: { lat: 46.921925, lng: -110.454353, label: "Montana" },
  nebraska: { lat: 41.12537, lng: -98.268082, label: "Nebraska" },
  nevada: { lat: 38.313515, lng: -117.055374, label: "Nevada" },
  "new hampshire": { lat: 43.452492, lng: -71.563896, label: "New Hampshire" },
  "new jersey": { lat: 40.298904, lng: -74.521011, label: "New Jersey" },
  "new mexico": { lat: 34.840515, lng: -106.248482, label: "New Mexico" },
  "new york": { lat: 42.165726, lng: -74.948051, label: "New York State" },
  "north carolina": { lat: 35.630066, lng: -79.806419, label: "North Carolina" },
  "north dakota": { lat: 47.528912, lng: -99.784012, label: "North Dakota" },
  ohio: { lat: 40.388783, lng: -82.764915, label: "Ohio" },
  oklahoma: { lat: 35.565342, lng: -96.928917, label: "Oklahoma" },
  oregon: { lat: 44.572021, lng: -122.070938, label: "Oregon" },
  pennsylvania: { lat: 40.590752, lng: -77.209755, label: "Pennsylvania" },
  "rhode island": { lat: 41.680893, lng: -71.51178, label: "Rhode Island" },
  "south carolina": { lat: 33.856892, lng: -80.945007, label: "South Carolina" },
  "south dakota": { lat: 44.299782, lng: -99.438828, label: "South Dakota" },
  tennessee: { lat: 35.747845, lng: -86.692345, label: "Tennessee" },
  texas: { lat: 31.054487, lng: -97.563461, label: "Texas" },
  utah: { lat: 40.150032, lng: -111.862434, label: "Utah" },
  vermont: { lat: 44.045876, lng: -72.710686, label: "Vermont" },
  virginia: { lat: 37.769337, lng: -78.169968, label: "Virginia" },
  washington: { lat: 47.400902, lng: -121.490494, label: "Washington" },
  "west virginia": { lat: 38.491226, lng: -80.954453, label: "West Virginia" },
  wisconsin: { lat: 44.268543, lng: -89.616508, label: "Wisconsin" },
  wyoming: { lat: 42.755966, lng: -107.30249, label: "Wyoming" },
  "district of columbia": { lat: 38.9072, lng: -77.0369, label: "Washington, D.C." },
  "washington dc": { lat: 38.9072, lng: -77.0369, label: "Washington, D.C." },
  "washington, d.c.": { lat: 38.9072, lng: -77.0369, label: "Washington, D.C." },
};

/** USPS abbreviations → state key in US_STATE_CENTROIDS. */
export const US_STATE_ABBREV: Record<string, string> = {
  al: "alabama",
  ak: "alaska",
  az: "arizona",
  ar: "arkansas",
  ca: "california",
  co: "colorado",
  ct: "connecticut",
  de: "delaware",
  fl: "florida",
  ga: "georgia",
  hi: "hawaii",
  id: "idaho",
  il: "illinois",
  in: "indiana",
  ia: "iowa",
  ks: "kansas",
  ky: "kentucky",
  la: "louisiana",
  me: "maine",
  md: "maryland",
  ma: "massachusetts",
  mi: "michigan",
  mn: "minnesota",
  ms: "mississippi",
  mo: "missouri",
  mt: "montana",
  ne: "nebraska",
  nv: "nevada",
  nh: "new hampshire",
  nj: "new jersey",
  nm: "new mexico",
  ny: "new york",
  nc: "north carolina",
  nd: "north dakota",
  oh: "ohio",
  ok: "oklahoma",
  or: "oregon",
  pa: "pennsylvania",
  ri: "rhode island",
  sc: "south carolina",
  sd: "south dakota",
  tn: "tennessee",
  tx: "texas",
  ut: "utah",
  vt: "vermont",
  va: "virginia",
  wa: "washington",
  wv: "west virginia",
  wi: "wisconsin",
  wy: "wyoming",
  dc: "district of columbia",
};

/** Canadian provinces / territories. */
export const CA_PROVINCE_CENTROIDS: Record<string, Admin1Point> = {
  alberta: { lat: 53.9333, lng: -116.5765, label: "Alberta" },
  "british columbia": { lat: 53.7267, lng: -127.6476, label: "British Columbia" },
  manitoba: { lat: 53.7609, lng: -98.8139, label: "Manitoba" },
  "new brunswick": { lat: 46.5653, lng: -66.4619, label: "New Brunswick" },
  "newfoundland and labrador": { lat: 53.1355, lng: -57.6604, label: "Newfoundland and Labrador" },
  "northwest territories": { lat: 64.8255, lng: -124.8457, label: "Northwest Territories" },
  "nova scotia": { lat: 44.682, lng: -63.7443, label: "Nova Scotia" },
  nunavut: { lat: 70.2998, lng: -83.1076, label: "Nunavut" },
  ontario: { lat: 51.2538, lng: -85.3232, label: "Ontario" },
  "prince edward island": { lat: 46.5107, lng: -63.4168, label: "Prince Edward Island" },
  quebec: { lat: 52.9399, lng: -73.5491, label: "Quebec" },
  saskatchewan: { lat: 52.9399, lng: -106.4509, label: "Saskatchewan" },
  yukon: { lat: 64.2823, lng: -135, label: "Yukon" },
};

/** Australian states / territories. */
export const AU_STATE_CENTROIDS: Record<string, Admin1Point> = {
  "new south wales": { lat: -32.15, lng: 147.0, label: "New South Wales" },
  victoria: { lat: -36.85, lng: 144.45, label: "Victoria" },
  queensland: { lat: -22.5, lng: 144.5, label: "Queensland" },
  "western australia": { lat: -25.0, lng: 122.0, label: "Western Australia" },
  "south australia": { lat: -30.0, lng: 135.5, label: "South Australia" },
  tasmania: { lat: -42.0, lng: 147.0, label: "Tasmania" },
  "northern territory": { lat: -19.5, lng: 133.5, label: "Northern Territory" },
  "australian capital territory": { lat: -35.4735, lng: 149.0124, label: "Australian Capital Territory" },
};

/** UK constituent countries / major nations. */
export const GB_NATION_CENTROIDS: Record<string, Admin1Point> = {
  england: { lat: 52.3555, lng: -1.1743, label: "England" },
  scotland: { lat: 56.4907, lng: -4.2026, label: "Scotland" },
  wales: { lat: 52.1307, lng: -3.7837, label: "Wales" },
  "northern ireland": { lat: 54.7877, lng: -6.4923, label: "Northern Ireland" },
};

const ADMIN1_PATTERN_SOURCES: [RegExp, Admin1Point][] = [
  ...Object.entries(US_STATE_CENTROIDS).map(
    ([key, point]): [RegExp, Admin1Point] => [new RegExp(`\\b${escapeRe(key)}\\b`, "i"), point],
  ),
  ...Object.entries(CA_PROVINCE_CENTROIDS).map(
    ([key, point]): [RegExp, Admin1Point] => [new RegExp(`\\b${escapeRe(key)}\\b`, "i"), point],
  ),
  ...Object.entries(AU_STATE_CENTROIDS).map(
    ([key, point]): [RegExp, Admin1Point] => [new RegExp(`\\b${escapeRe(key)}\\b`, "i"), point],
  ),
  ...Object.entries(GB_NATION_CENTROIDS).map(
    ([key, point]): [RegExp, Admin1Point] => [new RegExp(`\\b${escapeRe(key)}\\b`, "i"), point],
  ),
].sort((a, b) => b[0].source.length - a[0].source.length);

function escapeRe(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Infer an admin-1 (state/province) pin from free text. */
export function inferAdmin1FromText(text: string): Admin1Point | null {
  const lower = text.toLowerCase();

  // Prefer ", ST" / " ST " style US abbreviations (avoid matching short words mid-token).
  const abbrevMatch = lower.match(/(?:^|[\s,])([a-z]{2})(?:\s*,|\s*$|\s+usa?\b|\s+united states\b)/);
  if (abbrevMatch) {
    const key = US_STATE_ABBREV[abbrevMatch[1]];
    if (key && US_STATE_CENTROIDS[key]) return US_STATE_CENTROIDS[key];
  }

  for (const [pattern, point] of ADMIN1_PATTERN_SOURCES) {
    if (pattern.test(lower)) return point;
  }
  return null;
}

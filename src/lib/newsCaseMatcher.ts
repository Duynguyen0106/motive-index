import { resolveCaseCountry } from "@/lib/country";
import type { CountryCode, CrimeCase } from "@/lib/types";

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Prefer whole-token matches so short fragments do not false-positive. */
function includesTerm(hay: string, term: string): boolean {
  if (!term) return false;
  if (term.includes(" ")) return hay.includes(term);
  return new RegExp(`(?:^|\\s)${escapeRegex(term)}(?:\\s|$)`).test(hay);
}

/** Common surnames that must not link dossiers from a single-token hit. */
const WEAK_SINGLE_TOKENS = new Set([
  "smith",
  "jones",
  "brown",
  "wilson",
  "taylor",
  "thomas",
  "moore",
  "martin",
  "jackson",
  "thompson",
  "white",
  "harris",
  "clark",
  "lewis",
  "robinson",
  "walker",
  "young",
  "allen",
  "king",
  "wright",
  "scott",
  "green",
  "baker",
  "adams",
  "nelson",
  "hill",
  "campbell",
  "mitchell",
  "roberts",
  "carter",
  "phillips",
  "evans",
  "turner",
  "parker",
  "collins",
  "edward",
  "edwards",
  "murphy",
  "cook",
  "rogers",
  "morgan",
  "cooper",
  "richardson",
  "cox",
  "howard",
  "ward",
  "torres",
  "peterson",
  "gray",
  "ramirez",
  "james",
  "watson",
  "brooks",
  "kelly",
  "sanders",
  "price",
  "bennett",
  "wood",
  "barnes",
  "ross",
  "henderson",
  "coleman",
  "jenkins",
  "perry",
  "powell",
  "long",
  "patterson",
  "hughes",
  "flores",
  "washington",
  "butler",
  "simmons",
  "foster",
  "gonzales",
  "bryant",
  "alexander",
  "russell",
  "griffin",
  "diaz",
  "hayes",
  "myers",
  "ford",
  "hamilton",
  "graham",
  "sullivan",
  "wallace",
  "woods",
  "cole",
  "west",
  "jordan",
  "owens",
  "reynolds",
  "fisher",
  "ellis",
  "harrison",
  "gibson",
  "mcdonald",
  "cruz",
  "marshall",
  "ortiz",
  "gomez",
  "murray",
  "freeman",
  "wells",
  "webb",
  "simpson",
  "stevens",
  "tucker",
  "porter",
  "hunter",
  "hicks",
  "crawford",
  "henry",
  "boyd",
  "mason",
  "morales",
  "kennedy",
  "warren",
  "dixon",
  "ramos",
  "reyes",
  "burns",
  "gordon",
  "shaw",
  "holmes",
  "rice",
  "robertson",
  "hunt",
  "black",
  "daniels",
  "palmer",
  "mills",
  "nichols",
  "grant",
  "knight",
  "ferguson",
  "rose",
  "stone",
  "hawkins",
  "dunn",
  "perkins",
  "hudson",
  "spencer",
  "gardner",
  "stephens",
  "payne",
  "pierce",
  "berry",
  "matthews",
  "arnold",
  "wagner",
  "willis",
  "ray",
  "watkins",
  "olson",
  "carroll",
  "duncan",
  "snyder",
  "hart",
  "cunningham",
  "bradley",
  "lane",
  "andrews",
  "ruiz",
  "harper",
  "fox",
  "riley",
  "armstrong",
  "carpenter",
  "weaver",
  "greene",
  "lawrence",
  "elliott",
  "chavez",
  "sims",
  "austin",
  "peters",
  "kelley",
  "franklin",
  "lawson",
  "fields",
  "gutierrez",
  "ryan",
  "schmidt",
  "carr",
  "vasquez",
  "castillo",
  "wheeler",
  "chapman",
  "oliver",
  "montgomery",
  "richards",
  "williamson",
  "johnston",
  "banks",
  "meyer",
  "bishop",
  "mccoy",
  "howell",
  "alvarez",
  "morrison",
  "hansen",
  "fernandez",
  "garza",
  "harvey",
  "little",
  "burton",
  "stanley",
  "nguyen",
  "george",
  "jacobs",
  "reid",
  "kim",
  "fuller",
  "lynch",
  "dean",
  "gilbert",
  "garrett",
  "romero",
  "welch",
  "larson",
  "frazier",
  "burke",
  "hanson",
  "day",
  "mendoza",
  "moreno",
  "bowman",
  "medina",
  "fowler",
  "brewer",
  "hoffman",
  "carlson",
  "silva",
  "pearson",
  "holland",
  "douglas",
  "fleming",
  "jensen",
  "vargas",
  "byrd",
  "davidson",
  "hopkins",
  "may",
  "terry",
  "herrera",
  "wade",
  "soto",
  "walters",
  "curtis",
  "neal",
  "caldwell",
  "lowe",
  "jennings",
  "barnett",
  "graves",
  "jimenez",
  "horton",
  "shelton",
  "barrett",
  "obrien",
  "castro",
  "sutton",
  "gregory",
  "mckinney",
  "lucas",
  "miles",
  "craig",
  "rodriquez",
  "chambers",
  "holt",
  "lambert",
  "fletcher",
  "watts",
  "bates",
  "hale",
  "rhodes",
  "pena",
  "beck",
  "newman",
  "haynes",
  "mcdaniel",
  "mendez",
  "bush",
  "vaughn",
  "parks",
  "dawson",
  "santiago",
  "norris",
  "hardy",
  "love",
  "steele",
  "curry",
  "powers",
  "schultz",
  "barker",
  "guzman",
  "page",
  "munoz",
  "ball",
  "keller",
  "chandler",
  "weber",
  "leonard",
  "walsh",
  "lyons",
  "ramsey",
  "wolfe",
  "schneider",
  "mullins",
  "benson",
  "sharp",
  "bowen",
  "daniel",
  "barber",
  "cummings",
  "hines",
  "baldwin",
  "griffith",
  "valdez",
  "hubbard",
  "salazar",
  "reeves",
  "warner",
  "stevenson",
  "burgess",
  "santos",
  "tate",
  "cross",
  "garner",
  "mann",
  "mack",
  "moss",
  "joseph",
  "malone",
  "whitaker",
  "guerrero",
  "aguilar",
]);

type MatchTerm = { term: string; kind: "full" | "alias" | "surname" };

function collectTerms(c: CrimeCase): MatchTerm[] {
  const out: MatchTerm[] = [];
  const seen = new Set<string>();

  function add(term: string, kind: MatchTerm["kind"]) {
    if (seen.has(term)) return;
    seen.add(term);
    out.push({ term, kind });
  }

  for (const raw of [c.name, c.nameOriginal, ...(c.aliases ?? [])]) {
    if (!raw) continue;
    const n = normalize(raw);
    if (n.length >= 4) {
      add(n, raw === c.name || raw === c.nameOriginal ? "full" : "alias");
    }
    const parts = n.split(" ").filter((p) => p.length >= 6);
    // Only expose distinctive last tokens — never weak common surnames alone.
    if (parts.length >= 2) {
      const last = parts[parts.length - 1]!;
      if (last.length >= 7 && !WEAK_SINGLE_TOKENS.has(last)) {
        add(last, "surname");
      }
    }
  }
  return out;
}

export type MatchCaseOptions = {
  country?: CountryCode;
};

/**
 * Match RSS headlines to archive dossiers by name / alias overlap.
 * Prefers multi-token names; requires country agreement for surname-only hits.
 */
export function matchCaseSlugFromText(
  text: string,
  cases: CrimeCase[],
  options?: MatchCaseOptions,
): string | undefined {
  const hay = normalize(text);
  if (hay.length < 4) return undefined;

  let best: { slug: string; score: number } | undefined;

  for (const c of cases) {
    const caseCountry = resolveCaseCountry(c);
    const countryMismatch =
      Boolean(options?.country) &&
      options!.country !== "OTHER" &&
      caseCountry !== "OTHER" &&
      options!.country !== caseCountry;

    for (const { term, kind } of collectTerms(c)) {
      if (!includesTerm(hay, term)) continue;
      if (countryMismatch && kind === "surname") continue;

      let score = term.length;
      if (kind === "full") score += 40;
      else if (kind === "alias") score += 25;
      else score += 2;

      if (!best || score > best.score) {
        best = { slug: c.slug, score };
      }
    }
  }

  // Full/alias hits clear easily; surname-only needs a long distinctive token.
  return best && best.score >= 12 ? best.slug : undefined;
}

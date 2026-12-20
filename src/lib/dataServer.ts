import {
  getAllCases,
  getAllDocuments,
  getAnalyses,
  getCaseBySlug,
  getCaseOfWeek,
  getContributions,
  getUpdates,
  getUpdatesTotal,
  searchCasesFrom,
  searchDocumentsFrom,
} from "@/lib/data";
import { getCaseNarrative } from "@/data/narratives";
import { filterPublicCases } from "@/lib/casePublishState";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import {
  loadCasesFromSupabase,
  loadContributionsFromSupabase,
  loadDocumentsFromSupabase,
  loadUpdatesFromSupabase,
} from "@/lib/repository";
import type {
  CaseDocument,
  ContributionSubmission,
  CrimeCase,
  LiveUpdate,
  SearchFilters,
} from "@/lib/types";

export function shouldReadFromSupabase(): boolean {
  return isSupabaseConfigured() && process.env.MOTIVE_INDEX_SUPABASE_READ === "1";
}

function withNarrative(crimeCase: CrimeCase): CrimeCase {
  if (crimeCase.narrative) return crimeCase;
  const narrative = getCaseNarrative(crimeCase.slug);
  return narrative ? { ...crimeCase, narrative } : crimeCase;
}

/** Prefer Supabase when MOTIVE_INDEX_SUPABASE_READ=1, else local JSON store. */
export async function getAllCasesAsync(): Promise<CrimeCase[]> {
  if (shouldReadFromSupabase()) {
    const remote = await loadCasesFromSupabase();
    if (remote.length) {
      return remote
        .slice()
        .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }
  }
  return getAllCases();
}

export async function getPublicCasesAsync(): Promise<CrimeCase[]> {
  return filterPublicCases(await getAllCasesAsync());
}

export async function getCaseBySlugAsync(slug: string): Promise<CrimeCase | undefined> {
  if (!shouldReadFromSupabase()) return getCaseBySlug(slug);
  const found = (await getAllCasesAsync()).find((crimeCase) => crimeCase.slug === slug);
  return found ? withNarrative(found) : undefined;
}

export async function getCaseByIdOrSlugAsync(idOrSlug: string): Promise<CrimeCase | undefined> {
  const key = decodeURIComponent(idOrSlug);
  const all = await getAllCasesAsync();
  const found = all.find((crimeCase) => crimeCase.id === key) ?? all.find((crimeCase) => crimeCase.slug === key);
  if (!found) return undefined;
  return (await getCaseBySlugAsync(found.slug)) ?? found;
}

export async function getCaseOfWeekAsync(): Promise<CrimeCase | undefined> {
  if (!shouldReadFromSupabase()) return getCaseOfWeek();
  const all = await getAllCasesAsync();
  return (
    all.find((crimeCase) => crimeCase.caseOfWeek) ??
    all.find((crimeCase) => crimeCase.featured && crimeCase.analysis.status === "published")
  );
}

export async function getAllDocumentsAsync(): Promise<CaseDocument[]> {
  if (shouldReadFromSupabase()) {
    const remote = await loadDocumentsFromSupabase();
    if (remote.length) return remote;
  }
  return getAllDocuments();
}

export async function getDocumentsForCaseAsync(slug: string): Promise<CaseDocument[]> {
  return (await getAllDocumentsAsync()).filter((document) => document.caseSlug === slug);
}

export async function getUpdatesAsync(limit = 20): Promise<LiveUpdate[]> {
  if (shouldReadFromSupabase()) {
    const remote = await loadUpdatesFromSupabase(limit);
    if (remote.length) return remote.slice(0, limit);
  }
  return getUpdates(limit);
}

export async function getUpdatesTotalAsync(): Promise<number> {
  if (shouldReadFromSupabase()) {
    const remote = await loadUpdatesFromSupabase(1000);
    if (remote.length) return remote.length;
  }
  return getUpdatesTotal();
}

export async function getContributionsAsync(): Promise<ContributionSubmission[]> {
  if (shouldReadFromSupabase()) {
    const remote = await loadContributionsFromSupabase();
    if (remote.length) return remote;
  }
  return getContributions();
}

export async function getAnalysesAsync() {
  if (!shouldReadFromSupabase()) return getAnalyses();
  return (await getAllCasesAsync())
    .filter((crimeCase) => crimeCase.analysis.status === "published")
    .flatMap((crimeCase) =>
      (crimeCase.analysis.expertCommentary ?? []).map((comment) => ({
        caseSlug: crimeCase.slug,
        caseName: crimeCase.name,
        comment,
      })),
    );
}

export async function searchDocumentsAsync(filters: SearchFilters): Promise<CaseDocument[]> {
  return searchDocumentsFrom(await getAllDocumentsAsync(), filters);
}

export async function searchPublicCasesAsync(filters: SearchFilters): Promise<CrimeCase[]> {
  return searchCasesFrom(await getPublicCasesAsync(), filters);
}

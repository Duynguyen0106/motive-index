import { searchDocumentsAsync, searchPublicCasesAsync } from "@/lib/dataServer";
import type { SearchFilters } from "@/lib/types";

export async function runSearch(filters: SearchFilters) {
  const [cases, documents] = await Promise.all([
    searchPublicCasesAsync(filters),
    searchDocumentsAsync(filters),
  ]);
  return { cases, documents };
}

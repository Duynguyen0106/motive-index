/**
 * Hydrate the large Wikidata catalog after Worker startup.
 * Cloudflare rejects Workers that parse this dataset in global scope (>1s CPU).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { rebuildCaseEnrichments } from "@/data/catalog";
import { hydrateReferenceOverrides } from "@/data/caseReferenceCatalog";
import { hydrateWorldCatalog, type WorldCaseDef } from "@/data/worldCases";
import type { CaseReference } from "@/lib/types";

const g = globalThis as unknown as { __motiveCatalogReady?: boolean };

function isCloudflareWorker(): boolean {
  return typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
}

function candidateDataDirs(): string[] {
  const dirs = [path.join(process.cwd(), "src", "data")];
  try {
    dirs.push(path.dirname(fileURLToPath(import.meta.url)));
  } catch {
    /* bundled Workers may not expose a usable module URL */
  }
  return dirs;
}

function readCatalogJson<T>(relativePath: string): T {
  let lastError: unknown;
  for (const dir of candidateDataDirs()) {
    try {
      return JSON.parse(readFileSync(path.join(dir, relativePath), "utf8")) as T;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error(`Missing catalog file ${relativePath}`);
}

function applyCatalog(
  imported: WorldCaseDef[],
  refs: Record<string, CaseReference[]>,
  bulk: WorldCaseDef[] = [],
): void {
  // References must land before world enrichments call buildCaseReferences().
  hydrateReferenceOverrides(refs);
  hydrateWorldCatalog(imported, bulk);
  rebuildCaseEnrichments();
  g.__motiveCatalogReady = true;
}

/** Node/tsx path: load JSON from disk before scripts or Next.js handlers run. */
export function bootCatalogForNode(): void {
  if (g.__motiveCatalogReady || isCloudflareWorker()) return;
  const imported = readCatalogJson<WorldCaseDef[]>("imported/wikidataCases.generated.json");
  const refs = readCatalogJson<Record<string, CaseReference[]>>(
    "imported/wikidataReferences.generated.json",
  );
  applyCatalog(imported, refs);
}

/** Worker/request path: parse the generated JSON after the isolate has started. */
export async function ensureCatalogReady(): Promise<void> {
  if (g.__motiveCatalogReady) return;
  if (!isCloudflareWorker()) {
    bootCatalogForNode();
    return;
  }
  const [{ default: imported }, { default: refs }] = await Promise.all([
    import("@/data/imported/wikidataCases.generated.json"),
    import("@/data/imported/wikidataReferences.generated.json"),
  ]);
  applyCatalog(imported as WorldCaseDef[], refs as Record<string, CaseReference[]>);
}

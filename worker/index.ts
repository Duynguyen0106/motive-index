/**
 * Custom Cloudflare Worker entry: keep vinext HTTP handling and add the
 * daily live-update cron that previously lived in vercel.json.
 */
import handler from "vinext/server/fetch-handler";
import { ensureCatalogReady } from "../src/data/ensureCatalog";
import { invalidateStoreCache } from "../src/lib/data";

type WorkerEnv = {
  CRON_SECRET?: string;
};

/** Passed through to vinext. Declared locally so Next typecheck does not need generated Worker types. */
type WorkerContext = {
  waitUntil(promise: Promise<unknown>): void;
};

type ScheduledEvent = {
  readonly scheduledTime: number;
  readonly cron: string;
};

type FetchHandler = {
  fetch: (
    request: Request,
    env: WorkerEnv,
    ctx: WorkerContext,
  ) => Response | Promise<Response>;
};

const app = handler as unknown as FetchHandler;
const catalogState = globalThis as unknown as { __motiveStoreHydrated?: boolean };

async function readyCatalog(): Promise<void> {
  await ensureCatalogReady();
  if (!catalogState.__motiveStoreHydrated) {
    invalidateStoreCache();
    catalogState.__motiveStoreHydrated = true;
  }
}

export default {
  async fetch(request: Request, env: WorkerEnv, ctx: WorkerContext) {
    await readyCatalog();
    return app.fetch(request, env, ctx);
  },

  async scheduled(
    _controller: ScheduledEvent,
    env: WorkerEnv,
    ctx: WorkerContext,
  ) {
    const headers = new Headers({ "content-type": "application/json" });
    if (env.CRON_SECRET) {
      headers.set("authorization", `Bearer ${env.CRON_SECRET}`);
    }

    const request = new Request("https://motive-index.internal/api/cron/live-update", {
      method: "POST",
      headers,
      body: JSON.stringify({ limit: 5 }),
    });

    await readyCatalog();
    const response = await app.fetch(request, env, ctx);
    if (!response.ok) {
      const body = await response.text().catch(() => "");
      throw new Error(`Live-update cron failed (${response.status}): ${body.slice(0, 300)}`);
    }
  },
};

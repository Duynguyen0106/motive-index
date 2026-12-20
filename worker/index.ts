/**
 * Custom Cloudflare Worker entry: keep vinext HTTP handling and add the
 * daily live-update cron that previously lived in vercel.json.
 */
import handler from "vinext/server/fetch-handler";

type WorkerEnv = {
  CRON_SECRET?: string;
};

type FetchHandler = {
  fetch: (
    request: Request,
    env: WorkerEnv,
    ctx: ExecutionContext,
  ) => Response | Promise<Response>;
};

const app = handler as unknown as FetchHandler;

export default {
  fetch(request: Request, env: WorkerEnv, ctx: ExecutionContext) {
    return app.fetch(request, env, ctx);
  },

  async scheduled(
    _controller: ScheduledController,
    env: WorkerEnv,
    ctx: ExecutionContext,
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

    const response = await app.fetch(request, env, ctx);
    if (!response.ok) {
      const body = await response.text().catch(() => "");
      throw new Error(`Live-update cron failed (${response.status}): ${body.slice(0, 300)}`);
    }
  },
};

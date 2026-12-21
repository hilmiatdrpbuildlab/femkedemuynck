/**
 * Worker entry: the SvelteKit app (built by adapter-cloudflare) plus a Cron Trigger.
 * adapter-cloudflare only exports `fetch`, so scheduled work is done by calling the app's own
 * protected endpoint. The cron schedule lives in wrangler.jsonc ("triggers").
 *
 * The adapter reads wrangler.build.jsonc (see vite.config.ts), not wrangler.jsonc: it writes its
 * worker to that file's `main`, and would otherwise overwrite this file on every build.
 *
 * Hourly at :15 → POST /api/cron/scrada-sync (HeyClients → Scrada). Scrada processes receipts
 * nightly at 00:30 Belgian time; Belgium's offset is whole hours, so a run always falls at 00:15
 * Belgian time, before that. The request also runs the app's hooks, so scheduled CMS posts get
 * published on the same tick.
 */
import app from '../.svelte-kit/cloudflare/_worker.js';

export default {
	fetch: (request, env, ctx) => app.fetch(request, env, ctx),

	async scheduled(controller, env, ctx) {
		if (!env.CRON_SECRET) {
			console.info('[cron] CRON_SECRET not set: nothing to do');
			return;
		}
		const request = new Request('https://cron.internal/api/cron/scrada-sync', {
			method: 'POST',
			headers: { authorization: `Bearer ${env.CRON_SECRET}`, 'content-type': 'application/json' },
			body: '{}'
		});
		const response = await app.fetch(request, env, ctx);
		const body = await response.text();
		console.info(`[cron] scrada-sync ${response.status} ${body.slice(0, 4000)}`);
		if (response.status >= 500) throw new Error(`scrada-sync failed with ${response.status}`);
	}
};

import { error, json } from '@sveltejs/kit';
import {
	BREVO_API_KEY,
	CRON_SECRET,
	EMAIL_FROM,
	EMAIL_FROM_NAME,
	SCRADA_ALERT_TEAM,
	SCRADA_ALERT_TO,
	HEYCLIENTS_LOCATION_ID,
	HEYCLIENTS_TOKEN,
	SCRADA_API_KEY,
	SCRADA_COMPANY_ID,
	SCRADA_DRY_RUN,
	SCRADA_ENVIRONMENT,
	SCRADA_LIVE_FROM,
	SCRADA_PASSWORD,
	SCRADA_VAT_RATES
} from '$app/env/private';
import { sha256 } from '$lib/server/crypto';
import { inspectScradaReceipts, runScradaBridge } from '$lib/server/scrada-bridge';
import type { RequestHandler } from './$types';

/**
 * HeyClients → Scrada sync. Called hourly by the Cron Trigger (worker/index.js) and usable by
 * hand: `curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://…/api/cron/scrada-sync`.
 * Without CRON_SECRET configured the endpoint does not exist.
 * `?inspect=receipts`: read-only list of the fields Scrada returns for stored receipts.
 */
export const POST: RequestHandler = async ({ request, locals, url }) => {
	if (!CRON_SECRET) error(404, 'Niet gevonden.');
	const given = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
	// Compare digests so the check takes the same time whatever the input.
	if ((await sha256(given)) !== (await sha256(CRON_SECRET))) {
		return json({ status: 'unauthorized' }, { status: 401 });
	}
	if (url.searchParams.get('inspect') === 'receipts') {
		// Read-only: which fields Scrada returns for stored receipts (no personal data).
		try {
			return json(
				await inspectScradaReceipts({
					SCRADA_ENVIRONMENT,
					SCRADA_COMPANY_ID,
					SCRADA_API_KEY,
					SCRADA_PASSWORD,
					HEYCLIENTS_TOKEN,
					HEYCLIENTS_LOCATION_ID,
					SCRADA_LIVE_FROM
				})
			);
		} catch (e) {
			return json(
				{ status: 'error', reason: e instanceof Error ? e.message : String(e) },
				{ status: 500 }
			);
		}
	}
	const report = await runScradaBridge(locals.db, {
		HEYCLIENTS_TOKEN,
		HEYCLIENTS_LOCATION_ID,
		SCRADA_ENVIRONMENT,
		SCRADA_COMPANY_ID,
		SCRADA_API_KEY,
		SCRADA_PASSWORD,
		SCRADA_LIVE_FROM,
		SCRADA_DRY_RUN,
		SCRADA_VAT_RATES,
		BREVO_API_KEY,
		EMAIL_FROM,
		EMAIL_FROM_NAME,
		SCRADA_ALERT_TO,
		SCRADA_ALERT_TEAM
	});
	console.info('[scrada-sync]', JSON.stringify(report));
	return json(report, { status: report.status === 'error' ? 500 : 200 });
};

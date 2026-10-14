import { json } from '@sveltejs/kit';
import { config } from '$lib/server/config';
import { hmacVerify } from '$lib/server/crypto';
import { processWebhook } from '$lib/server/commerce';
import type { WebhookPayload } from '$lib/server/commerce/provider';
import type { RequestHandler } from './$types';

/**
 * Payment provider webhook. The only service that calls in.
 * 1. verify the signature over the raw body  2. store the event (idempotency)  3. run the state machine.
 * The signed webhook, not the browser's return, is what creates access.
 */
export const POST: RequestHandler = async ({ request, url }) => {
	const body = await request.text();
	const signature = request.headers.get('x-demo-signature') ?? '';
	if (!(await hmacVerify(config.webhookSecret, body, signature))) {
		return json({ result: 'invalid signature' }, { status: 401 });
	}
	let payload: WebhookPayload;
	try {
		payload = JSON.parse(body);
	} catch {
		return json({ result: 'invalid json' }, { status: 400 });
	}
	if (!payload.id || !payload.type) return json({ result: 'missing fields' }, { status: 400 });

	const { status, result } = await processWebhook(payload, url.origin);
	return json({ result }, { status });
};

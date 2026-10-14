/**
 * One PaymentProvider interface (execution plan: "Mollie or Stripe, behind one interface").
 * The demo ships a local provider that behaves like a hosted checkout: it hands back a checkout
 * URL and reports results through a *signed webhook*, exactly like Mollie/Stripe would.
 * Its "provider-side" state is the payment row itself (status `pending` = open checkout).
 */
import { config } from '../config';
import { hmacSign, randomToken } from '../crypto';

export interface CreatePaymentInput {
	paymentId: string;
	amountCents: number; // gross, incl. VAT
	description: string;
	returnUrl: string;
}

export interface WebhookPayload {
	id: string; // event id, unique per event (idempotency key)
	type: 'payment.paid' | 'payment.failed' | 'payment.refunded';
	providerPaymentId?: string;
	orderRef?: string;
	createdAt: string;
}

export interface PaymentProvider {
	readonly name: string;
	createPayment(input: CreatePaymentInput): Promise<{ providerPaymentId: string; checkoutUrl: string }>;
	/** Charge a scheduled instalment off-session (mandate / saved method). */
	chargeScheduled(input: CreatePaymentInput): Promise<{ providerPaymentId: string }>;
	refund(orderRef: string): Promise<void>;
}

export const demoProvider: PaymentProvider = {
	name: 'demo-pay',
	async createPayment() {
		const providerPaymentId = `tr_${randomToken(9)}`;
		return { providerPaymentId, checkoutUrl: `/demo-betaling/${providerPaymentId}` };
	},
	async chargeScheduled() {
		return { providerPaymentId: `tr_${randomToken(9)}` };
	},
	async refund() {
		/* the demo provider accepts every refund */
	}
};

export function paymentProvider(): PaymentProvider {
	return demoProvider;
}

/** Build a signed webhook request, as the provider would send it. */
export async function signedWebhook(payload: WebhookPayload): Promise<{ body: string; signature: string }> {
	const body = JSON.stringify(payload);
	return { body, signature: await hmacSign(config.webhookSecret, body) };
}

export function newEventId(): string {
	return `evt_${randomToken(12)}`;
}

/**
 * Deliver a webhook to our own endpoint through SvelteKit's fetch, so the demo exercises
 * the real path: signature check → webhook_events (idempotency) → state machine.
 */
export async function deliverWebhook(
	fetchFn: typeof fetch,
	payload: Omit<WebhookPayload, 'id' | 'createdAt'> & { id?: string }
): Promise<{ ok: boolean; result: string }> {
	const full = { id: payload.id ?? newEventId(), createdAt: new Date().toISOString(), ...payload } as WebhookPayload;
	const { body, signature } = await signedWebhook(full);
	const res = await fetchFn('/api/webhooks/payments', {
		method: 'POST',
		headers: { 'content-type': 'application/json', 'x-demo-signature': signature },
		body
	});
	const json = (await res.json().catch(() => ({}))) as { result?: string };
	return { ok: res.ok, result: json.result ?? res.statusText };
}

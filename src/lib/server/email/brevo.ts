/**
 * Sends one transactional e-mail through Brevo's REST API (v3, plain fetch, Workers-safe).
 * Used for operational alerts (the Scrada bridge). The site's other e-mails still go through
 * `sendEmail` in ./index.ts, which only writes to the outbox until real sending is switched on.
 *
 * The sender address must be a verified sender (or domain) in the Brevo account.
 */
export const BREVO_SEND_URL = 'https://api.brevo.com/v3/smtp/email';

export interface BrevoAddress {
	email: string;
	name?: string;
}

export interface BrevoMessage {
	from: BrevoAddress;
	to: BrevoAddress[];
	cc?: BrevoAddress[];
	replyTo?: BrevoAddress;
	subject: string;
	html: string;
	tags?: string[];
}

export class BrevoError extends Error {
	constructor(
		readonly status: number,
		body: string
	) {
		super(`Brevo ${status}: ${body.slice(0, 300)}`);
		this.name = 'BrevoError';
	}
}

/** Returns Brevo's messageId. Throws BrevoError on any non-2xx answer. */
export async function sendBrevoEmail(
	apiKey: string,
	message: BrevoMessage,
	fetchFn: typeof fetch = fetch
): Promise<string> {
	if (!apiKey) throw new Error('Brevo needs an API key.');
	if (message.to.length === 0) throw new Error('Brevo needs at least one recipient.');
	const res = await fetchFn(BREVO_SEND_URL, {
		method: 'POST',
		headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
		body: JSON.stringify({
			sender: message.from,
			to: message.to,
			...(message.cc?.length ? { cc: message.cc } : {}),
			...(message.replyTo ? { replyTo: message.replyTo } : {}),
			subject: message.subject,
			htmlContent: message.html,
			...(message.tags?.length ? { tags: message.tags } : {})
		})
	});
	const text = await res.text().catch(() => '');
	if (!res.ok) throw new BrevoError(res.status, text);
	try {
		return (JSON.parse(text) as { messageId?: string }).messageId ?? '';
	} catch {
		return '';
	}
}

/** "a@x.be, b@y.be" → [{ email: 'a@x.be' }, { email: 'b@y.be' }] */
export function parseAddressList(value: string | undefined): BrevoAddress[] {
	return (value ?? '')
		.split(/[,;\s]+/)
		.map((s) => s.trim())
		.filter((s) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s))
		.map((email) => ({ email }));
}

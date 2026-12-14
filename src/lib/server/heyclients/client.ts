/**
 * Read-only client for the HeyClients API. HeyClients runs on HighLevel (LeadConnector): the
 * app's URLs (/v2/location/{id}/…) and settings match, so its public API is HighLevel's:
 * https://marketplace.gohighlevel.com/docs/ — base URL https://services.leadconnectorhq.com.
 *
 * Auth: a Private Integration Token of Femke's sub-account (location), created by an admin under
 * Settings > Private Integrations, with these read-only scopes:
 *   payments/transactions.readonly, payments/orders.readonly, contacts.readonly
 * The token is passed in, never read from the environment here.
 */

export const HIGHLEVEL_BASE_URL = 'https://services.leadconnectorhq.com/';

/** One payment attempt. Instalments of a 2×/3× plan are separate transactions of one subscription. */
export interface HcTransaction {
	_id: string;
	altId: string;
	altType: string;
	contactId?: string;
	contactName?: string;
	contactEmail?: string;
	currency?: string;
	/** Gross amount actually charged, in major units (e.g. 1206.37). */
	amount?: number;
	/** "succeeded", "pending", "failed", … (documented as object, observed as string). */
	status: unknown;
	liveMode?: boolean;
	/** e.g. "order"; with entityId pointing at the order. */
	entityType?: string;
	entityId?: string;
	entitySourceType: string;
	entitySourceSubType?: string;
	entitySourceName?: string;
	entitySourceId?: string;
	entitySourceMeta?: Record<string, unknown>;
	subscriptionId?: string;
	chargeId?: string;
	chargeSnapshot?: Record<string, unknown>;
	paymentProviderType?: string;
	createdAt: string;
	updatedAt: string;
	fulfilledAt?: string;
	amountRefunded?: number;
	paymentMethod?: Record<string, unknown>;
	[key: string]: unknown;
}

export interface HcOrder {
	_id: string;
	altId: string;
	status: string;
	contactId?: string;
	currency?: string;
	amount?: number;
	liveMode?: boolean;
	contactSnapshot?: Record<string, unknown>;
	amountSummary?: { subtotal: number; discount?: number; [key: string]: unknown };
	source?: { type: string; id: string; subType?: string; name?: string; meta?: unknown };
	items?: unknown[];
	automaticTaxesCalculated?: boolean;
	createdAt: string;
	updatedAt: string;
	[key: string]: unknown;
}

export interface HcContact {
	id: string;
	country?: string;
	companyName?: string;
	customFields?: { id: string; value: unknown }[];
	[key: string]: unknown;
}

export class HeyClientsError extends Error {
	readonly status: number;
	readonly body: string;

	constructor(status: number, body: string, path: string) {
		super(
			status === 401 || status === 403
				? `HeyClients refused the token for ${path} (${status}). Check the token and its scopes.`
				: `HeyClients request ${path} failed with ${status}: ${body.slice(0, 500)}`
		);
		this.name = 'HeyClientsError';
		this.status = status;
		this.body = body;
	}
}

export interface HeyClientsClientOptions {
	token: string;
	/** Femke's location (sub-account) id, as in /v2/location/{id}/ in the app URL. */
	locationId: string;
	fetch?: typeof fetch;
	sleep?: (ms: number) => Promise<void>;
	maxRetries?: number;
}

export interface ListTransactionsParams {
	/** YYYY-MM-DD */
	startAt?: string;
	/** YYYY-MM-DD */
	endAt?: string;
	/** "live" (default) or "test". */
	paymentMode?: string;
	pageSize?: number;
	/** Stop after this many transactions (for probing). */
	max?: number;
}

export interface HeyClientsClient {
	listTransactions(params?: ListTransactionsParams): Promise<HcTransaction[]>;
	getOrder(orderId: string): Promise<HcOrder>;
	getContact(contactId: string): Promise<HcContact>;
}

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function createHeyClientsClient(options: HeyClientsClientOptions): HeyClientsClient {
	const {
		token,
		locationId,
		fetch: fetchFn = fetch,
		sleep = defaultSleep,
		maxRetries = 3
	} = options;
	if (!token || !locationId) throw new Error('HeyClients client needs a token and a locationId.');

	async function get<T>(
		path: string,
		version: string,
		query: Record<string, string> = {}
	): Promise<T> {
		const url = new URL(path, HIGHLEVEL_BASE_URL);
		for (const [k, v] of Object.entries(query)) url.searchParams.set(k, v);
		for (let attempt = 0; ; attempt++) {
			const res = await fetchFn(url.toString(), {
				headers: { Authorization: `Bearer ${token}`, Version: version, Accept: 'application/json' }
			});
			if (res.ok) return (await res.json()) as T;
			const text = await res.text().catch(() => '');
			if ((res.status === 429 || res.status >= 500) && attempt < maxRetries) {
				await sleep(1_000 * 2 ** attempt);
				continue;
			}
			throw new HeyClientsError(res.status, text, path);
		}
	}

	return {
		async listTransactions(params = {}) {
			const pageSize = params.pageSize ?? 50;
			const out: HcTransaction[] = [];
			for (let offset = 0; ; offset += pageSize) {
				const query: Record<string, string> = {
					altId: locationId,
					altType: 'location',
					paymentMode: params.paymentMode ?? 'live',
					limit: String(pageSize),
					offset: String(offset)
				};
				if (params.startAt) query.startAt = params.startAt;
				if (params.endAt) query.endAt = params.endAt;
				const page = await get<{ data: HcTransaction[]; totalCount: number }>(
					'payments/transactions',
					'2021-07-28',
					query
				);
				out.push(...page.data);
				if (params.max && out.length >= params.max) return out.slice(0, params.max);
				if (page.data.length < pageSize || out.length >= page.totalCount) return out;
			}
		},

		async getOrder(orderId) {
			return get<HcOrder>(`payments/orders/${encodeURIComponent(orderId)}`, '2021-07-28', {
				altId: locationId,
				altType: 'location'
			});
		},

		async getContact(contactId) {
			const res = await get<{ contact: HcContact }>(
				`contacts/${encodeURIComponent(contactId)}`,
				'2021-07-28'
			);
			return res.contact;
		}
	};
}

/** Transaction status as a plain lower-case string, whatever shape the API uses. */
export function transactionStatus(t: HcTransaction): string {
	const s = t.status as unknown;
	if (typeof s === 'string') return s.toLowerCase();
	if (s && typeof s === 'object' && 'value' in s)
		return String((s as { value: unknown }).value).toLowerCase();
	return String(s).toLowerCase();
}

/**
 * Minimal Scrada API client for POS receipts. Uses plain `fetch`, so it runs on Cloudflare
 * Workers and in Node alike. Credentials are passed in, never read from the environment here.
 *
 * Auth: `X-API-KEY` + `X-PASSWORD`, created per company in Scrada under
 * Instellingen > API-sleutels. Rate limit: 60 requests per minute (HTTP 429 when exceeded).
 */
import type { GetPosReceiptsResponse, PosReceipt, StoredPosReceipt } from './types';

export type ScradaEnvironment = 'test' | 'production';

export const SCRADA_BASE_URL: Record<ScradaEnvironment, string> = {
	test: 'https://apitest.scrada.be/v1/',
	production: 'https://api.scrada.be/v1/'
};

export interface ScradaClientOptions {
	environment: ScradaEnvironment;
	/** Company UUID in Scrada. */
	companyId: string;
	apiKey: string;
	password: string;
	language?: 'EN' | 'NL' | 'FR';
	/** Receipts per POST request. Scrada documents no maximum; keep batches modest. */
	batchSize?: number;
	/** Retries after a 429 or 5xx response. Safe for POST because receiptID deduplicates. */
	maxRetries?: number;
	fetch?: typeof fetch;
	sleep?: (ms: number) => Promise<void>;
	now?: () => number;
}

interface ScradaErrorBody {
	errorCode?: number;
	defaultFormat?: string;
	innerErrors?: ScradaErrorBody[];
}

/** Flattens Scrada's nested `{ errorCode, defaultFormat, innerErrors }` into readable lines. */
export function scradaErrorMessages(body: string): string[] {
	let parsed: ScradaErrorBody;
	try {
		parsed = JSON.parse(body) as ScradaErrorBody;
	} catch {
		return [];
	}
	const lines: string[] = [];
	const walk = (e: ScradaErrorBody, depth: number) => {
		if (e.defaultFormat)
			lines.push(`${'  '.repeat(depth)}[${e.errorCode ?? '?'}] ${e.defaultFormat}`);
		for (const inner of e.innerErrors ?? []) walk(inner, depth + 1);
	};
	walk(parsed, 0);
	return lines;
}

export class ScradaError extends Error {
	readonly status: number;
	readonly body: string;
	readonly url: string;
	/** Scrada's own error lines (empty if the body was not Scrada's JSON error format). */
	readonly messages: string[];

	constructor(status: number, body: string, url: string) {
		const messages = scradaErrorMessages(body);
		super(
			status === 401
				? 'Scrada rejected the API key or password (401).'
				: `Scrada request failed with ${status}:\n${messages.length ? messages.join('\n') : body.slice(0, 2000)}`
		);
		this.name = 'ScradaError';
		this.status = status;
		this.body = body;
		this.url = url;
		this.messages = messages;
	}
}

export interface ListReceiptsParams {
	/** Marker from the previous run: only receipts created or changed after it. */
	afterMarker?: string | null;
	fromReceiptCreatedOn?: string;
	tillReceiptCreatedOn?: string;
	/** 1–250, default 100. */
	pageSize?: number;
}

export interface ScradaClient {
	readonly environment: ScradaEnvironment;
	/** Adds or updates receipts. Returns Scrada's internal receipt ids, in input order. */
	addReceipts(receipts: PosReceipt[]): Promise<string[]>;
	/** Follows every page. Store `marker` and pass it as `afterMarker` next time. */
	listReceipts(
		params?: ListReceiptsParams
	): Promise<{ receipts: StoredPosReceipt[]; marker: string | null }>;
}

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** How long to wait after a 429, from `x-ratelimit-reset` (format undocumented, so be lenient). */
export function retryDelayMs(headers: Headers, now: number): number {
	const fallback = 10_000; // the bucket refills 10 tokens every 10 seconds
	const raw = Number(headers.get('x-ratelimit-reset'));
	if (!Number.isFinite(raw) || raw <= 0) return fallback;
	let wait: number;
	if (raw > 1e12)
		wait = raw - now; // epoch milliseconds
	else if (raw > 1e9)
		wait = raw * 1000 - now; // epoch seconds
	else wait = raw * 1000; // seconds until reset
	return Math.min(Math.max(wait, 1_000), 60_000);
}

export function createScradaClient(options: ScradaClientOptions): ScradaClient {
	const {
		environment,
		companyId,
		apiKey,
		password,
		language,
		batchSize = 50,
		maxRetries = 3,
		fetch: fetchFn = fetch,
		sleep = defaultSleep,
		now = Date.now
	} = options;
	if (!companyId || !apiKey || !password) {
		throw new Error('Scrada client needs companyId, apiKey and password.');
	}
	const baseUrl = SCRADA_BASE_URL[environment];
	const receiptsPath = `company/${encodeURIComponent(companyId)}/pos/receipts`;

	const headers: Record<string, string> = {
		'X-API-KEY': apiKey,
		'X-PASSWORD': password,
		Accept: 'application/json'
	};
	if (language) headers.Language = language;

	async function request<T>(method: 'GET' | 'POST', url: string, body?: unknown): Promise<T> {
		for (let attempt = 0; ; attempt++) {
			const res = await fetchFn(url, {
				method,
				headers: body === undefined ? headers : { ...headers, 'Content-Type': 'application/json' },
				body: body === undefined ? undefined : JSON.stringify(body)
			});
			if (res.ok) return (await res.json()) as T;

			const text = await res.text().catch(() => '');
			// Scrada reports validation errors as 500 with an errorCode: retrying will not help.
			const rejected = scradaErrorMessages(text).length > 0;
			const retryable = res.status === 429 || (res.status >= 500 && !rejected);
			if (retryable && attempt < maxRetries) {
				const wait = res.status === 429 ? retryDelayMs(res.headers, now()) : 1_000 * 2 ** attempt;
				await sleep(wait);
				continue;
			}
			throw new ScradaError(res.status, text, url);
		}
	}

	return {
		environment,

		async addReceipts(receipts) {
			if (receipts.length === 0) return [];
			const withId = receipts.filter((r) => r.receiptID).length;
			if (withId !== 0 && withId !== receipts.length) {
				// Scrada requires all or none of a batch to carry a receiptID.
				throw new Error('Either every receipt has a receiptID, or none does.');
			}
			const ids: string[] = [];
			for (let i = 0; i < receipts.length; i += batchSize) {
				const batch = receipts.slice(i, i + batchSize);
				const result = await request<unknown>('POST', baseUrl + receiptsPath, batch);
				if (!Array.isArray(result) || result.length !== batch.length) {
					throw new ScradaError(
						200,
						`Unexpected response: ${JSON.stringify(result)}`,
						receiptsPath
					);
				}
				ids.push(...result.map(String));
			}
			return ids;
		},

		async listReceipts(params = {}) {
			const query = new URLSearchParams();
			if (params.afterMarker) query.set('afterMarker', params.afterMarker);
			if (params.fromReceiptCreatedOn)
				query.set('fromReceiptCreatedOn', params.fromReceiptCreatedOn);
			if (params.tillReceiptCreatedOn)
				query.set('tillReceiptCreatedOn', params.tillReceiptCreatedOn);
			if (params.pageSize) query.set('pageSize', String(params.pageSize));
			const qs = query.toString();

			const receipts: StoredPosReceipt[] = [];
			let marker = params.afterMarker ?? null;
			let url: string | null = baseUrl + receiptsPath + (qs ? `?${qs}` : '');
			while (url) {
				const page: GetPosReceiptsResponse = await request<GetPosReceiptsResponse>('GET', url);
				receipts.push(...(page.results ?? []));
				if (page.__marker) marker = page.__marker;
				url = page.__next ? new URL(page.__next, baseUrl).toString() : null;
			}
			return { receipts, marker };
		}
	};
}

import { describe, expect, it } from 'vitest';
import { createScradaClient, retryDelayMs, ScradaError } from './client';
import { UNCONFIRMED_CODES } from './codes';
import { beConsumerSale } from './fixtures';
import { toPosReceipt } from './mapper';

interface Call {
	url: string;
	init: RequestInit;
}

function fakeFetch(responses: Response[]) {
	const calls: Call[] = [];
	const fn = (async (url: string | URL | Request, init?: RequestInit) => {
		calls.push({ url: String(url), init: init ?? {} });
		const next = responses.shift();
		if (!next) throw new Error('no more fake responses');
		return next;
	}) as typeof fetch;
	return { fn, calls };
}

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { 'content-type': 'application/json', ...headers }
	});

const base = {
	companyId: '00000000-0000-0000-0000-000000000001',
	apiKey: 'key',
	password: 'secret',
	sleep: async () => {}
};

const receipt = (id: string) =>
	toPosReceipt(beConsumerSale(id), { codes: UNCONFIRMED_CODES, source: 'hc' });

describe('Scrada client', () => {
	it('posts receipts to the test API with both auth headers', async () => {
		const { fn, calls } = fakeFetch([json(['uuid-1'])]);
		const client = createScradaClient({ ...base, environment: 'test', fetch: fn });
		await expect(client.addReceipts([receipt('a')])).resolves.toEqual(['uuid-1']);

		expect(calls[0].url).toBe(
			'https://apitest.scrada.be/v1/company/00000000-0000-0000-0000-000000000001/pos/receipts'
		);
		expect(calls[0].init.method).toBe('POST');
		const headers = calls[0].init.headers as Record<string, string>;
		expect(headers['X-API-KEY']).toBe('key');
		expect(headers['X-PASSWORD']).toBe('secret');
		expect(JSON.parse(String(calls[0].init.body))).toHaveLength(1);
	});

	it('uses the production host only when asked', async () => {
		const { fn, calls } = fakeFetch([json(['uuid-1'])]);
		await createScradaClient({ ...base, environment: 'production', fetch: fn }).addReceipts([
			receipt('a')
		]);
		expect(calls[0].url.startsWith('https://api.scrada.be/v1/')).toBe(true);
	});

	it('splits large sets into batches and keeps the order of ids', async () => {
		const { fn, calls } = fakeFetch([json(['u1', 'u2']), json(['u3'])]);
		const client = createScradaClient({ ...base, environment: 'test', fetch: fn, batchSize: 2 });
		await expect(client.addReceipts([receipt('a'), receipt('b'), receipt('c')])).resolves.toEqual([
			'u1',
			'u2',
			'u3'
		]);
		expect(calls).toHaveLength(2);
	});

	it('waits and retries after a 429, then succeeds', async () => {
		const waits: number[] = [];
		const { fn, calls } = fakeFetch([
			json({}, 429, { 'x-ratelimit-reset': '7' }),
			json(['uuid-1'])
		]);
		const client = createScradaClient({
			...base,
			environment: 'test',
			fetch: fn,
			sleep: async (ms) => {
				waits.push(ms);
			}
		});
		await expect(client.addReceipts([receipt('a')])).resolves.toEqual(['uuid-1']);
		expect(calls).toHaveLength(2);
		expect(waits).toEqual([7000]);
	});

	it('does not retry a wrong API key', async () => {
		const { fn, calls } = fakeFetch([new Response('nope', { status: 401 })]);
		const client = createScradaClient({ ...base, environment: 'test', fetch: fn });
		const error = await client.addReceipts([receipt('a')]).catch((e: unknown) => e);
		expect(error).toBeInstanceOf(ScradaError);
		expect((error as ScradaError).status).toBe(401);
		expect(calls).toHaveLength(1);
	});

	it('refuses a batch where only some receipts have a receiptID', async () => {
		const { fn } = fakeFetch([]);
		const client = createScradaClient({ ...base, environment: 'test', fetch: fn });
		const noId = { ...receipt('b'), receiptID: null };
		await expect(client.addReceipts([receipt('a'), noId])).rejects.toThrow(/receiptID/);
	});

	it('follows every page when listing and returns the last marker', async () => {
		const { fn, calls } = fakeFetch([
			json({
				results: [receipt('a')],
				__next: '/v1/company/x/pos/receipts?page=2',
				__marker: 'm1'
			}),
			json({ results: [receipt('b')], __next: null, __marker: 'm2' })
		]);
		const client = createScradaClient({ ...base, environment: 'test', fetch: fn });
		const { receipts, marker } = await client.listReceipts({ afterMarker: 'm0', pageSize: 250 });
		expect(receipts.map((r) => r.receiptID)).toEqual(['hc-a', 'hc-b']);
		expect(marker).toBe('m2');
		expect(calls[0].url).toContain('afterMarker=m0');
		expect(calls[0].url).toContain('pageSize=250');
		expect(calls[1].url).toBe('https://apitest.scrada.be/v1/company/x/pos/receipts?page=2');
	});
});

describe('rate-limit wait', () => {
	const now = 1_800_000_000_000;
	const h = (v: string) => new Headers({ 'x-ratelimit-reset': v });
	it('reads seconds, epoch seconds and epoch milliseconds, within 1–60 s', () => {
		expect(retryDelayMs(h('5'), now)).toBe(5000);
		expect(retryDelayMs(h(String(now / 1000 + 3)), now)).toBe(3000);
		expect(retryDelayMs(h(String(now + 2500)), now)).toBe(2500);
		expect(retryDelayMs(h('600'), now)).toBe(60_000);
		expect(retryDelayMs(new Headers(), now)).toBe(10_000);
	});
});

describe('Scrada validation errors', () => {
	it('shows every nested message and does not retry a 500 with an errorCode', async () => {
		const body = {
			errorCode: 110690,
			defaultFormat: 'Kassabon T-1',
			innerErrors: [
				{
					errorCode: 100008,
					defaultFormat: 'Fout bij Kassabon lijn',
					innerErrors: [{ errorCode: 110034, defaultFormat: "Eigenschap 'VatPerc' is fout" }]
				}
			]
		};
		const { fn, calls } = fakeFetch([json(body, 500)]);
		const client = createScradaClient({ ...base, environment: 'test', fetch: fn });
		const error = (await client
			.addReceipts([receipt('a')])
			.catch((e: unknown) => e)) as ScradaError;
		expect(calls).toHaveLength(1);
		expect(error.messages).toEqual([
			'[110690] Kassabon T-1',
			'  [100008] Fout bij Kassabon lijn',
			"    [110034] Eigenschap 'VatPerc' is fout"
		]);
		expect(error.message).toContain("[110034] Eigenschap 'VatPerc' is fout");
	});
});

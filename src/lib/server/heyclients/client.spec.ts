import { describe, expect, it } from 'vitest';
import { createHeyClientsClient, HeyClientsError, transactionStatus } from './client';

function fakeFetch(responses: Response[]) {
	const calls: { url: string; init: RequestInit }[] = [];
	const fn = (async (url: string | URL | Request, init?: RequestInit) => {
		calls.push({ url: String(url), init: init ?? {} });
		const next = responses.shift();
		if (!next) throw new Error('no more fake responses');
		return next;
	}) as typeof fetch;
	return { fn, calls };
}
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status });
const base = { token: 'pit-test', locationId: 'LOC1', sleep: async () => {} };
const tx = (id: string) => ({
	_id: id,
	altId: 'LOC1',
	altType: 'location',
	status: 'succeeded',
	entitySourceType: 'funnel',
	createdAt: '',
	updatedAt: ''
});

describe('HeyClients client', () => {
	it('lists transactions for the location with bearer token and Version header, paging until done', async () => {
		const { fn, calls } = fakeFetch([
			json({ data: [tx('a'), tx('b')], totalCount: 3 }),
			json({ data: [tx('c')], totalCount: 3 })
		]);
		const client = createHeyClientsClient({ ...base, fetch: fn });
		const list = await client.listTransactions({ pageSize: 2, startAt: '2026-12-01' });
		expect(list.map((t) => t._id)).toEqual(['a', 'b', 'c']);
		const first = new URL(calls[0].url);
		expect(first.origin + first.pathname).toBe(
			'https://services.leadconnectorhq.com/payments/transactions'
		);
		expect(first.searchParams.get('altId')).toBe('LOC1');
		expect(first.searchParams.get('altType')).toBe('location');
		expect(first.searchParams.get('paymentMode')).toBe('live');
		expect(first.searchParams.get('startAt')).toBe('2026-12-01');
		expect(new URL(calls[1].url).searchParams.get('offset')).toBe('2');
		const h = calls[0].init.headers as Record<string, string>;
		expect(h.Authorization).toBe('Bearer pit-test');
		expect(h.Version).toBeTruthy();
	});

	it('stops at max', async () => {
		const { fn, calls } = fakeFetch([json({ data: [tx('a'), tx('b')], totalCount: 99 })]);
		const list = await createHeyClientsClient({ ...base, fetch: fn }).listTransactions({
			pageSize: 2,
			max: 2
		});
		expect(list).toHaveLength(2);
		expect(calls).toHaveLength(1);
	});

	it('gets an order and a contact', async () => {
		const { fn, calls } = fakeFetch([
			json({ _id: 'o1', altId: 'LOC1', status: 'completed', createdAt: '', updatedAt: '' }),
			json({ contact: { id: 'c1', country: 'BE' } })
		]);
		const client = createHeyClientsClient({ ...base, fetch: fn });
		expect((await client.getOrder('o1'))._id).toBe('o1');
		expect((await client.getContact('c1')).country).toBe('BE');
		expect(calls[0].url).toContain('/payments/orders/o1?altId=LOC1');
		expect(calls[1].url).toContain('/contacts/c1');
	});

	it('explains a refused token without retrying', async () => {
		const { fn, calls } = fakeFetch([new Response('no', { status: 401 })]);
		const error = await createHeyClientsClient({ ...base, fetch: fn })
			.getOrder('o1')
			.catch((e: unknown) => e);
		expect(error).toBeInstanceOf(HeyClientsError);
		expect((error as Error).message).toMatch(/token/);
		expect(calls).toHaveLength(1);
	});

	it('reads status as a string or an object', () => {
		expect(transactionStatus(tx('a') as never)).toBe('succeeded');
		expect(transactionStatus({ ...tx('a'), status: { value: 'FAILED' } } as never)).toBe('failed');
	});
});

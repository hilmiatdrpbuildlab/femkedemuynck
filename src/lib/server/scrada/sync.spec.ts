import { describe, expect, it } from 'vitest';
import { ScradaError, type ScradaClient } from './client';
import { UNCONFIRMED_CODES } from './codes';
import { beBusinessSale, beConsumerSale } from './fixtures';
import { MemorySyncStore, syncSales } from './sync';
import type { PosReceipt } from './types';

function fakeClient() {
	const sent: PosReceipt[][] = [];
	let fail: Error | null = null;
	const client: Pick<ScradaClient, 'addReceipts'> = {
		async addReceipts(receipts) {
			if (fail) throw fail;
			sent.push(receipts);
			return receipts.map((r) => `uuid-${r.receiptID}`);
		}
	};
	return { client, sent, failWith: (e: Error | null) => (fail = e) };
}

const base = { codes: UNCONFIRMED_CODES, source: 'hc', liveFrom: '2026-12-14' };

describe('sync run', () => {
	it('skips sales paid before the go-live day (Belgian time)', async () => {
		const { client, sent } = fakeClient();
		const results = await syncSales(
			[
				beConsumerSale('old', '2026-12-13T22:59:00Z'), // 23:59 on 13 Dec in Ghent
				beConsumerSale('new', '2026-12-13T23:01:00Z') // 00:01 on 14 Dec in Ghent
			],
			{ ...base, client, store: new MemorySyncStore() }
		);
		expect(results.map((r) => [r.saleId, r.status])).toEqual([
			['old', 'before-live'],
			['new', 'sent']
		]);
		expect(sent.flat().map((r) => r.receiptID)).toEqual(['hc-new']);
	});

	it('sends once, then skips unchanged sales, and resends a changed one', async () => {
		const { client, sent } = fakeClient();
		const store = new MemorySyncStore();
		const sales = [beConsumerSale('1'), beBusinessSale('2')];

		await syncSales(sales, { ...base, client, store });
		const second = await syncSales(sales, { ...base, client, store });
		expect(second.map((r) => r.status)).toEqual(['unchanged', 'unchanged']);

		const changed = beBusinessSale('2');
		changed.customer!.email = 'nieuw@example.com';
		const third = await syncSales([sales[0], changed], { ...base, client, store });
		expect(third.map((r) => r.status)).toEqual(['unchanged', 'sent']);
		expect(sent).toHaveLength(2);
		expect(store.records.get('2')?.scradaId).toBe('uuid-hc-2');
	});

	it('reports invalid sales without blocking the others', async () => {
		const { client } = fakeClient();
		const broken = beConsumerSale('bad');
		broken.payments = [];
		const results = await syncSales([broken, beConsumerSale('ok')], {
			...base,
			client,
			store: new MemorySyncStore()
		});
		expect(results.find((r) => r.saleId === 'bad')).toMatchObject({ status: 'invalid' });
		expect(results.find((r) => r.saleId === 'ok')).toMatchObject({ status: 'sent' });
	});

	it('marks a failed send as failed and stores nothing, so the next run retries', async () => {
		const { client, failWith } = fakeClient();
		const store = new MemorySyncStore();
		failWith(new ScradaError(500, 'boom', 'x'));
		const failed = await syncSales([beConsumerSale('1')], { ...base, client, store });
		expect(failed[0].status).toBe('failed');
		expect(store.records.size).toBe(0);

		failWith(null);
		const retried = await syncSales([beConsumerSale('1')], { ...base, client, store });
		expect(retried[0].status).toBe('sent');
	});

	it('rejects a malformed go-live date', async () => {
		const { client } = fakeClient();
		await expect(
			syncSales([], { ...base, liveFrom: '14/12/2026', client, store: new MemorySyncStore() })
		).rejects.toThrow(/YYYY-MM-DD/);
	});
});

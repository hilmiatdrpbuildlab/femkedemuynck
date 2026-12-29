import { describe, expect, it } from 'vitest';
import { toPosReceipt } from '../scrada/mapper';
import { UNCONFIRMED_CODES } from '../scrada/codes';
import type { HcContact, HcOrder, HcTransaction } from './client';
import {
	collectHeyClientsSales,
	paymentMethodLabel,
	readVatNumber,
	transactionToSale
} from './to-sale';

// Synthetic data in the shapes seen in the Dec 2026 probe (no real customer data).
const VAT_FIELD = 'vatField01';
const opts = { vatNumberFieldId: VAT_FIELD };

function tx(over: Partial<HcTransaction> = {}): HcTransaction {
	return {
		_id: '6b1f9d3ac0221f0eda3a23de',
		altId: 'loc',
		altType: 'location',
		contactId: 'c1',
		contactName: 'Test Koper',
		currency: 'eur',
		amount: 1206.37,
		status: 'succeeded',
		liveMode: true,
		entityType: 'order',
		entityId: 'o1',
		entitySourceType: 'funnel',
		entitySourceName: 'The Paid Creator Academy',
		chargeId: 'pi_123',
		paymentMethod: { card: { brand: 'mastercard', last4: '[redacted]' } },
		createdAt: '2026-12-14T07:39:38.392Z',
		updatedAt: '2026-12-14T07:40:00.000Z',
		amountRefunded: 0,
		...over
	};
}

function order(
	price: number,
	rate: number | null,
	over: Partial<HcOrder> = {},
	recurring = false
): HcOrder {
	const tax = rate === null ? 0 : Math.round(price * rate) / 100;
	return {
		_id: 'o1',
		altId: 'loc',
		status: 'completed',
		contactId: 'c1',
		amount: price + tax,
		amountSummary: { subtotal: price, discount: 0, tax },
		taxSummary: rate === null ? [] : [{ rate, amount: tax, taxInclusive: false }],
		items: [
			{
				_id: 'item1',
				name: 'The Paid Creator Academy',
				qty: 1,
				price: recurring
					? { _id: 'p3', amount: price, type: 'recurring', totalCycles: 3 }
					: { _id: 'p1', amount: price, type: 'one_time' },
				product: { _id: 'prod1' }
			}
		],
		contactSnapshot: {
			id: 'c1',
			firstName: 'Test',
			lastName: 'Koper',
			email: 'koper@example.com',
			country: 'BE',
			customFields: []
		},
		createdAt: '2026-12-14T07:39:37.000Z',
		updatedAt: '2026-12-14T07:40:00.000Z',
		...over
	};
}

function contact(country: string, vat?: string, companyName?: string): HcContact {
	return {
		id: 'c1',
		firstName: 'Test',
		lastName: 'Koper',
		country,
		companyName,
		customFields: vat ? [{ id: VAT_FIELD, value: vat }] : []
	};
}

describe('transactionToSale', () => {
	it('maps a one-time €997 + 21% purchase to one line of €1206.37', () => {
		const r = transactionToSale({ transaction: tx(), order: order(997, 21) }, opts);
		expect(r.problems).toEqual([]);
		expect(r.sale?.id).toBe('6b1f9d3ac0221f0eda3a23de');
		expect(r.sale?.lines).toEqual([
			expect.objectContaining({ unitPriceInclVatCents: 120637, vatRate: 21, quantity: 1 })
		]);
		expect(r.sale?.payments[0]).toMatchObject({
			amountCents: 120637,
			method: 'Stripe – Mastercard',
			reference: 'pi_123'
		});
		expect(r.sale?.customer).toMatchObject({
			name: 'Test Koper',
			countryCode: 'BE',
			vatNumber: null
		});
	});

	it('makes one receipt per instalment of a 3× plan (sale id = transaction id)', () => {
		const o = order(360, 21, {}, true);
		const a = transactionToSale(
			{ transaction: tx({ _id: 'tA', amount: 435.6, subscriptionId: 's' }), order: o },
			opts
		);
		const b = transactionToSale(
			{ transaction: tx({ _id: 'tB', amount: 435.6, subscriptionId: 's' }), order: o },
			opts
		);
		expect(a.problems).toEqual([]);
		expect([a.sale?.id, b.sale?.id]).toEqual(['tA', 'tB']);
		expect(a.sale?.lines[0]).toMatchObject({
			unitPriceInclVatCents: 43560,
			name: 'The Paid Creator Academy – termijn (3×)'
		});
	});

	it('skips failed and pending attempts', () => {
		expect(
			transactionToSale({ transaction: tx({ status: 'failed' }), order: null }, opts)
		).toMatchObject({
			sale: null,
			problems: [{ code: 'not-succeeded' }]
		});
		expect(
			transactionToSale({ transaction: tx({ status: 'pending' }), order: null }, opts).sale
		).toBeNull();
	});

	it('reads hand-typed Belgian VAT numbers and sends the sale as an invoice', () => {
		const r = transactionToSale(
			{
				transaction: tx(),
				order: order(997, 21),
				contact: contact('BE', 'BE 0123.456.749', 'Koper BV')
			},
			opts
		);
		expect(r.problems).toEqual([]);
		expect(r.sale?.customer?.vatNumber).toBe('BE0123456749');
		const receipt = toPosReceipt(r.sale!, { codes: UNCONFIRMED_CODES, source: 'hc' });
		expect(receipt.convertToInvoice).toBe(true);
		expect(receipt.customer?.name).toBe('Koper BV');
	});

	it('holds a 0% sale abroad when the VAT number is missing or unclear', () => {
		const r = transactionToSale(
			{
				transaction: tx({ amount: 360 }),
				order: order(360, null, {}, true),
				contact: contact('NL', '123456789', 'Studio NL')
			},
			opts
		);
		expect(r.problems.map((p) => p.code)).toEqual([
			'vat-number-unclear',
			'zero-vat-without-vat-number'
		]);
		expect(r.sale?.lines[0].vatRate).toBe(0);
	});

	it('holds a 0% reverse-charge sale until 0% is set up in Scrada, then accepts it', () => {
		const input = {
			transaction: tx({ amount: 360 }),
			order: order(360, null, {}, true),
			contact: contact('NL', 'NL123456789B01', 'Studio NL')
		};
		const held = transactionToSale(input, opts);
		expect(held.problems.map((p) => p.code)).toEqual(['vat-rate-not-configured']);
		expect(held.sale?.customer?.vatNumber).toBe('NL123456789B01');
		const ok = transactionToSale(input, { ...opts, allowedVatRates: [21, 0] });
		expect(ok.problems).toEqual([]);
	});

	it('holds a 21% sale to a company with a VAT number from another country', () => {
		const r = transactionToSale(
			{
				transaction: tx({ amount: 1206.37 }),
				order: order(997, 21),
				contact: contact('NL', 'NL123456789B01', 'Studio NL')
			},
			opts
		);
		expect(r.problems).toEqual([
			{
				code: 'foreign-vat-number',
				detail: 'VAT number from NL charged at 21%: should be a 0% reverse-charge invoice'
			}
		]);
		expect(r.vatNumberAsTyped).toBe('NL123456789B01');
	});

	it('does not hold a 21% sale with a Belgian VAT number', () => {
		const r = transactionToSale(
			{
				transaction: tx({ amount: 1206.37 }),
				order: order(997, 21),
				contact: contact('BE', 'BE0123456749', 'Koper BV')
			},
			opts
		);
		expect(r.problems).toEqual([]);
	});

	it('holds a sale at a VAT rate that is not set up (e.g. 6%)', () => {
		const r = transactionToSale(
			{ transaction: tx({ amount: 1056.82 }), order: order(997, 6) },
			opts
		);
		expect(r.problems).toEqual([
			{ code: 'vat-rate-not-configured', detail: '6% VAT is not set up in Scrada yet' }
		]);
	});

	it('holds a paid HeyClients invoice or payment link (no checkout order), with what Femke needs', () => {
		const r = transactionToSale(
			{
				transaction: tx({
					entityType: 'invoice',
					entitySourceType: 'invoice',
					entityId: 'inv1',
					amount: 57.07
				}),
				order: null
			},
			opts
		);
		expect(r.sale).toBeNull();
		expect(r.problems[0].code).toBe('not-an-order');
		expect(r.payment).toEqual({
			amountCents: 5707,
			paidAt: '2026-12-14T07:39:38.392Z',
			customer: 'Test Koper',
			kind: 'invoice / invoice'
		});
	});

	it('flags refunds and amount mismatches instead of guessing', () => {
		expect(
			transactionToSale(
				{ transaction: tx({ amountRefunded: 1206.37 }), order: order(997, 21) },
				opts
			).problems[0].code
		).toBe('refunded');
		expect(
			transactionToSale({ transaction: tx({ amount: 1000 }), order: order(997, 21) }, opts)
				.problems[0].code
		).toBe('amount-mismatch');
	});

	it('skips test payments', () => {
		expect(
			transactionToSale({ transaction: tx({ liveMode: false }), order: order(997, 21) }, opts)
				.problems[0].code
		).toBe('test-mode');
	});
});

describe('helpers', () => {
	it('labels payment methods', () => {
		expect(paymentMethodLabel(tx({ paymentMethod: { bancontact: {} } }))).toBe(
			'Stripe – Bancontact'
		);
		expect(paymentMethodLabel(tx({ paymentMethod: { card: { brand: 'visa' } } }))).toBe(
			'Stripe – Visa'
		);
		expect(paymentMethodLabel(tx({ paymentMethod: {} }))).toBe('Stripe');
	});

	it('normalises VAT numbers', () => {
		expect(readVatNumber('be0123456749', 'BE')).toEqual({
			vatNumber: 'BE0123456749',
			unclear: false
		});
		expect(readVatNumber('0123456749', 'BE')).toEqual({
			vatNumber: 'BE0123456749',
			unclear: false
		});
		expect(readVatNumber('123456749', 'BE')).toEqual({ vatNumber: 'BE0123456749', unclear: false });
		expect(readVatNumber('123456789', 'NL')).toEqual({ vatNumber: null, unclear: true });
		// Fails the Belgian mod-97 check: Scrada would reject the invoice and block the day.
		expect(readVatNumber('BE0123456789', 'BE')).toEqual({ vatNumber: null, unclear: true });
		expect(readVatNumber('BE2123456749', 'BE')).toEqual({ vatNumber: null, unclear: true });
		expect(readVatNumber(undefined, 'BE')).toEqual({ vatNumber: null, unclear: false });
	});
});

describe('collectHeyClientsSales', () => {
	it('fetches each order and contact once and maps every transaction', async () => {
		const calls = { order: 0, contact: 0 };
		const client = {
			listTransactions: async () => [
				tx({ _id: 't1' }),
				tx({ _id: 't2', status: 'failed' }),
				tx({ _id: 't3' })
			],
			getOrder: async () => (calls.order++, order(997, 21)),
			getContact: async () => (calls.contact++, contact('BE'))
		};
		const out = await collectHeyClientsSales(client, { startAt: '2026-12-01' }, opts);
		expect(out.map((r) => [r.transactionId, r.sale ? 'sale' : r.problems[0].code])).toEqual([
			['t1', 'sale'],
			['t2', 'not-succeeded'],
			['t3', 'sale']
		]);
		expect(calls).toEqual({ order: 1, contact: 1 });
	});
});

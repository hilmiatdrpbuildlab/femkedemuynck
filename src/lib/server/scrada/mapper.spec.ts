import { describe, expect, it } from 'vitest';
import { UNCONFIRMED_CODES, type ScradaCodes } from './codes';
import { beBusinessSale, beConsumerSale, nlBusinessSale } from './fixtures';
import { normaliseVatNumber, SaleValidationError, toPosReceipt, validateSale } from './mapper';

const opts = { codes: UNCONFIRMED_CODES, source: 'hc' };

describe('sale → POS receipt', () => {
	it('consumer sale: plain receipt for the dagontvangsten', () => {
		const r = toPosReceipt(beConsumerSale(), opts);
		expect(r.receiptID).toBe('hc-demo-1');
		expect(r.convertToInvoice).toBe(false);
		expect(r.receiptCreatedOn).toBe('2026-12-14T11:15:00.000+01:00');
		expect(r.totalInclVat).toBe(1206.37);
		expect(r.lines).toHaveLength(1);
		expect(r.lines[0]).toMatchObject({
			quantity: 1,
			itemInclVat: 1206.37,
			totalInclVat: 1206.37,
			vatPercentage: 21
		});
		expect(r.payments?.[0]).toMatchObject({ amount: 1206.37, paymentMethodName: 'Stripe – kaart' });
		expect(r.customer?.vatNumber).toBeNull();
	});

	it('business sale with a VAT number: convert to invoice, normalised VAT number', () => {
		const r = toPosReceipt(beBusinessSale(), opts);
		expect(r.convertToInvoice).toBe(true);
		expect(r.customer).toMatchObject({
			name: 'Testbedrijf BV',
			contact: 'Test Contact',
			vatNumber: 'BE0123456789',
			invoiceEmail: 'facturen@example.com'
		});
		expect(r.customer?.address?.countryCode).toBe('BE');
	});

	it('EU business outside Belgium at 0%: reverse charge reaches the vatType code', () => {
		const seen: { percentage: number; reverseCharge: boolean }[] = [];
		const codes: ScradaCodes = {
			...UNCONFIRMED_CODES,
			vatType: (vat) => {
				seen.push(vat);
				return vat.reverseCharge ? 99 : 1;
			}
		};
		const r = toPosReceipt(nlBusinessSale(), { codes, source: 'hc' });
		expect(r.convertToInvoice).toBe(true);
		expect(r.lines[0].vatType).toBe(99);
		expect(r.lines[0].vatPercentage).toBe(0);
		expect(seen).toEqual([{ percentage: 0, reverseCharge: true }]);
		expect(r.totalInclVat).toBe(997);
	});

	it('applies line discounts and keeps cents exact', () => {
		const sale = beConsumerSale();
		sale.lines[0] = {
			...sale.lines[0],
			quantity: 3,
			unitPriceInclVatCents: 3333,
			discountInclVatCents: 1
		};
		sale.payments[0].amountCents = 9998;
		const r = toPosReceipt(sale, opts);
		expect(r.lines[0]).toMatchObject({
			itemInclVat: 33.33,
			totalInclVat: 99.98,
			totalDiscountInclVat: 0.01
		});
		expect(r.totalInclVat).toBe(99.98);
	});

	it('refuses a sale whose payments do not match its total', () => {
		const sale = beConsumerSale();
		sale.payments[0].amountCents = 60000; // e.g. a first instalment
		expect(() => toPosReceipt(sale, opts)).toThrow(SaleValidationError);
		expect(validateSale(sale)).toContain('payments (60000) do not match total (120637)');
	});

	it('refuses refunds and empty sales for now', () => {
		const refund = beConsumerSale();
		refund.lines[0].discountInclVatCents = 120637;
		refund.payments[0].amountCents = 0;
		expect(validateSale(refund)).toContain(
			'total must be positive (refunds are not supported yet)'
		);

		const empty = { ...beConsumerSale(), lines: [], payments: [] };
		expect(validateSale(empty)).toEqual(expect.arrayContaining(['no lines', 'no payments']));
	});

	it('normalises VAT numbers', () => {
		expect(normaliseVatNumber('be 1044.713.259')).toBe('BE1044713259');
		expect(normaliseVatNumber('  ')).toBeNull();
		expect(normaliseVatNumber(null)).toBeNull();
	});
});

import { describe, expect, it } from 'vitest';
import { anonymise, maskShape } from './anonymise';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- test access to nested JSON
type Json = Record<string, any>;

describe('anonymise HeyClients payloads', () => {
	it('redacts personal fields but keeps amounts, country and structure', () => {
		const out = anonymise({
			_id: 'tx_1',
			contactName: 'Jan Peeters',
			contactEmail: 'jan@example.com',
			amount: 435.6,
			currency: 'EUR',
			status: 'succeeded',
			contactSnapshot: { first_name: 'Jan', company_name: 'Peeters BV', country: 'BE' },
			chargeSnapshot: {
				billing_details: { email: 'x@y.be', address: { line1: 'Straat 1', country: 'BE' } }
			},
			ipAddress: '1.2.3.4'
		}) as Json;
		expect(out.contactName).toBe('[redacted]');
		expect(out.contactEmail).toBe('[redacted]');
		expect(out.amount).toBe(435.6);
		expect(out.currency).toBe('EUR');
		expect(out.contactSnapshot).toEqual({
			first_name: '[redacted]',
			company_name: '[redacted]',
			country: 'BE'
		});
		expect(out.chargeSnapshot.billing_details.address).toEqual({
			line1: '[redacted]',
			country: 'BE'
		});
		expect(out.ipAddress).toBe('[redacted]');
	});

	it('masks VAT numbers and custom field values by shape', () => {
		expect(maskShape('BE0123456789')).toBe('BE9999999999');
		expect(maskShape('NL123456789B01')).toBe('NL999999999X99');
		const out = anonymise({
			vatNumber: 'BE0123456789',
			customFields: [
				{ id: 'abc', value: 'BE0123456789' },
				{ id: 'def', value: 3 }
			]
		}) as Json;
		expect(out.vatNumber).toBe('BE9999999999');
		expect(out.customFields).toEqual([
			{ id: 'abc', value: 'BE9999999999' },
			{ id: 'def', value: 3 }
		]);
	});

	it('catches e-mail addresses under any key', () => {
		expect(anonymise({ note: 'a@b.com' })).toEqual({ note: '[redacted-email]' });
	});
});

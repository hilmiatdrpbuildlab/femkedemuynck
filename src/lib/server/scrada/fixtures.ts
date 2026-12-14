/**
 * Sample Academy sales for tests and the sandbox run. Fictional buyers and VAT numbers.
 * Price: €997 excl. VAT (one payment). With 21% VAT: €1,206.37.
 */
import type { Sale } from './sale';

const ACADEMY = { productId: 'academy', productCode: 'TPCA', name: 'The Paid Creator Academy' };

/** Belgian consumer, 21% → dagontvangsten. */
export function beConsumerSale(id = 'demo-1', paidAt = '2026-12-14T10:15:00Z'): Sale {
	return {
		id,
		number: `T-${id}`,
		paidAt,
		customer: { name: 'Test Klant', email: 'klant@example.com', countryCode: 'BE' },
		lines: [{ ...ACADEMY, quantity: 1, unitPriceInclVatCents: 120637, vatRate: 21 }],
		payments: [{ amountCents: 120637, method: 'Stripe – kaart', reference: 'pi_test_1' }]
	};
}

/** Belgian business with a VAT number, 21% → (draft) invoice, not in dagontvangsten. */
export function beBusinessSale(id = 'demo-2', paidAt = '2026-12-14T11:00:00Z'): Sale {
	return {
		id,
		number: `T-${id}`,
		paidAt,
		customer: {
			name: 'Test Contact',
			companyName: 'Testbedrijf BV',
			email: 'facturen@example.com',
			vatNumber: 'BE 0123.456.789',
			countryCode: 'BE',
			address: {
				street: 'Teststraat',
				streetNumber: '1',
				city: 'Gent',
				zipCode: '9000',
				countryCode: 'BE'
			}
		},
		lines: [{ ...ACADEMY, quantity: 1, unitPriceInclVatCents: 120637, vatRate: 21 }],
		payments: [{ amountCents: 120637, method: 'Bancontact', reference: 'pi_test_2' }]
	};
}

/** Dutch business with a VAT number, 0% reverse charge → (draft) IC invoice. */
export function nlBusinessSale(id = 'demo-3', paidAt = '2026-12-14T12:30:00Z'): Sale {
	return {
		id,
		number: `T-${id}`,
		paidAt,
		customer: {
			name: 'Test Contact',
			companyName: 'Testbedrijf NL BV',
			email: 'facturen@example.nl',
			vatNumber: 'NL123456789B01',
			countryCode: 'NL',
			address: {
				street: 'Teststraat',
				streetNumber: '2',
				city: 'Utrecht',
				zipCode: '3511 AA',
				countryCode: 'NL'
			}
		},
		lines: [{ ...ACADEMY, quantity: 1, unitPriceInclVatCents: 99700, vatRate: 0 }],
		payments: [{ amountCents: 99700, method: 'Stripe – kaart', reference: 'pi_test_3' }]
	};
}

/**
 * Sale → Scrada POS receipt.
 *
 * Femke's rules (emails of 18 Nov and 7 Dec 2026), confirmed by Scrada on 9 Nov:
 * - no VAT number → a plain receipt, which lands in the dagontvangstenboek;
 * - VAT number → `convertToInvoice: true`. Scrada makes an invoice (a draft while Femke reviews,
 *   set in Scrada under Instellingen > Integraties > Scrada receipts) and books the turnover out
 *   of the dagontvangsten, so nothing is counted twice;
 * - the VAT rate comes from the source (HeyClients), never from the payment provider.
 */
import type { ScradaCodes } from './codes';
import type { Sale } from './sale';
import { toBrusselsIso } from './time';
import type { PosCustomer, PosPayment, PosReceipt, PosReceiptLine } from './types';

export class SaleValidationError extends Error {
	readonly saleId: string;
	readonly problems: string[];

	constructor(saleId: string, problems: string[]) {
		super(`Sale ${saleId} cannot be sent to Scrada: ${problems.join('; ')}`);
		this.name = 'SaleValidationError';
		this.saleId = saleId;
		this.problems = problems;
	}
}

export interface MapOptions {
	codes: ScradaCodes;
	/** Short source tag, e.g. "hc" for HeyClients. Prefixes the receiptID. */
	source: string;
	locationName?: string;
	registerName?: string;
}

/** "BE 1044.713.259" → "BE1044713259". */
export function normaliseVatNumber(raw?: string | null): string | null {
	const value = (raw ?? '').replace(/[\s.\-/]/g, '').toUpperCase();
	return value === '' ? null : value;
}

export function receiptIdFor(source: string, saleId: string): string {
	return `${source}-${saleId}`;
}

const euros = (cents: number) => Math.round(cents) / 100;

function lineTotalCents(line: Sale['lines'][number]): number {
	return Math.round(line.quantity * line.unitPriceInclVatCents) - (line.discountInclVatCents ?? 0);
}

export function saleTotalCents(sale: Sale): number {
	return sale.lines.reduce((sum, line) => sum + lineTotalCents(line), 0);
}

/** Everything that would make Scrada book the sale wrongly. Empty array = fine. */
export function validateSale(sale: Sale): string[] {
	const problems: string[] = [];
	const isInt = (n: number) => Number.isInteger(n);

	if (!sale.id) problems.push('missing id');
	if (!sale.number) problems.push('missing order number');
	if (Number.isNaN(new Date(sale.paidAt).getTime())) problems.push('invalid paidAt');
	if (sale.lines.length === 0) problems.push('no lines');

	sale.lines.forEach((line, i) => {
		const at = `line ${i + 1}`;
		if (!line.name) problems.push(`${at}: missing name`);
		if (!(line.quantity > 0)) problems.push(`${at}: quantity must be > 0`);
		if (!isInt(line.unitPriceInclVatCents) || line.unitPriceInclVatCents < 0) {
			problems.push(`${at}: unit price must be whole, non-negative cents`);
		}
		const discount = line.discountInclVatCents ?? 0;
		if (!isInt(discount) || discount < 0)
			problems.push(`${at}: discount must be whole, non-negative cents`);
		if (!(line.vatRate >= 0 && line.vatRate <= 100)) problems.push(`${at}: VAT rate out of range`);
	});

	const total = saleTotalCents(sale);
	if (sale.lines.length > 0 && total <= 0) {
		// Refunds and credit notes: how Scrada wants them is still an open question.
		problems.push('total must be positive (refunds are not supported yet)');
	}

	if (sale.payments.length === 0) problems.push('no payments');
	sale.payments.forEach((p, i) => {
		if (!isInt(p.amountCents)) problems.push(`payment ${i + 1}: amount must be whole cents`);
		if (!p.method) problems.push(`payment ${i + 1}: missing method`);
	});
	const paid = sale.payments.reduce((sum, p) => sum + p.amountCents, 0);
	if (sale.payments.length > 0 && paid !== total) {
		// Scrada: the payments on a receipt must equal its turnover.
		problems.push(`payments (${paid}) do not match total (${total})`);
	}

	const vatNumber = normaliseVatNumber(sale.customer?.vatNumber);
	if (vatNumber && !sale.customer?.name && !sale.customer?.companyName) {
		problems.push('a sale with a VAT number needs a customer name for the invoice');
	}
	if (sale.customer && !/^[A-Za-z]{2}$/.test(sale.customer.countryCode)) {
		problems.push('customer country must be a 2-letter code');
	}
	return problems;
}

export function toPosReceipt(sale: Sale, options: MapOptions): PosReceipt {
	const problems = validateSale(sale);
	if (problems.length > 0) throw new SaleValidationError(sale.id, problems);

	const { codes } = options;
	const createdOn = toBrusselsIso(sale.paidAt);
	const c = sale.customer;
	const vatNumber = normaliseVatNumber(c?.vatNumber);
	const country = c ? (c.address?.countryCode ?? c.countryCode).toUpperCase() : null;

	const customer: PosCustomer | null = c
		? {
				customerID: c.id ?? null,
				name: c.companyName || c.name,
				contact: c.companyName ? c.name : null,
				email: c.email ?? null,
				invoiceEmail: c.email ?? null,
				vatNumber,
				languageCode: c.languageCode ?? null,
				address: {
					street: c.address?.street ?? null,
					streetNumber: c.address?.streetNumber ?? null,
					city: c.address?.city ?? null,
					zipCode: c.address?.zipCode ?? null,
					countryCode: country
				}
			}
		: null;

	const lines: PosReceiptLine[] = sale.lines.map((line, i) => {
		const reverseCharge = line.vatRate === 0 && vatNumber !== null && country !== 'BE';
		return {
			lineID: line.id ?? String(i + 1),
			orderDateTime: createdOn,
			quantity: line.quantity,
			unitType: codes.unitType,
			itemInclVat: euros(line.unitPriceInclVatCents),
			totalInclVat: euros(lineTotalCents(line)),
			totalDiscountInclVat: euros(line.discountInclVatCents ?? 0),
			vatType: codes.vatType({ percentage: line.vatRate, reverseCharge }),
			vatPercentage: line.vatRate,
			itemType: codes.itemType,
			itemID: line.productId ?? null,
			itemCode: line.productCode ?? null,
			itemName: line.name
		};
	});

	const payments: PosPayment[] = sale.payments.map((p, i) => ({
		paymentID: p.id ?? String(i + 1),
		paymentDateTime: toBrusselsIso(p.paidAt ?? sale.paidAt),
		type: codes.paymentType,
		amount: euros(p.amountCents),
		paymentMethodType: codes.paymentMethodType(p.method),
		paymentMethodName: p.method,
		reference: p.reference ?? null
	}));

	return {
		receiptID: receiptIdFor(options.source, sale.id),
		number: sale.number,
		receiptCreatedOn: createdOn,
		receiptFinalizedOn: createdOn,
		convertToInvoice: vatNumber !== null,
		locationName: options.locationName ?? null,
		registerName: options.registerName ?? null,
		customer,
		note: sale.note ?? null,
		totalInclVat: euros(saleTotalCents(sale)),
		lines,
		payments
	};
}

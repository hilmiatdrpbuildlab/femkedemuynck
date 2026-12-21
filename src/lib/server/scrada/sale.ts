/**
 * A paid sale in a neutral shape. Each source (HeyClients today) gets a small adapter that
 * turns its order into a `Sale`; the Scrada side never needs to know where a sale came from.
 *
 * Money is in integer cents, incl. VAT, like the rest of this codebase.
 */

export interface SaleAddress {
	street?: string;
	streetNumber?: string;
	city?: string;
	zipCode?: string;
	/** ISO 3166-1 alpha-2, e.g. "BE". */
	countryCode: string;
}

export interface SaleCustomer {
	/** Customer id in the source system. */
	id?: string;
	/** Person's name. */
	name: string;
	/** Company name, for business buyers. */
	companyName?: string | null;
	email?: string | null;
	/** As the buyer typed it; normalised before sending. */
	vatNumber?: string | null;
	/** ISO 3166-1 alpha-2 billing country. */
	countryCode: string;
	address?: SaleAddress | null;
	/** e.g. "nl". */
	languageCode?: string | null;
}

export interface SaleLine {
	id?: string;
	productId?: string;
	productCode?: string;
	name: string;
	quantity: number;
	/** Unit price incl. VAT, in cents. */
	unitPriceInclVatCents: number;
	/** Discount on the whole line, incl. VAT, in cents. */
	discountInclVatCents?: number;
	/** VAT percentage the source charged, e.g. 21 or 0. */
	vatRate: number;
}

export interface SalePayment {
	id?: string;
	paidAt?: Date | string;
	/** Incl. VAT, in cents. */
	amountCents: number;
	/** Shown in Scrada, e.g. "Stripe – kaart", "Bancontact". */
	method: string;
	/** e.g. the Stripe payment intent id. */
	reference?: string | null;
}

export interface Sale {
	/** Stable id in the source system. Becomes Scrada's receiptID, so resending updates. */
	id: string;
	/** Human order number, e.g. "1042". */
	number: string;
	/** When the payment succeeded. Decides the day in the dagontvangstenboek. */
	paidAt: Date | string;
	customer?: SaleCustomer | null;
	lines: SaleLine[];
	payments: SalePayment[];
	note?: string | null;
}

/**
 * Scrada API shapes for POS receipts ("Scrada receipts"), as documented at
 * https://www.scrada.be/api-documentation/ (Add POS receipts / Get POS receipts).
 *
 * Money is in euros with at most 2 decimals. Every price on a receipt line is incl. VAT.
 * Date-times must carry a timezone offset (see `time.ts`).
 */

export interface PosAddress {
	street?: string | null;
	streetNumber?: string | null;
	streetBox?: string | null;
	city?: string | null;
	zipCode?: string | null;
	countrySubentity?: string | null;
	/** ISO 3166-1 alpha-2, e.g. "BE", "NL". */
	countryCode?: string | null;
}

export interface PosCustomer {
	customerID?: string | null;
	name?: string | null;
	accountingCode?: string | null;
	languageCode?: string | null;
	address?: PosAddress | null;
	phone?: string | null;
	email?: string | null;
	invoiceEmail?: string | null;
	contact?: string | null;
	vatNumber?: string | null;
	glnNumber?: string | null;
	peppolID?: string | null;
}

export interface PosReceiptLine {
	lineID?: string | null;
	orderDateTime?: string | null;
	quantity: number;
	/** Integer enum. Values are not listed in the docs: see `codes.ts`. */
	unitType?: number | null;
	itemInclVat: number;
	totalInclVat: number;
	totalDiscountInclVat?: number | null;
	/** Integer enum. Values are not listed in the docs: see `codes.ts`. */
	vatType?: number | null;
	vatPercentage: number;
	/** Integer enum (3 = deposit per the changelog). See `codes.ts`. */
	itemType?: number | null;
	itemID?: string | null;
	itemCode?: string | null;
	itemName?: string | null;
	groupID?: string | null;
	groupName?: string | null;
	subLocationID?: string | null;
	subLocationName?: string | null;
}

export interface PosPayment {
	paymentID?: string | null;
	paymentDateTime?: string | null;
	/** Integer enum. See `codes.ts`. */
	type?: number | null;
	amount: number;
	paymentMethodID?: string | null;
	/** Integer enum. See `codes.ts`. */
	paymentMethodType?: number | null;
	paymentMethodName?: string | null;
	reference?: string | null;
}

export interface PosReceipt {
	/** Source-system id. Same id within ±3 months of `receiptCreatedOn` = update, not a new receipt. */
	receiptID?: string | null;
	/** Receipt number from the source system. Required. */
	number: string;
	/** Required, with timezone offset. */
	receiptCreatedOn: string;
	receiptFinalizedOn?: string | null;
	/** Turn this receipt into a (draft) invoice in Scrada. Default false. */
	convertToInvoice?: boolean | null;
	locationID?: string | null;
	locationName?: string | null;
	registerID?: string | null;
	registerName?: string | null;
	customer?: PosCustomer | null;
	delivery?: { address?: PosAddress | null } | null;
	purchaseOrderReference?: string | null;
	note?: string | null;
	totalInclVat: number;
	totalTip?: number | null;
	lines: PosReceiptLine[];
	payments?: PosPayment[] | null;
}

/** A receipt as returned by GET /pos/receipts: the POST shape plus Scrada's own fields. */
export type StoredPosReceipt = PosReceipt & Record<string, unknown>;

export interface GetPosReceiptsResponse {
	results: StoredPosReceipt[];
	/** Link to the next page, null on the last page. */
	__next: string | null;
	/** Opaque marker; pass it as `afterMarker` on the next sync run. */
	__marker: string | null;
}

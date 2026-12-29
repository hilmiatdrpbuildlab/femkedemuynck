/**
 * HeyClients → Sale adapter. Written against real (anonymised) HeyClients data, Dec 2026.
 *
 * What the data showed:
 * - One `transaction` = one payment attempt. Only `succeeded` ones are sales. A 2×/3× plan is a
 *   Stripe subscription: every instalment is its own transaction pointing at the SAME order, so
 *   the transaction id (not the order id) is the sale id → one receipt per instalment.
 * - The order holds what was bought: `items[].price.amount` is EXCL. VAT, `taxSummary[]` holds the
 *   rate actually charged (21% exclusive for Belgium, empty when HeyClients charged no VAT) and
 *   `order.amount` is one charge incl. VAT (one instalment for a plan).
 * - The buyer's VAT number is not a standard field: it is a contact custom field, typed by hand
 *   ("BE0123456749", "BE 0123.456.749", or digits only). Its id comes from Femke's account.
 * - Payment method: `transaction.paymentMethod` = { card: { brand } } | { bancontact: {} } | …
 *
 * Anything we cannot map with confidence is returned with `problems`, so it is held back for a
 * human instead of being sent to Scrada with a guess.
 */
import { normaliseVatNumber } from '../scrada/mapper';
import type { Sale, SaleCustomer, SaleLine } from '../scrada/sale';
import { transactionStatus, type HcContact, type HcOrder, type HcTransaction } from './client';

export interface HeyClientsSaleOptions {
	/** Id of the contact custom field that holds the VAT number (Femke's account). */
	vatNumberFieldId: string;
	/**
	 * VAT rates the Scrada side is set up for (category per rate in Scrada Receipts). Sales at any
	 * other rate are held: Femke was told (Par, 21 Dec 2026) that only 21% is set up and that a new
	 * rate needs a one-time change first. Default [21].
	 */
	allowedVatRates: number[];
}

export type HcProblem =
	| 'not-succeeded'
	| 'test-mode'
	| 'refunded'
	| 'not-an-order'
	| 'amount-mismatch'
	| 'vat-number-unclear'
	| 'zero-vat-without-vat-number'
	| 'vat-rate-not-configured'
	| 'foreign-vat-number';

export interface HcSaleResult {
	transactionId: string;
	sale: Sale | null;
	/** Empty = safe to send. Otherwise hold the sale and show these to a human. */
	problems: { code: HcProblem; detail: string }[];
	/** The VAT number field exactly as typed (for the alert to Femke; not in logs or reports). */
	vatNumberAsTyped?: string;
	/**
	 * For a paid transaction that is not a checkout order (a HeyClients invoice or payment link):
	 * what Femke needs to recognise it in the alert. Such payments are held, never sent.
	 */
	payment?: { amountCents: number; paidAt: string; customer: string; kind: string };
}

/** Contact custom field that held the VAT numbers in Femke's account (Dec 2026 probe). */
export const FEMKE_VAT_NUMBER_FIELD_ID = 'Ay6D5wejsrCdF2Imqo61';

interface HcItem {
	_id?: string;
	name?: string;
	qty?: number;
	price?: { _id?: string; name?: string; amount?: number; type?: string; totalCycles?: number };
	product?: { _id?: string; name?: string };
}

interface HcTaxLine {
	rate?: number;
	amount?: number;
	taxInclusive?: boolean;
}

const cents = (euros: number) => Math.round(euros * 100);
const str = (v: unknown) => (typeof v === 'string' && v.trim() !== '' ? v.trim() : undefined);

/** Payment method label for Scrada, e.g. "Stripe – Mastercard", "Stripe – Bancontact". */
export function paymentMethodLabel(t: HcTransaction): string {
	const pm = (t.paymentMethod ?? {}) as Record<string, { brand?: string } | undefined>;
	const kind = Object.keys(pm)[0];
	const labels: Record<string, string> = {
		bancontact: 'Bancontact',
		ideal: 'iDEAL',
		sepa_debit: 'SEPA-domiciliëring',
		paypal: 'PayPal',
		klarna: 'Klarna'
	};
	if (kind === 'card') {
		const brand = pm.card?.brand;
		return `Stripe – ${brand ? brand[0].toUpperCase() + brand.slice(1) : 'kaart'}`;
	}
	if (kind) return `Stripe – ${labels[kind] ?? kind}`;
	return 'Stripe';
}

/**
 * Buyers type their VAT number by hand. Accepts "BE0123456749", "BE 0123.456.749" and, for
 * Belgium only, the bare 10 (or old 9) digits. Belgian numbers must pass the mod-97 check.
 * Anything else is `unclear`.
 */
export function readVatNumber(
	raw: string | undefined,
	countryCode: string
): { vatNumber: string | null; unclear: boolean } {
	const value = normaliseVatNumber(raw);
	if (!value) return { vatNumber: null, unclear: false };
	let candidate: string | null = null;
	if (/^[A-Z]{2}[0-9A-Z]{8,12}$/.test(value)) candidate = value;
	else if (countryCode === 'BE' && /^\d{9,10}$/.test(value))
		candidate = `BE${value.padStart(10, '0')}`;
	if (!candidate || (candidate.startsWith('BE') && !isValidBelgianVat(candidate))) {
		return { vatNumber: null, unclear: true };
	}
	return { vatNumber: candidate, unclear: false };
}

/**
 * Belgian VAT / enterprise number: BE + 10 digits starting with 0 or 1, and the last two digits
 * are 97 − (first eight mod 97). Scrada rejects an invoice with a number that fails this, and a
 * receipt that cannot become an invoice blocks the processing of that day and every day after
 * it (seen in the sandbox, Dec 2026). So such a sale is held, never sent.
 */
export function isValidBelgianVat(vat: string): boolean {
	const m = /^BE([01]\d{9})$/.exec(vat);
	if (!m) return false;
	const digits = m[1];
	return 97 - (Number(digits.slice(0, 8)) % 97) === Number(digits.slice(8));
}

function customerFrom(
	order: HcOrder,
	contact: HcContact | null | undefined,
	t: HcTransaction,
	options: Pick<HeyClientsSaleOptions, 'vatNumberFieldId'>
): { customer: SaleCustomer; vatRaw?: string } {
	const snap = { ...(order.contactSnapshot ?? {}), ...(contact ?? {}) } as Record<string, unknown>;
	const countryCode = (str(snap.country) ?? 'BE').toUpperCase();
	const fields = (contact?.customFields ??
		(snap.customFields as HcContact['customFields']) ??
		[]) as { id: string; value: unknown }[];
	const vatRaw = str(fields.find((f) => f.id === options.vatNumberFieldId)?.value);
	const name =
		[str(snap.firstName), str(snap.lastName)].filter(Boolean).join(' ') ||
		str(t.contactName) ||
		'Klant';
	return {
		vatRaw,
		customer: {
			id: str(snap.id) ?? t.contactId,
			name,
			companyName: str(snap.companyName) ?? null,
			email: str(snap.email) ?? str(t.contactEmail) ?? null,
			vatNumber: null,
			countryCode,
			languageCode: countryCode === 'BE' || countryCode === 'NL' ? 'nl' : null,
			address: {
				street: str(snap.address1),
				city: str(snap.city),
				zipCode: str(snap.postalCode),
				countryCode
			}
		}
	};
}

/**
 * Turns one HeyClients transaction (+ its order and contact) into a Sale. Pass the contact from
 * `getContact` when you have it; the order's contactSnapshot is the fallback.
 */
export function transactionToSale(
	input: { transaction: HcTransaction; order: HcOrder | null; contact?: HcContact | null },
	options?: Partial<HeyClientsSaleOptions>
): HcSaleResult {
	const vatField = options?.vatNumberFieldId || FEMKE_VAT_NUMBER_FIELD_ID;
	const { transaction: t, order, contact } = input;
	const problems: HcSaleResult['problems'] = [];
	const result = (sale: Sale | null): HcSaleResult => ({ transactionId: t._id, sale, problems });

	const status = transactionStatus(t);
	if (status !== 'succeeded') {
		problems.push({ code: 'not-succeeded', detail: `status is "${status}"` });
		return result(null);
	}
	if (t.liveMode === false || order?.markAsTest === true) {
		problems.push({ code: 'test-mode', detail: 'test payment' });
		return result(null);
	}
	if (t.entityType !== 'order' || !order) {
		problems.push({ code: 'not-an-order', detail: `entityType "${t.entityType}"` });
		return {
			...result(null),
			payment: {
				amountCents: cents(t.amount ?? 0),
				paidAt: t.createdAt,
				customer: str(t.contactName) ?? '',
				kind: [t.entityType, t.entitySourceType].filter(Boolean).join(' / ') || 'unknown'
			}
		};
	}

	const taxes = (order.taxSummary as HcTaxLine[] | undefined) ?? [];
	const rates = [...new Set(taxes.map((x) => x.rate ?? 0))];
	const vatRate = rates.length === 1 ? rates[0] : rates.length === 0 ? 0 : NaN;
	const inclusive = taxes.some((x) => x.taxInclusive);
	const items = (order.items as HcItem[] | undefined) ?? [];

	const lines: SaleLine[] = items.map((item, i) => {
		const unit = item.price?.amount ?? 0;
		const unitIncl = inclusive ? unit : unit * (1 + (vatRate || 0) / 100);
		const plan = item.price?.type === 'recurring' && item.price.totalCycles;
		const base = str(item.name) ?? str(item.product?.name) ?? 'The Paid Creator Academy';
		return {
			id: item._id ?? String(i + 1),
			productId: item.product?._id,
			productCode: item.price?._id,
			name: plan ? `${base} – termijn (${item.price?.totalCycles}×)` : base,
			quantity: item.qty ?? 1,
			unitPriceInclVatCents: cents(unitIncl),
			vatRate: vatRate || 0
		};
	});

	const discount = cents(Number((order.amountSummary?.discount as number | undefined) ?? 0));
	if (discount > 0 && lines.length === 1) {
		lines[0].discountInclVatCents = inclusive
			? discount
			: Math.round(discount * (1 + (vatRate || 0) / 100));
	}

	const charged = cents(t.amount ?? 0);
	const linesTotal = lines.reduce(
		(sum, l) => sum + l.unitPriceInclVatCents * l.quantity - (l.discountInclVatCents ?? 0),
		0
	);
	if (Number.isNaN(vatRate) || Math.abs(linesTotal - charged) > 1) {
		problems.push({
			code: 'amount-mismatch',
			detail: Number.isNaN(vatRate)
				? `several VAT rates in one order (${rates.join(', ')}%)`
				: `lines add up to €${(linesTotal / 100).toFixed(2)}, charged €${(charged / 100).toFixed(2)}`
		});
	} else if (linesTotal !== charged && lines.length > 0) {
		// 1-cent rounding difference: Stripe's charge is the truth.
		lines[lines.length - 1].unitPriceInclVatCents += charged - linesTotal;
	}

	if ((t.amountRefunded ?? 0) > 0) {
		problems.push({
			code: 'refunded',
			detail: `€${(t.amountRefunded ?? 0).toFixed(2)} refunded — book the credit note by hand until Scrada confirms how refunds are sent`
		});
	}

	const { customer, vatRaw } = customerFrom(order, contact, t, { vatNumberFieldId: vatField });
	const vat = readVatNumber(vatRaw, customer.countryCode);
	const asTyped = vatRaw;
	customer.vatNumber = vat.vatNumber;
	if (vat.unclear) {
		problems.push({
			code: 'vat-number-unclear',
			detail: `VAT number field does not look like a VAT number (country ${customer.countryCode})`
		});
	}
	const allowedRates = options?.allowedVatRates?.length ? options.allowedVatRates : [21];
	if (vatRate === 0 && !vat.vatNumber) {
		problems.push({
			code: 'zero-vat-without-vat-number',
			detail: `HeyClients charged 0% VAT to a buyer in ${customer.countryCode} without a valid VAT number`
		});
	} else if (!Number.isNaN(vatRate) && !allowedRates.includes(vatRate)) {
		problems.push({
			code: 'vat-rate-not-configured',
			detail:
				vatRate === 0
					? `0% VAT (reverse charge, buyer in ${customer.countryCode}) is not set up in Scrada yet`
					: `${vatRate}% VAT is not set up in Scrada yet`
		});
	}
	// HeyClients charges every buyer 21%, also companies with a VAT number from another country,
	// who should get a 0% reverse-charge invoice (Femke, 28 Dec 2026). Hold those sales so she can
	// make that invoice herself and refund the VAT; sending them would put a 21% invoice in Scrada.
	// Only the format of a foreign number is checked, not whether it is registered (VIES).
	if (vat.vatNumber && !vat.vatNumber.startsWith('BE') && vatRate !== 0) {
		problems.push({
			code: 'foreign-vat-number',
			detail: `VAT number from ${vat.vatNumber.slice(0, 2)} charged at ${vatRate}%: should be a 0% reverse-charge invoice`
		});
	}

	const sale: Sale = {
		id: t._id,
		number: `HC-${t._id.slice(-8).toUpperCase()}`,
		paidAt: t.createdAt,
		customer,
		lines,
		payments: [
			{
				id: t.chargeId ?? t._id,
				paidAt: t.createdAt,
				amountCents: charged,
				method: paymentMethodLabel(t),
				reference: t.chargeId ?? null
			}
		],
		note: str(t.entitySourceName) ?? null
	};
	return { ...result(sale), ...(asTyped ? { vatNumberAsTyped: asTyped } : {}) };
}

/**
 * Fetches the transactions for a period with their orders and contacts (each fetched once) and
 * maps them. Read-only. Failed and pending attempts come back with `not-succeeded`; transactions
 * for which `skip` returns true are left out without fetching anything.
 */
export async function collectHeyClientsSales(
	client: {
		listTransactions(p?: { startAt?: string; endAt?: string }): Promise<HcTransaction[]>;
		getOrder(id: string): Promise<HcOrder>;
		getContact(id: string): Promise<HcContact>;
	},
	period: { startAt: string; endAt?: string },
	options?: Partial<HeyClientsSaleOptions> & {
		/** Leave a transaction out entirely (e.g. already sent and not changed since). */
		skip?: (t: HcTransaction) => boolean;
	}
): Promise<HcSaleResult[]> {
	const transactions = (await client.listTransactions(period)).filter((t) => !options?.skip?.(t));
	const orders = new Map<string, Promise<HcOrder | null>>();
	const contacts = new Map<string, Promise<HcContact | null>>();
	const out: HcSaleResult[] = [];
	for (const t of transactions) {
		if (transactionStatus(t) !== 'succeeded') {
			out.push(transactionToSale({ transaction: t, order: null }, options));
			continue;
		}
		const orderId = t.entityType === 'order' ? t.entityId : undefined;
		if (orderId && !orders.has(orderId)) orders.set(orderId, client.getOrder(orderId));
		if (t.contactId && !contacts.has(t.contactId)) {
			contacts.set(
				t.contactId,
				client.getContact(t.contactId).catch(() => null)
			);
		}
		const order = orderId ? await orders.get(orderId)! : null;
		const contact = t.contactId ? await contacts.get(t.contactId)! : null;
		out.push(transactionToSale({ transaction: t, order, contact }, options));
	}
	return out;
}

/**
 * Integer codes Scrada uses on receipt lines and payments. The API documentation does not list
 * their allowed values; its example payload simply uses 1 everywhere. Everything that needs a
 * code goes through this one object, so the confirmed values are a one-file change.
 *
 * TODO before go-live: ask Scrada (info@scrada.be) for the real values, at least:
 * - vatType for 21% (standard) and for 0% intra-community reverse charge ("btw verlegd")
 * - itemType for a normal sale, unitType for "piece", payment `type`
 * - paymentMethodType for card / Bancontact / iDEAL (payments run through Stripe)
 * - vatType for OSS rates, if Femke uses OSS (Scrada: Settings > OSS has OSS Goods / Services / Import)
 */

export interface VatContext {
	/** e.g. 21 or 0. */
	percentage: number;
	/** 0% because an EU business outside Belgium gave a VAT number. */
	reverseCharge: boolean;
}

export interface ScradaCodes {
	unitType: number;
	itemType: number;
	paymentType: number;
	vatType: (vat: VatContext) => number;
	paymentMethodType: (methodName: string) => number;
}

/** Values copied from the documentation's example payload. Not confirmed by Scrada. */
export const UNCONFIRMED_CODES: ScradaCodes = {
	unitType: 1,
	itemType: 1,
	paymentType: 1,
	vatType: () => 1,
	paymentMethodType: () => 1
};

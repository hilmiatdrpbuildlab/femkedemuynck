/**
 * Masks personal data in HeyClients payloads so real samples can be shared with the team and
 * used as test fixtures. Keeps structure, ids' shape, amounts, currencies, countries, VAT rates
 * and statuses; replaces names (also the *LowerCase copies), e-mails, phones, addresses, IPs,
 * card details (last4, expiry, authorisation code, receipt links) and free-text custom values.
 * VAT numbers keep their country prefix and length (BE0123456789 → BE9999999999), so we can
 * still see where the VAT number lives.
 */

const PERSONAL_KEY =
	/(^|_)(name|firstname|lastname|first_name|last_name|fullname|full_name|email|phone|address|address1|address2|street|city|postal|postalcode|postal_code|zip|zipcode|state|ip|ipaddress|ip_address|line1|line2|fingerprint|dateofbirth|dob|website|companyname|company_name|contactname|contactemail|business_name|businessname)($|_)|name_lower_case|email_lower_case|lowercase$/i;

/** Card and payment details: removed whatever their type (exp_month is a number). */
const CARD_KEY =
	/^(last4|exp_month|exp_year|authorization_code|network_transaction_id|iin|fingerprint|receipt_url|receipt_email|receipt_number|mandate|wallet|three_d_secure)$/i;

const KEEP_KEY =
	/^(country|countrycode|country_code|currency|status|type|subtype|altType|entityType|entitySourceType|entitySourceSubType|paymentProviderType|brand|productType|priceType|interval)$/i;

/** Digits → 9, letters after the first two → X. Keeps a VAT number's prefix and length. */
export function maskShape(value: string): string {
	return value.replace(/\d/g, '9').replace(/(?<=^.{2}.*)[A-Za-z]/g, 'X');
}

function isCustomFieldList(key: string): boolean {
	return /^custom_?fields?$/i.test(key);
}

export function anonymise(value: unknown, key = ''): unknown {
	if (Array.isArray(value)) {
		if (isCustomFieldList(key)) {
			return value.map((f) =>
				f && typeof f === 'object'
					? {
							...(f as Record<string, unknown>),
							value:
								typeof (f as { value?: unknown }).value === 'string'
									? maskShape((f as { value: string }).value)
									: (f as { value?: unknown }).value
						}
					: f
			);
		}
		return value.map((v) => anonymise(v, key));
	}
	if (value && typeof value === 'object') {
		const out: Record<string, unknown> = {};
		for (const [k, v] of Object.entries(value))
			out[k] = CARD_KEY.test(k) && v !== null ? '[redacted]' : anonymise(v, k);
		return out;
	}
	if (typeof value === 'string' && !KEEP_KEY.test(key)) {
		if (/vat|tax_?id|btw|ondernemings/i.test(key)) return maskShape(value);
		if (PERSONAL_KEY.test(key)) return '[redacted]';
		if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) return '[redacted-email]';
	}
	return value;
}

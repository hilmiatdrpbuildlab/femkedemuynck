/**
 * Valibot schemas shared by forms, API and CMS. Error copy is written softly,
 * in the brand voice: "Dit e-mailadres lijkt niet te kloppen."
 */
import * as v from 'valibot';

const email = v.pipe(
	v.string(),
	v.trim(),
	v.toLowerCase(),
	v.nonEmpty('Vul je e-mailadres in.'),
	v.email('Dit e-mailadres lijkt niet te kloppen.')
);
const name = v.pipe(v.string(), v.trim(), v.nonEmpty('Vul je naam in.'), v.maxLength(120, 'Dat is een erg lange naam.'));

export const newsletterSchema = v.object({ email });

export const contactSchema = v.object({
	name,
	email,
	topic: v.picklist(['Academy', 'Coaching', 'Samenwerking', 'Iets anders'], 'Kies een onderwerp.'),
	message: v.pipe(v.string(), v.trim(), v.minLength(10, 'Vertel me iets meer, een paar zinnen is genoeg.'), v.maxLength(4000))
});

export const loginSchema = v.object({
	email,
	password: v.pipe(v.string(), v.nonEmpty('Vul je wachtwoord in.'))
});

const EU = ['BE', 'NL', 'LU', 'FR', 'DE', 'AT', 'IE', 'ES', 'IT', 'PT', 'DK', 'SE', 'FI'] as const;
export const countries: Array<{ value: string; label: string }> = [
	{ value: 'BE', label: 'België' },
	{ value: 'NL', label: 'Nederland' },
	{ value: 'LU', label: 'Luxemburg' },
	{ value: 'FR', label: 'Frankrijk' },
	{ value: 'DE', label: 'Duitsland' },
	{ value: 'AT', label: 'Oostenrijk' },
	{ value: 'IE', label: 'Ierland' },
	{ value: 'ES', label: 'Spanje' },
	{ value: 'IT', label: 'Italië' },
	{ value: 'PT', label: 'Portugal' },
	{ value: 'DK', label: 'Denemarken' },
	{ value: 'SE', label: 'Zweden' },
	{ value: 'FI', label: 'Finland' }
];

export const checkoutSchema = v.pipe(
	v.object({
		plan: v.pipe(v.string(), v.nonEmpty('Kies een betaalplan.')),
		name,
		email,
		password: v.optional(v.string()),
		billingCountry: v.picklist(EU, 'Kies je land.'),
		isBusiness: v.optional(v.boolean(), false),
		companyName: v.optional(v.pipe(v.string(), v.trim())),
		vatNumber: v.optional(
			v.pipe(
				v.string(),
				v.trim(),
				v.toUpperCase(),
				v.transform((s) => s.replace(/[\s.]/g, '')),
				v.check((s) => s === '' || /^[A-Z]{2}[0-9A-Z]{8,12}$/.test(s), 'Dit btw-nummer lijkt niet te kloppen, bijv. BE0123456789.')
			)
		),
		terms: v.literal(true, 'Lees en aanvaard de voorwaarden om verder te gaan.'),
		waiver: v.literal(true, 'Bevestig dat je meteen toegang wil, zodat je kan starten.')
	}),
	v.forward(
		v.check((d) => !d.isBusiness || !!d.companyName, 'Vul de naam van je bedrijf in.'),
		['companyName']
	)
);

export type FieldErrors = Record<string, string>;

/** Flatten Valibot issues to { field: first message }. */
export function fieldErrors(issues: v.BaseIssue<unknown>[]): FieldErrors {
	const out: FieldErrors = {};
	for (const issue of issues) {
		const key = issue.path?.map((p) => String(p.key)).join('.') || '_';
		out[key] ??= issue.message;
	}
	return out;
}

export { v };

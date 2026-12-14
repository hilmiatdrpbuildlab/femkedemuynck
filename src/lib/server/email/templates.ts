/**
 * Transactional e-mail templates (Dutch). In production these live as Brevo templates;
 * here they render to HTML locally. E-mail clients don't support CSS variables or
 * web fonts reliably, so brand colours are inlined and fonts fall back gracefully.
 */
import { escapeHtml } from '$lib/utils/inline';

const C = {
	paper: '#FBF7EB',
	ivoire: '#EDE6CE',
	bordeaux: '#6E1E2A',
	espresso: '#1F1612'
};
const serif = "'Cormorant Garamond', Georgia, serif";
const sans = "'DM Sans', Helvetica, Arial, sans-serif";

export interface Rendered {
	subject: string;
	html: string;
}

function layout(opts: { eyebrow: string; title: string; body: string; button?: { label: string; href: string }; footnote?: string }): string {
	const button = opts.button
		? `<p style="margin:32px 0 8px"><a href="${escapeHtml(opts.button.href)}" style="display:inline-block;background:${C.bordeaux};color:${C.ivoire};font-family:${sans};font-size:12px;letter-spacing:0.22em;text-transform:uppercase;text-decoration:none;padding:16px 32px">${escapeHtml(opts.button.label)}</a></p>`
		: '';
	return `<!doctype html><html lang="nl"><body style="margin:0;background:${C.paper};color:${C.espresso}">
<div style="max-width:560px;margin:0 auto;padding:40px 28px;font-family:${sans};font-size:15px;line-height:1.65">
	<p style="text-align:center;font-family:${serif};font-style:italic;font-size:26px;color:${C.bordeaux};margin:0">Femke De Muynck</p>
	<p style="text-align:center;font-size:10px;letter-spacing:0.3em;text-transform:uppercase;color:${C.bordeaux};margin:6px 0 32px">— Content creator &amp; UGC expert —</p>
	<div style="border-top:1px solid ${C.bordeaux};padding-top:28px">
		<p style="font-size:11px;letter-spacing:0.28em;text-transform:uppercase;color:${C.bordeaux};margin:0 0 12px">${escapeHtml(opts.eyebrow)}</p>
		<h1 style="font-family:${serif};font-style:italic;font-weight:300;font-size:34px;line-height:1.05;color:${C.bordeaux};margin:0 0 20px">${escapeHtml(opts.title)}</h1>
		${opts.body}
		${button}
	</div>
	<p style="margin-top:40px;border-top:1px solid ${C.ivoire};padding-top:16px;font-size:11px;color:${C.espresso};opacity:.7">${opts.footnote ?? 'FDM Collective BV · Evergem, België · ugc@byfxm.com'}</p>
</div></body></html>`;
}

const p = (t: string) => `<p style="margin:0 0 14px">${t}</p>`;
const row = (label: string, value: string, strong = false) =>
	`<tr><td style="padding:8px 0;border-bottom:1px solid ${C.ivoire}">${escapeHtml(label)}</td><td style="padding:8px 0;border-bottom:1px solid ${C.ivoire};text-align:right;${strong ? `font-family:${serif};font-style:italic;font-size:20px;color:${C.bordeaux}` : ''}">${escapeHtml(value)}</td></tr>`;
const table = (rows: string) => `<table style="width:100%;border-collapse:collapse;margin:16px 0;font-variant-numeric:tabular-nums">${rows}</table>`;

export type TemplateData = Record<string, string>;

export const templates: Record<string, { label: string; render: (d: TemplateData) => Rendered }> = {
	'order-confirmation': {
		label: 'Orderbevestiging',
		render: (d) => ({
			subject: `Je inschrijving voor ${d.product} is bevestigd`,
			html: layout({
				eyebrow: `Bestelling ${d.orderNumber}`,
				title: 'Welkom, je bent binnen.',
				body:
					p(`Dag ${escapeHtml(d.name)}, dank je voor je vertrouwen. Je betaling is goed ontvangen.`) +
					table(row('Cursus', d.product) + row('Betaalplan', d.plan) + row('Deze betaling', d.amount) + row('Totaal van je plan', d.total, true)) +
					p('Je factuur vind je in je account. Neem gerust je tijd om te beginnen.')
			})
		})
	},
	welcome: {
		label: 'Welkom + inloglink',
		render: (d) => ({
			subject: 'Je leeromgeving staat klaar',
			html: layout({
				eyebrow: 'The Paid Creator Academy',
				title: 'Begin waar je bent.',
				body:
					p(`Dag ${escapeHtml(d.name)}, je leeromgeving staat klaar. Je logt in met <strong>${escapeHtml(d.email)}</strong> en het wachtwoord dat je koos.`) +
					p('Module I duurt ongeveer een uur. Er is geen haast: alles blijft levenslang beschikbaar.'),
				button: { label: 'Naar mijn cursus', href: d.loginUrl }
			})
		})
	},
	invoice: {
		label: 'Factuur',
		render: (d) => ({
			subject: `Factuur ${d.invoiceNumber}`,
			html: layout({
				eyebrow: `Factuur ${d.invoiceNumber}`,
				title: 'Je factuur.',
				body:
					table(row('Bedrag excl. btw', d.net) + row(`Btw ${d.vatRate}`, d.vat) + row('Totaal', d.gross, true)) +
					p('Je kan de factuur altijd downloaden of afdrukken vanuit je account.'),
				button: { label: 'Bekijk de factuur', href: d.invoiceUrl }
			})
		})
	},
	'instalment-reminder': {
		label: 'Herinnering termijn',
		render: (d) => ({
			subject: 'Een vriendelijke herinnering over je termijn',
			html: layout({
				eyebrow: 'Betaling',
				title: 'Even een herinnering.',
				body:
					p(`Dag ${escapeHtml(d.name)}, termijn ${escapeHtml(d.sequence)} van je betaalplan (${escapeHtml(d.amount)}) kon niet worden geïnd.`) +
					p(`Geen zorgen: je toegang blijft actief tot ${escapeHtml(d.graceUntil)}. Werk je betaalgegevens rustig bij wanneer het je past.`)
			})
		})
	},
	'payment-failed': {
		label: 'Betaling mislukt',
		render: (d) => ({
			subject: 'Je betaling is niet gelukt',
			html: layout({
				eyebrow: 'Betaling',
				title: 'Dat lukte niet helemaal.',
				body: p(`Dag ${escapeHtml(d.name)}, je betaling voor ${escapeHtml(d.product)} is niet gelukt. Er is niets aangerekend. Je kan het opnieuw proberen wanneer je wil.`),
				button: { label: 'Opnieuw proberen', href: d.retryUrl }
			})
		})
	},
	refund: {
		label: 'Terugbetaling',
		render: (d) => ({
			subject: 'Je terugbetaling is onderweg',
			html: layout({
				eyebrow: `Bestelling ${d.orderNumber}`,
				title: 'Je terugbetaling is onderweg.',
				body:
					p(`Dag ${escapeHtml(d.name)}, we hebben ${escapeHtml(d.amount)} terugbetaald. Afhankelijk van je bank zie je het binnen enkele werkdagen op je rekening.`) +
					p('Je toegang tot de cursus is afgesloten. Dank je dat je het wilde proberen.')
			})
		})
	},
	'newsletter-confirm': {
		label: 'Brieven: bevestig inschrijving',
		render: (d) => ({
			subject: 'Bevestig je inschrijving voor de brieven',
			html: layout({
				eyebrow: 'Brieven',
				title: 'Nog één klik.',
				body: p('Bevestig dat je de wekelijkse brief wil ontvangen. Heb je je niet ingeschreven? Dan hoef je niets te doen.'),
				button: { label: 'Bevestig mijn inschrijving', href: d.confirmUrl }
			})
		})
	},
	'contact-received': {
		label: 'Contact: ontvangen',
		render: (d) => ({
			subject: 'Je bericht is goed aangekomen',
			html: layout({
				eyebrow: 'Contact',
				title: 'Dank je voor je bericht.',
				body: p(`Dag ${escapeHtml(d.name)}, ik lees elk bericht zelf. Je hoort van mij binnen drie werkdagen.`)
			})
		})
	}
};

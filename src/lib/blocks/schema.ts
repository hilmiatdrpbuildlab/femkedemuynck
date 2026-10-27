/**
 * Block schemas: one definition drives the CMS editor form, server-side validation
 * and the defaults for a new block. The public renderer maps the same `type` to a
 * component in ./registry.ts, so the CMS preview is always the real thing.
 *
 * Text fields of kind 'rich' accept the brand-safe inline grammar (see utils/inline.ts):
 * *italic* and [link](/url). No colour, no font size: the design system decides those.
 */
import { creatorSchemas } from './schema-creator';

// 'image' holds a media-library id or a full URL (e.g. a logo hosted elsewhere).
export type FieldKind = 'text' | 'textarea' | 'rich' | 'heading' | 'select' | 'boolean' | 'media' | 'image' | 'strings' | 'list';

export interface Field {
	key: string;
	label: string;
	kind: FieldKind;
	hint?: string;
	required?: boolean;
	options?: Array<{ value: string; label: string }>;
	fields?: Field[]; // for 'list'
	itemLabel?: string; // for 'list'
}

export type BlockGroup = 'Editoriaal' | 'Academy' | 'Overzicht' | 'Creator';

export interface BlockSchema {
	type: string;
	label: string;
	group: BlockGroup;
	description: string;
	fields: Field[];
	defaults: Record<string, unknown>;
	/** How many Allura (script) moments this block contributes. Max MAX_SCRIPT_MOMENTS per page. */
	scriptMoments?: (props: Record<string, unknown>) => number;
}

const surface: Field = {
	key: 'surface',
	label: 'Achtergrond',
	kind: 'select',
	options: [
		{ value: 'paper', label: 'Paper (standaard)' },
		{ value: 'hemel', label: 'Hemel (rustpunt)' },
		{ value: 'ivoire', label: 'Ivoire (warmte)' },
		{ value: 'bordeaux', label: 'Bordeaux (één keer per pagina)' }
	],
	hint: 'Ritme: Paper → Hemel → Paper → Bordeaux (één keer) → Ivoire → Paper.'
};

const headingHint = 'Zet één woord tussen *sterretjes* om het romein te zetten, zoals in het merkboek.';

const baseSchemas: BlockSchema[] = [
	/* ---------------- Editoriaal ---------------- */
	{
		type: 'hero',
		label: 'Hero',
		group: 'Editoriaal',
		description: 'Openingsbeeld: italic kop, één knop, portret in een Hemel-gestreept kader.',
		fields: [
			{ key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
			{ key: 'title', label: 'Titel', kind: 'heading', required: true, hint: headingHint },
			{ key: 'scriptWord', label: 'Handgeschreven woord (Allura)', kind: 'text', hint: 'Optioneel, één woord. Telt als het Allura-moment van de pagina.' },
			{ key: 'scriptTail', label: 'Na het handgeschreven woord', kind: 'heading' },
			{ key: 'lede', label: 'Intro', kind: 'rich' },
			{ key: 'primaryLabel', label: 'Hoofdknop', kind: 'text' },
			{ key: 'primaryHref', label: 'Hoofdknop link', kind: 'text' },
			{ key: 'secondaryLabel', label: 'Tweede knop', kind: 'text' },
			{ key: 'secondaryHref', label: 'Tweede knop link', kind: 'text' },
			{ key: 'portraitMediaId', label: 'Portret', kind: 'media' },
			{ key: 'portraitLabel', label: 'Label portretkader', kind: 'text' },
			{ key: 'stamp', label: 'Toon stempel', kind: 'boolean' }
		],
		defaults: {
			eyebrow: 'Maison Bordeaux · 2026',
			title: 'Een leven met *tempo*.',
			scriptWord: '',
			scriptTail: '',
			lede: 'Begin waar je bent. De rest komt vanzelf.',
			primaryLabel: 'Begin hier',
			primaryHref: '/academy',
			secondaryLabel: '',
			secondaryHref: '',
			portraitMediaId: '',
			portraitLabel: 'Portret · 4:5',
			stamp: true
		},
		scriptMoments: (p) => (p.scriptWord ? 1 : 0)
	},
	{
		type: 'section-header',
		label: 'Sectiekop',
		group: 'Editoriaal',
		description: 'De metronoom van de pagina: § numeraal of eyebrow, italic H2, epigraaf, hairline.',
		fields: [
			{ key: 'mark', label: 'Sectie-teken', kind: 'text', hint: 'Bijv. § 03' },
			{ key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
			{ key: 'title', label: 'Titel', kind: 'heading', required: true, hint: headingHint },
			{ key: 'epigraph', label: 'Epigraaf', kind: 'rich' },
			surface
		],
		defaults: { mark: '§ 01', eyebrow: '', title: 'Een nieuwe *sectie*.', epigraph: '', surface: 'paper' }
	},
	{
		type: 'prose',
		label: 'Tekst',
		group: 'Editoriaal',
		description: 'Lopende tekst op leesbreedte, optioneel met een cursieve initiaal.',
		fields: [
			{ key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
			{ key: 'title', label: 'Titel', kind: 'heading', hint: headingHint },
			{ key: 'body', label: 'Tekst', kind: 'rich', required: true, hint: 'Lege regel = nieuwe alinea. *italic* en [link](/pad).' },
			{ key: 'dropCap', label: 'Cursieve initiaal (één per hoofdstuk)', kind: 'boolean' },
			{
				key: 'align',
				label: 'Uitlijning',
				kind: 'select',
				options: [
					{ value: 'offset', label: 'Editorial (verschoven)' },
					{ value: 'center', label: 'Gecentreerd' }
				]
			},
			surface
		],
		defaults: { eyebrow: '', title: '', body: 'Schrijf hier je tekst.', dropCap: false, align: 'offset', surface: 'paper' }
	},
	{
		type: 'quote',
		label: 'Citaat',
		group: 'Editoriaal',
		description: 'Groot italic citaat, op Bordeaux of Ivoire.',
		fields: [
			{ key: 'quote', label: 'Citaat', kind: 'heading', required: true, hint: headingHint },
			{ key: 'attribution', label: 'Naam', kind: 'text' },
			{ key: 'label', label: 'Eyebrow onderaan', kind: 'text' },
			{
				key: 'surface',
				label: 'Achtergrond',
				kind: 'select',
				options: [
					{ value: 'bordeaux', label: 'Bordeaux' },
					{ value: 'ivoire', label: 'Ivoire' },
					{ value: 'paper', label: 'Paper' }
				]
			}
		],
		defaults: { quote: 'Wat als de weg geen *haast* heeft?', attribution: 'Femke', label: '', surface: 'bordeaux' }
	},
	{
		type: 'chapters',
		label: 'Hoofdstukken',
		group: 'Editoriaal',
		description: 'Genummerde gedachten in twee kolommen, elk onder een bordeaux hairline.',
		fields: [
			{ key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
			{ key: 'title', label: 'Titel', kind: 'heading', hint: headingHint },
			{
				key: 'items',
				label: 'Hoofdstukken',
				kind: 'list',
				itemLabel: 'hoofdstuk',
				fields: [
					{ key: 'title', label: 'Titel', kind: 'heading', required: true },
					{ key: 'body', label: 'Tekst', kind: 'rich' }
				]
			},
			surface
		],
		defaults: { eyebrow: '', title: '', items: [{ title: 'Zacht, niet zwak.', body: '' }], surface: 'paper' }
	},
	{
		type: 'callout',
		label: 'Ivoire kader',
		group: 'Editoriaal',
		description: 'Een warme notitie met één stille link.',
		fields: [
			{ key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
			{ key: 'title', label: 'Titel', kind: 'heading' },
			{ key: 'body', label: 'Tekst', kind: 'rich' },
			{ key: 'linkLabel', label: 'Link tekst', kind: 'text' },
			{ key: 'linkHref', label: 'Link', kind: 'text' }
		],
		defaults: { eyebrow: 'Notitie', title: '', body: '', linkLabel: '', linkHref: '' }
	},
	{
		type: 'cta',
		label: 'Uitnodiging',
		group: 'Editoriaal',
		description: 'Een rustige uitnodiging met één knop. Op Bordeaux wordt de knop een Ivoire omlijning.',
		fields: [
			{ key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
			{ key: 'title', label: 'Titel', kind: 'heading', required: true, hint: headingHint },
			{ key: 'body', label: 'Tekst', kind: 'rich' },
			{ key: 'label', label: 'Knop', kind: 'text' },
			{ key: 'href', label: 'Link', kind: 'text' },
			{
				key: 'logo',
				label: 'Logo',
				kind: 'select',
				options: [
					{ value: 'none', label: 'Geen' },
					{ value: 'pca', label: 'The Paid Creator Academy' }
				]
			},
			surface
		],
		defaults: { eyebrow: '', title: 'Begin waar je *bent*.', body: '', label: 'Begin hier', href: '/academy', logo: 'none', surface: 'hemel' }
	},
	{
		type: 'divider',
		label: 'Scheiding',
		group: 'Editoriaal',
		description: 'Hairline, ruit-ornament, sectie-teken of dubbele lijn.',
		fields: [
			{
				key: 'variant',
				label: 'Variant',
				kind: 'select',
				options: [
					{ value: 'ornament', label: 'Ruit-ornament' },
					{ value: 'rule', label: 'Hairline' },
					{ value: 'mark', label: 'Sectie-teken' },
					{ value: 'double', label: 'Dubbele lijn' }
				]
			},
			{ key: 'mark', label: 'Teken', kind: 'text' }
		],
		defaults: { variant: 'ornament', mark: '§' }
	},
	{
		type: 'image',
		label: 'Beeld',
		group: 'Editoriaal',
		description: 'Eén beeld in een hairline- of gestreept kader, met bijschrift.',
		fields: [
			{ key: 'mediaId', label: 'Beeld', kind: 'media' },
			{ key: 'caption', label: 'Bijschrift', kind: 'text' },
			{
				key: 'frame',
				label: 'Kader',
				kind: 'select',
				options: [
					{ value: 'hairline', label: 'Hairline' },
					{ value: 'stripes', label: 'Hemel-strepen' }
				]
			}
		],
		defaults: { mediaId: '', caption: '', frame: 'hairline' }
	},
	{
		type: 'signature',
		label: 'Handtekening',
		group: 'Editoriaal',
		description: 'Afsluiting met Allura. Maximaal één per pagina.',
		fields: [
			{ key: 'closing', label: 'Afsluiting', kind: 'text' },
			{ key: 'name', label: 'Naam', kind: 'text', required: true }
		],
		defaults: { closing: 'Met warme groet,', name: 'Femke' },
		scriptMoments: () => 1
	},
	{
		type: 'newsletter',
		label: 'Brieven-inschrijving',
		group: 'Editoriaal',
		description: 'Eén veld, inline. Nooit een pop-up.',
		fields: [
			{ key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
			{ key: 'title', label: 'Titel', kind: 'heading' },
			{ key: 'body', label: 'Tekst', kind: 'rich' }
		],
		defaults: { eyebrow: 'Brieven', title: 'Eens per week. Soms een brief, soms een *stilte*.', body: '' }
	},
	/* ---------------- Overzicht ---------------- */
	{
		type: 'cards',
		label: 'Kaarten',
		group: 'Overzicht',
		description: 'Raster van brieven, gidsen of eigen kaarten. Geen sterren, geen schaduw.',
		fields: [
			{ key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
			{ key: 'title', label: 'Titel', kind: 'heading', hint: headingHint },
			{
				key: 'source',
				label: 'Bron',
				kind: 'select',
				options: [
					{ value: 'brieven', label: 'Laatste brieven' },
					{ value: 'gidsen', label: 'Gidsen & e-books' },
					{ value: 'manual', label: 'Eigen kaarten' }
				]
			},
			{
				key: 'items',
				label: 'Eigen kaarten',
				kind: 'list',
				itemLabel: 'kaart',
				fields: [
					{ key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
					{ key: 'title', label: 'Titel', kind: 'heading', required: true },
					{ key: 'body', label: 'Tekst', kind: 'rich' },
					{ key: 'href', label: 'Link', kind: 'text' }
				]
			},
			{ key: 'linkLabel', label: 'Link onder raster', kind: 'text' },
			{ key: 'linkHref', label: 'Link', kind: 'text' },
			surface
		],
		defaults: { eyebrow: '', title: '', source: 'brieven', items: [], linkLabel: '', linkHref: '', surface: 'paper' }
	},
	/* ---------------- Academy ---------------- */
	{
		type: 'course-hero',
		label: 'Cursus-hero',
		group: 'Academy',
		description: 'Belofte + één actie. Geen autoplay.',
		fields: [
			{ key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
			{ key: 'title', label: 'Titel', kind: 'heading', required: true, hint: headingHint },
			{ key: 'epigraph', label: 'Epigraaf', kind: 'rich' },
			{ key: 'primaryLabel', label: 'Knop', kind: 'text' },
			{ key: 'primaryHref', label: 'Knop link', kind: 'text' },
			{ key: 'note', label: 'Kleine noot onder de knop', kind: 'text' },
			{ key: 'proof', label: 'Bewijsregel (italic cijfer)', kind: 'text', hint: 'Bijv. 100+ merksamenwerkingen' },
			{ key: 'portraitMediaId', label: 'Portret', kind: 'media' }
		],
		defaults: {
			eyebrow: 'The Paid Creator Academy',
			title: 'Van posten naar *betaald* worden.',
			epigraph: '',
			primaryLabel: 'Bekijk de modules',
			primaryHref: '#curriculum',
			note: '',
			proof: '100+ merksamenwerkingen',
			portraitMediaId: ''
		}
	},
	{
		type: 'fit-list',
		label: 'Is dit voor jou?',
		group: 'Academy',
		description: 'Twee kolommen gescheiden door een hairline: ◆ wel, ◇ niet. Eerlijk.',
		fields: [
			{ key: 'mark', label: 'Sectie-teken', kind: 'text' },
			{ key: 'title', label: 'Titel', kind: 'heading', hint: headingHint },
			{ key: 'epigraph', label: 'Epigraaf', kind: 'rich' },
			{ key: 'yesTitle', label: 'Titel “wel”', kind: 'text' },
			{ key: 'yes', label: 'Wel voor jou', kind: 'strings' },
			{ key: 'noTitle', label: 'Titel “niet”', kind: 'text' },
			{ key: 'no', label: 'Niet voor jou', kind: 'strings' },
			surface
		],
		defaults: { mark: '§ 02', title: 'Is dit voor *jou*?', epigraph: '', yesTitle: 'Dit is voor jou als', yes: [], noTitle: 'Dit is niet voor jou als', no: [], surface: 'paper' }
	},
	{
		type: 'system-steps',
		label: 'Het systeem',
		group: 'Academy',
		description: 'Grote italic cijfers als hoofdstukmarkers, tekst ernaast.',
		fields: [
			{ key: 'mark', label: 'Sectie-teken', kind: 'text' },
			{ key: 'title', label: 'Titel', kind: 'heading', hint: headingHint },
			{ key: 'epigraph', label: 'Epigraaf', kind: 'rich' },
			{
				key: 'steps',
				label: 'Stappen',
				kind: 'list',
				itemLabel: 'stap',
				fields: [
					{ key: 'title', label: 'Titel', kind: 'heading', required: true },
					{ key: 'body', label: 'Tekst', kind: 'rich' }
				]
			},
			surface
		],
		defaults: { mark: '§ 03', title: 'Het *systeem*.', epigraph: '', steps: [], surface: 'hemel' }
	},
	{
		type: 'curriculum',
		label: 'Curriculum',
		group: 'Academy',
		description: 'Leest de modules en lessen live uit de cursusbouwer. Module I staat open.',
		fields: [
			{ key: 'mark', label: 'Sectie-teken', kind: 'text' },
			{ key: 'title', label: 'Titel', kind: 'heading', hint: headingHint },
			{ key: 'epigraph', label: 'Epigraaf', kind: 'rich' }
		],
		defaults: { mark: '§ 04', title: 'Zeven *modules*.', epigraph: '' }
	},
	{
		type: 'offer',
		label: 'Aanbod',
		group: 'Academy',
		description: 'Ivoire op Bordeaux. Inbegrepen, prijs, betaalplan met totaal. Eén volle Bordeaux-sectie per pagina.',
		fields: [
			{ key: 'mark', label: 'Sectie-teken', kind: 'text' },
			{ key: 'title', label: 'Titel', kind: 'heading', hint: headingHint },
			{ key: 'epigraph', label: 'Epigraaf', kind: 'rich' },
			{
				key: 'inclusions',
				label: 'Inbegrepen',
				kind: 'list',
				itemLabel: 'onderdeel',
				fields: [
					{ key: 'label', label: 'Onderdeel', kind: 'text', required: true },
					{ key: 'value', label: 'Waarde (stil, optioneel)', kind: 'text' }
				]
			},
			{ key: 'buttonLabel', label: 'Knop', kind: 'text' },
			{ key: 'guarantee', label: 'Garantie', kind: 'rich' }
		],
		defaults: { mark: '§ 05', title: 'Het *aanbod*.', epigraph: '', inclusions: [], buttonLabel: 'Schrijf je in', guarantee: '' }
	},
	{
		type: 'testimonials',
		label: 'Getuigenissen',
		group: 'Academy',
		description: 'Een stille stapel van drie citaten. Geen carrousel, geen sterren.',
		fields: [
			{ key: 'mark', label: 'Sectie-teken', kind: 'text' },
			{ key: 'title', label: 'Titel', kind: 'heading', hint: headingHint },
			{
				key: 'items',
				label: 'Citaten',
				kind: 'list',
				itemLabel: 'citaat',
				fields: [
					{ key: 'quote', label: 'Citaat', kind: 'textarea', required: true },
					{ key: 'name', label: 'Naam', kind: 'text', required: true },
					{ key: 'role', label: 'Context', kind: 'text' }
				]
			},
			surface
		],
		defaults: { mark: '§ 06', title: 'In hun *woorden*.', items: [], surface: 'ivoire' }
	},
	{
		type: 'author-note',
		label: 'Over mij',
		group: 'Academy',
		description: 'Foto, drie korte alinea’s en de Allura-handtekening (het Allura-moment van de pagina).',
		fields: [
			{ key: 'mark', label: 'Sectie-teken', kind: 'text' },
			{ key: 'title', label: 'Titel', kind: 'heading', hint: headingHint },
			{ key: 'body', label: 'Tekst', kind: 'rich' },
			{ key: 'signature', label: 'Handtekening', kind: 'text', hint: 'Leeg laten als de pagina al een Allura-moment heeft.' },
			{ key: 'portraitMediaId', label: 'Portret', kind: 'media' },
			surface
		],
		defaults: { mark: '§ 07', title: 'Over *mij*.', body: '', signature: 'Femke', portraitMediaId: '', surface: 'paper' },
		scriptMoments: (p) => (p.signature ? 1 : 0)
	},
	{
		type: 'brand-strip',
		label: 'Merkenstrook',
		group: 'Academy',
		description: 'Logo’s in één kleur Espresso op 55%, royale ruimte, geen carrousel.',
		fields: [
			{ key: 'label', label: 'Titel (eyebrow)', kind: 'text', hint: 'Bijv. Merken waarmee ik samenwerkte' },
			{
				key: 'logos',
				label: 'Logo’s',
				kind: 'list',
				itemLabel: 'logo',
				fields: [
					{ key: 'name', label: 'Merk', kind: 'text', required: true },
					{ key: 'mediaId', label: 'Logo (png of svg)', kind: 'media' }
				]
			},
			{ key: 'brands', label: 'Merken zonder logo (namen)', kind: 'strings', hint: 'Eén per regel. Wordt in DM Sans caps gezet.' },
			surface
		],
		defaults: { label: 'Merken waarmee ik samenwerkte', logos: [], brands: [], surface: 'paper' }
	},
	{
		type: 'faq',
		label: 'Veelgestelde vragen',
		group: 'Academy',
		description: 'Accordeon met hairlines. Antwoorden op leesbreedte.',
		fields: [
			{ key: 'mark', label: 'Sectie-teken', kind: 'text' },
			{ key: 'title', label: 'Titel', kind: 'heading', hint: headingHint },
			{
				key: 'items',
				label: 'Vragen',
				kind: 'list',
				itemLabel: 'vraag',
				fields: [
					{ key: 'q', label: 'Vraag', kind: 'text', required: true },
					{ key: 'a', label: 'Antwoord', kind: 'rich', required: true }
				]
			},
			{ key: 'ctaLabel', label: 'Knop na de vragen', kind: 'text', hint: 'Tweede (van drie) actiepunt op de verkooppagina.' },
			{ key: 'ctaHref', label: 'Knop link', kind: 'text' },
			surface
		],
		defaults: { mark: '§ 08', title: 'Vragen, *rustig* beantwoord.', items: [], ctaLabel: '', ctaHref: '', surface: 'paper' }
	}
];

export const blockSchemas: BlockSchema[] = [...baseSchemas, ...creatorSchemas];

export const schemaByType: Record<string, BlockSchema> = Object.fromEntries(blockSchemas.map((s) => [s.type, s]));

/**
 * Allura is a moment, not a style. The brand book allowed one per page; Femke's own 2026 pages
 * use a tagline word, a greeting and a label, so the editor now warns above three.
 */
export const MAX_SCRIPT_MOMENTS = 3;

export function scriptMomentCount(blocks: Array<{ type: string; props: Record<string, unknown> }>): number {
	return blocks.reduce((n, b) => n + (schemaByType[b.type]?.scriptMoments?.(b.props) ?? 0), 0);
}

export function bordeauxSurfaceCount(blocks: Array<{ type: string; props: Record<string, unknown> }>): number {
	return blocks.filter((b) => b.type === 'offer' || b.props.surface === 'bordeaux').length;
}

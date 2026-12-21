/**
 * Creator blocks: the sections of Femke's UGC portfolio and media kit (byfxm.com/ugc, /socials),
 * rebuilt as CMS blocks in the Maison Bordeaux system. Pills, rounded colour cards, arches,
 * polaroids and phone frames; videos and logos can live in the media library or on a URL.
 */
import type { BlockSchema, Field } from './schema';

const badge: Field = { key: 'badge', label: 'Label (pil)', kind: 'text' };
const title: Field = { key: 'title', label: 'Titel', kind: 'heading', required: true };
const intro: Field = { key: 'intro', label: 'Intro', kind: 'rich' };
const anchor: Field = { key: 'anchor', label: 'Anker (#)', kind: 'text', hint: 'Bijv. contact, zodat je kan linken naar /ugc#contact.' };

const video: Field[] = [
	{ key: 'videoUrl', label: 'Video (mp4-URL)', kind: 'text' },
	{ key: 'poster', label: 'Stilstaand beeld', kind: 'image' }
];

export const NICHES = [
	{ value: 'beauty', label: 'Beauty & skincare' },
	{ value: 'hair', label: 'Haircare' },
	{ value: 'fashion', label: 'Fashion' },
	{ value: 'food', label: 'Food & drinks' },
	{ value: 'home', label: 'Home & lifestyle' },
	{ value: 'tech', label: 'Tech & apps' },
	{ value: 'health', label: 'Health & wellness' }
];
export const STYLES = [
	{ value: 'th', label: 'Talking head' },
	{ value: 'vo', label: 'Voice-over & storytelling' },
	{ value: 'unbox', label: 'Unboxing & haul' },
	{ value: 'demo', label: 'Demo & tutorial' },
	{ value: 'cook', label: 'Koken & recepten' },
	{ value: 'aes', label: 'Aesthetic · music only' },
	{ value: 'en', label: 'Engels' }
];

export const creatorSchemas: BlockSchema[] = [
	{
		type: 'arch-hero',
		label: 'Boog-hero',
		group: 'Creator',
		description: 'Brede Hemel-strepen, portret in een boog, grote naam erover, tagline en cijferbalk.',
		fields: [
			{ key: 'badgeLeft', label: 'Pil links', kind: 'text' },
			{ key: 'badgeRight', label: 'Pil rechts', kind: 'text' },
			{ key: 'portrait', label: 'Portret', kind: 'image' },
			{ key: 'nameTop', label: 'Naam, regel 1', kind: 'text' },
			{ key: 'nameBottom', label: 'Naam, regel 2', kind: 'text' },
			{ key: 'sideLeft', label: 'Kantlijn links', kind: 'text' },
			{ key: 'sideRight', label: 'Kantlijn rechts', kind: 'text' },
			{ key: 'taglineBefore', label: 'Tagline (voor)', kind: 'text' },
			{ key: 'scriptWord', label: 'Handgeschreven woord (Allura)', kind: 'text' },
			{ key: 'taglineAfter', label: 'Tagline (na)', kind: 'text' },
			{ key: 'primaryLabel', label: 'Hoofdknop', kind: 'text' },
			{ key: 'primaryHref', label: 'Hoofdknop link', kind: 'text' },
			{ key: 'secondaryLabel', label: 'Tweede knop', kind: 'text' },
			{ key: 'secondaryHref', label: 'Tweede knop link', kind: 'text' },
			{
				key: 'stats',
				label: 'Cijferbalk',
				kind: 'list',
				itemLabel: 'cijfer',
				fields: [
					{ key: 'value', label: 'Cijfer', kind: 'text', required: true },
					{ key: 'label', label: 'Omschrijving', kind: 'text' }
				]
			}
		],
		defaults: {
			badgeLeft: 'UGC Portfolio 2026',
			badgeRight: 'Beauty · Fashion · Food · Lifestyle',
			portrait: '',
			nameTop: 'Femke',
			nameBottom: 'De Muynck',
			sideLeft: 'UGC creator · Gent, België',
			sideRight: 'Content voor ads, socials & websites',
			taglineBefore: 'Content die aanvoelt als',
			scriptWord: 'organisch',
			taglineAfter: 'en verkoopt als een ad.',
			primaryLabel: 'Vind een video zoals de jouwe',
			primaryHref: '#portfolio',
			secondaryLabel: 'Bekijk mijn media kit',
			secondaryHref: '/mediakit',
			stats: []
		},
		scriptMoments: (p) => (p.scriptWord ? 1 : 0)
	},
	{
		type: 'logo-marquee',
		label: 'Logoband',
		group: 'Creator',
		description: 'Bordeaux band met logo’s in volle kleur op Paper-tegels, traag doorlopend.',
		fields: [
			{ key: 'label', label: 'Omschrijving (voor schermlezers)', kind: 'text' },
			{
				key: 'logos',
				label: 'Logo’s',
				kind: 'list',
				itemLabel: 'logo',
				fields: [
					{ key: 'name', label: 'Merk', kind: 'text', required: true },
					{ key: 'logo', label: 'Logo', kind: 'image' }
				]
			}
		],
		defaults: { label: 'Merken waarmee ik werkte', logos: [] }
	},
	{
		type: 'feature-cards',
		label: 'Kleurkaarten',
		group: 'Creator',
		description: 'Drie of meer afgeronde kaarten in Bordeaux, Hemel en Ivoire, genummerd, optioneel met link.',
		fields: [
			{ key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
			title,
			{
				key: 'items',
				label: 'Kaarten',
				kind: 'list',
				itemLabel: 'kaart',
				fields: [
					{ key: 'title', label: 'Titel', kind: 'text', required: true },
					{ key: 'body', label: 'Tekst', kind: 'textarea' },
					{ key: 'href', label: 'Link (optioneel)', kind: 'text' },
					{ key: 'linkLabel', label: 'Linktekst', kind: 'text' }
				]
			}
		],
		defaults: { eyebrow: 'Waarom merken mij boeken', title: 'Een marketeer achter de camera', items: [] }
	},
	{
		type: 'video-showcase',
		label: 'Video’s in de kijker',
		group: 'Creator',
		description: 'Campagnevideo’s in telefoonkaders, of organische video’s als polaroids. Klik speelt af.',
		fields: [
			badge,
			title,
			intro,
			{ key: 'footnote', label: 'Voetnoot (italic)', kind: 'text' },
			{
				key: 'variant',
				label: 'Weergave',
				kind: 'select',
				options: [
					{ value: 'phone', label: 'Telefoonkaders' },
					{ value: 'polaroid', label: 'Polaroids' }
				]
			},
			{
				key: 'items',
				label: 'Video’s',
				kind: 'list',
				itemLabel: 'video',
				fields: [
					{ key: 'brand', label: 'Merk of titel', kind: 'text', required: true },
					{ key: 'caption', label: 'Onderschrift', kind: 'text', hint: 'Bijv. Skincare · TikTok' },
					{ key: 'views', label: 'Views', kind: 'text' },
					{ key: 'link', label: 'Link naar platform', kind: 'text' },
					{ key: 'platform', label: 'Platform', kind: 'text' },
					...video
				]
			},
			anchor,
			{ key: 'surface', label: 'Achtergrond', kind: 'select', options: [
				{ value: 'paper', label: 'Paper' },
				{ value: 'ivoire', label: 'Ivoire' }
			] }
		],
		defaults: { badge: 'Bewezen resultaten', title: 'Ads die liepen', intro: '', footnote: '', variant: 'phone', items: [], anchor: '', surface: 'paper' }
	},
	{
		type: 'video-library',
		label: 'UGC-bibliotheek',
		group: 'Creator',
		description: 'Alle UGC-video’s als polaroids, te filteren op niche en stijl.',
		fields: [
			badge,
			title,
			intro,
			{ key: 'initial', label: 'Eerst tonen', kind: 'text', hint: 'Aantal video’s voor “Toon alles”. Standaard 15.' },
			{
				key: 'items',
				label: 'Video’s',
				kind: 'list',
				itemLabel: 'video',
				fields: [
					{ key: 'brand', label: 'Merk', kind: 'text', required: true },
					{ key: 'niche', label: 'Niche', kind: 'select', options: NICHES },
					{ key: 'styles', label: 'Stijlen', kind: 'text', hint: `Codes, komma’s ertussen: ${STYLES.map((s) => s.value).join(', ')}` },
					{ key: 'date', label: 'Datum', kind: 'text', hint: 'JJJJ-MM-DD' },
					...video
				]
			},
			anchor
		],
		defaults: { badge: 'UGC-portfolio', title: 'Vind een video zoals de jouwe', intro: '', initial: '15', items: [], anchor: 'portfolio' }
	},
	{
		type: 'hook-test',
		label: 'Hooks testen',
		group: 'Creator',
		description: 'Tekst links, vijf kleine telefoonkaders rechts: één video, meerdere openingen.',
		fields: [
			badge,
			title,
			{ key: 'body', label: 'Tekst', kind: 'rich' },
			{ key: 'example', label: 'Voorbeeld (italic)', kind: 'text' },
			{ key: 'items', label: 'Hooks', kind: 'list', itemLabel: 'hook', fields: video }
		],
		defaults: { badge: 'Hooks testen', title: 'Eén video, vijf hooks', body: '', example: '', items: [] }
	},
	{
		type: 'polaroid-gallery',
		label: 'Polaroidwand',
		group: 'Creator',
		description: 'Foto’s als polaroids met plakband en een handgeschreven onderschrift, op Hemel-strepen.',
		fields: [
			{ key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
			title,
			intro,
			{
				key: 'items',
				label: 'Foto’s',
				kind: 'list',
				itemLabel: 'foto',
				fields: [
					{ key: 'image', label: 'Foto', kind: 'image', required: true },
					{ key: 'caption', label: 'Onderschrift', kind: 'text' }
				]
			},
			{
				key: 'backdrop',
				label: 'Achtergrond',
				kind: 'select',
				options: [
					{ value: 'stripes', label: 'Hemel-strepen' },
					{ value: 'paper', label: 'Paper' }
				]
			}
		],
		defaults: { eyebrow: 'UGC-fotografie', title: 'Beelden die verkopen', intro: '', items: [], backdrop: 'stripes' }
	},
	{
		type: 'brand-wall',
		label: 'Merkenwand',
		group: 'Creator',
		description: 'Uitgelichte merken als kleurtegels (met wat we maakten), daaronder alle logo’s in cirkels met filters.',
		fields: [
			{ key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
			title,
			intro,
			{
				key: 'featured',
				label: 'Uitgelicht',
				kind: 'list',
				itemLabel: 'merk',
				fields: [
					{ key: 'name', label: 'Merk', kind: 'text', required: true },
					{ key: 'note', label: 'Wat we maakten', kind: 'text' },
					{ key: 'logo', label: 'Logo', kind: 'image' }
				]
			},
			{
				key: 'brands',
				label: 'Alle merken',
				kind: 'list',
				itemLabel: 'merk',
				fields: [
					{ key: 'name', label: 'Merk', kind: 'text', required: true },
					{ key: 'niche', label: 'Niche', kind: 'select', options: NICHES },
					{ key: 'logo', label: 'Logo', kind: 'image' }
				]
			},
			anchor
		],
		defaults: { eyebrow: 'Ze gingen je voor', title: 'Merken waarmee ik werkte', intro: '', featured: [], brands: [], anchor: 'merken' }
	},
	{
		type: 'services',
		label: 'Wat je krijgt',
		group: 'Creator',
		description: 'Bordeaux paneel: wat altijd inbegrepen is, de extra’s, en de prijsregel.',
		fields: [
			badge,
			title,
			{ key: 'includedLabel', label: 'Titel inbegrepen', kind: 'text' },
			{
				key: 'included',
				label: 'Altijd inbegrepen',
				kind: 'list',
				itemLabel: 'onderdeel',
				fields: [
					{ key: 'title', label: 'Titel', kind: 'text', required: true },
					{ key: 'body', label: 'Tekst', kind: 'text' }
				]
			},
			{ key: 'extrasLabel', label: 'Titel extra’s', kind: 'text' },
			{
				key: 'extras',
				label: 'Extra’s',
				kind: 'list',
				itemLabel: 'extra',
				fields: [
					{ key: 'title', label: 'Titel', kind: 'text', required: true },
					{ key: 'body', label: 'Tekst', kind: 'text' }
				]
			},
			{ key: 'priceTitle', label: 'Prijsregel', kind: 'text' },
			{ key: 'priceBody', label: 'Prijsuitleg', kind: 'textarea' },
			anchor
		],
		defaults: { badge: 'Wat je krijgt', title: 'Eén video, volledig verzorgd', includedLabel: 'Altijd inbegrepen', included: [], extrasLabel: 'Extra’s', extras: [], priceTitle: 'Tarieven op aanvraag', priceBody: '', anchor: '' }
	},
	{
		type: 'process-steps',
		label: 'Stappen',
		group: 'Creator',
		description: 'Genummerde kaarten in wisselende tinten; de laatste over de volle breedte.',
		fields: [
			badge,
			title,
			intro,
			{
				key: 'items',
				label: 'Stappen',
				kind: 'list',
				itemLabel: 'stap',
				fields: [
					{ key: 'title', label: 'Titel', kind: 'text', required: true },
					{ key: 'body', label: 'Tekst', kind: 'textarea' },
					{ key: 'tag', label: 'Label', kind: 'text' }
				]
			},
			{ key: 'footTitle', label: 'Slotregel', kind: 'text' },
			{ key: 'footBody', label: 'Slottekst', kind: 'textarea' },
			anchor
		],
		defaults: { badge: 'Zo werk ik', title: 'Van briefing tot final', intro: '', items: [], footTitle: '', footBody: '', anchor: '' }
	},
	{
		type: 'review-cards',
		label: 'Feedback van merken',
		group: 'Creator',
		description: 'Citaten van klanten in afgeronde Paper-kaarten op Hemel, met vijf sterren.',
		fields: [
			badge,
			title,
			{
				key: 'items',
				label: 'Citaten',
				kind: 'list',
				itemLabel: 'citaat',
				fields: [
					{ key: 'quote', label: 'Citaat', kind: 'textarea', required: true },
					{ key: 'who', label: 'Van', kind: 'text' }
				]
			}
		],
		defaults: { badge: 'Feedback van klanten', title: 'Wat merken zeggen', items: [] }
	},
	{
		type: 'about-polaroids',
		label: 'Over mij (polaroids)',
		group: 'Creator',
		description: 'Twee polaroids op een Hemel-cirkel, handgeschreven begroeting, tekst en pillen.',
		fields: [
			{ key: 'imageOne', label: 'Polaroid 1', kind: 'image' },
			{ key: 'captionOne', label: 'Onderschrift 1', kind: 'text' },
			{ key: 'imageTwo', label: 'Polaroid 2', kind: 'image' },
			{ key: 'captionTwo', label: 'Onderschrift 2', kind: 'text' },
			{ key: 'greeting', label: 'Begroeting (Allura)', kind: 'text' },
			title,
			{ key: 'body', label: 'Tekst', kind: 'rich' },
			{ key: 'tags', label: 'Pillen', kind: 'strings' },
			anchor
		],
		defaults: { imageOne: '', captionOne: 'Ghent', imageTwo: '', captionTwo: '2026', greeting: 'Hi, ik ben Femke', title: 'Eerst marketeer, dan creator', body: '', tags: [], anchor: 'over' },
		scriptMoments: (p) => (p.greeting ? 1 : 0)
	},
	{
		type: 'audience-arch',
		label: 'Publiek (boog)',
		group: 'Creator',
		description: 'Wie er kijkt: tekst links, een Bordeaux boog met vier kenmerken rechts.',
		fields: [
			badge,
			title,
			{ key: 'body', label: 'Tekst', kind: 'rich' },
			{ key: 'quote', label: 'Citaat (italic)', kind: 'textarea' },
			{ key: 'note', label: 'Kleine regel', kind: 'text' },
			{ key: 'archLabel', label: 'Woord in de boog', kind: 'text' },
			{
				key: 'traits',
				label: 'Kenmerken',
				kind: 'list',
				itemLabel: 'kenmerk',
				fields: [
					{ key: 'title', label: 'Kenmerk', kind: 'text', required: true },
					{ key: 'label', label: 'Onderschrift', kind: 'text' }
				]
			}
		],
		defaults: { badge: 'Mijn publiek', title: 'Wie er kijkt', body: '', quote: '', note: '', archLabel: 'mijn mensen', traits: [] }
	},
	{
		type: 'platform-stats',
		label: 'Cijfers per platform',
		group: 'Creator',
		description: 'Tabs per platform: volgers, kerncijfers in kleurtegels en publiek in balken.',
		fields: [
			{ key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
			title,
			{
				key: 'platforms',
				label: 'Platformen',
				kind: 'list',
				itemLabel: 'platform',
				fields: [
					{ key: 'name', label: 'Platform', kind: 'text', required: true },
					{ key: 'handle', label: 'Account', kind: 'text' },
					{ key: 'href', label: 'Link', kind: 'text' },
					{ key: 'headline', label: 'Hoofdcijfer', kind: 'text' },
					{ key: 'headlineLabel', label: 'Hoofdcijfer omschrijving', kind: 'text' },
					{ key: 'tiles', label: 'Kerncijfers', kind: 'strings', hint: 'Eén per regel: cijfer | omschrijving' },
					{ key: 'bars', label: 'Publiek', kind: 'strings', hint: 'Eén per regel: omschrijving | percentage' },
					{ key: 'note', label: 'Voetnoot', kind: 'textarea' }
				]
			},
			{ key: 'updated', label: 'Laatst bijgewerkt', kind: 'text' },
			anchor
		],
		defaults: { eyebrow: 'De cijfers', title: 'Bereik & resultaten', platforms: [], updated: '', anchor: 'cijfers' }
	},
	{
		type: 'pillars',
		label: 'Contentpijlers',
		group: 'Creator',
		description: 'Uitklapbare pijlers met voorbeelden en de merken die erbij passen.',
		fields: [
			badge,
			title,
			intro,
			{
				key: 'items',
				label: 'Pijlers',
				kind: 'list',
				itemLabel: 'pijler',
				fields: [
					{ key: 'title', label: 'Pijler', kind: 'text', required: true },
					{ key: 'body', label: 'Uitleg', kind: 'textarea' },
					{ key: 'why', label: 'Voor merken', kind: 'text' },
					{ key: 'examples', label: 'Voorbeelden', kind: 'strings' },
					{ key: 'fit', label: 'Past bij', kind: 'strings' }
				]
			},
			{ key: 'footnote', label: 'Voetnoot', kind: 'text' }
		],
		defaults: { badge: 'Contentpijlers', title: 'Waar ik over praat', intro: '', items: [], footnote: '' }
	},
	{
		type: 'feed-grid',
		label: 'Feed',
		group: 'Creator',
		description: 'Een Instagram-profielkop met een raster van feedfoto’s.',
		fields: [
			{ key: 'name', label: 'Naam', kind: 'text' },
			{ key: 'bio', label: 'Bio', kind: 'text' },
			{ key: 'avatar', label: 'Profielfoto', kind: 'image' },
			{ key: 'stats', label: 'Cijfers', kind: 'strings', hint: 'Eén per regel: cijfer | omschrijving' },
			{ key: 'handle', label: 'Knoptekst', kind: 'text' },
			{ key: 'href', label: 'Link', kind: 'text' },
			{ key: 'images', label: 'Foto’s', kind: 'list', itemLabel: 'foto', fields: [{ key: 'image', label: 'Foto', kind: 'image', required: true }] }
		],
		defaults: { name: 'Femke De Muynck', bio: '', avatar: '', stats: [], handle: 'Volg @byfxm', href: 'https://www.instagram.com/byfxm/', images: [] }
	},
	{
		type: 'contact-cta',
		label: 'Contact (pil)',
		group: 'Creator',
		description: 'Afsluiter op Bordeaux: grote titel, e-mail als pil, links naar platformen.',
		fields: [
			badge,
			title,
			{ key: 'body', label: 'Tekst', kind: 'textarea' },
			{ key: 'email', label: 'E-mail', kind: 'text' },
			{ key: 'primaryLabel', label: 'Knop', kind: 'text' },
			{ key: 'primaryHref', label: 'Knop link', kind: 'text' },
			{
				key: 'links',
				label: 'Links',
				kind: 'list',
				itemLabel: 'link',
				fields: [
					{ key: 'label', label: 'Tekst', kind: 'text', required: true },
					{ key: 'href', label: 'Link', kind: 'text', required: true }
				]
			},
			anchor
		],
		defaults: { badge: 'Laten we praten', title: 'Laten we content maken die verkoopt', body: '', email: '', primaryLabel: '', primaryHref: '', links: [], anchor: 'contact' }
	}
];

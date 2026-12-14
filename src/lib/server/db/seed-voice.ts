// Home, Over and Academy in Femke's own voice and facts, taken from her sales page
// femkedemuynck.com/thepaidcreatoracademy (Dec 2026), which she asked us to follow:
// "ik heb nu echt mijn eigen duidelijke stijl gevonden die ik verder wil uitbouwen".
// Direct, warm, "je/jij", honest ("snel rijk worden bestaat niet"), no invented reviews:
// results are only the ones she publishes herself.
import type { Block } from '$lib/types';
import { uuidv7 } from '../crypto';
import { marquee } from './seed-creator';

const b = (type: string, props: Record<string, unknown>): Block => ({ id: uuidv7(), type, props });

export const FEMKE_EMAIL = 'ugc@byfxm.com';
export const FEMKE_COMPANY =
	'FDM Collective BV · Karel Ledeganckstraat 33, 9940 Evergem, België · Ondernemingsnummer en btw BE 1044.713.259 · RPR Gent, afdeling Gent';

export const SEO = {
	home: {
		title: 'Femke De Muynck · Content creator & UGC expert',
		description:
			'UGC voor merken, samenwerkingen op mijn kanalen en The Paid Creator Academy: het systeem waarmee je je eerste betaalde samenwerking binnenhaalt, ook als je van nul start.'
	},
	over: {
		title: 'Over Femke De Muynck',
		description:
			'Content creator en UGC expert uit Evergem. Van €150 voor mijn eerste deal naar samenwerkingen met 100+ merken.'
	},
	academy: {
		title: 'The Paid Creator Academy · Femke De Muynck',
		description:
			'De videocursus die je stap voor stap toont hoe je zo zichtbaar wordt dat merken jou zelf vinden, zodat je je eerste betaalde samenwerking binnenhaalt. 8 modules, levenslange toegang.'
	}
};

const MILESTONES = [
	{ title: 'Feb 2025 · *€150*', body: 'Mijn allereerste betaalde deal, met 1.000 volgers.' },
	{ title: 'Sept 2026 · *€9.400*', body: 'Aan merksamenwerkingen in één maand.' },
	{ title: 'Vandaag · *100+*', body: 'Merken, waaronder CeraVe en Philips.' }
];

const STORY =
	'Ik ben 26, ik woon in Evergem en ik werk fulltime als content creator en UGC expert. Op 2 juni 2025 werd ik ontslagen, en diezelfde dag heb ik beslist om er 100% voor te gaan, zonder plan B.\n\nHet systeem helemaal uitvogelen heeft mij heel veel tijd en trial and error gekost, en dat is exact waarom ik [The Paid Creator Academy](/academy) gemaakt heb: zodat jij dat niet allemaal zelf moet uitzoeken.\n\nAlles wat in de cursus staat, doe ik zelf nog elke dag.';

const ACADEMY_PITCH =
	'In deze videocursus toon ik je stap voor stap hoe je zo zichtbaar wordt dat merken jou zelf vinden, zodat je je eerste betaalde samenwerking binnenhaalt, ook als je van nul start.';

/** Everything on the home page below the hero, the logo band and the three entry cards. */
export function homeVoiceTail(): Block[] {
	return [
		b('prose', {
			eyebrow: 'Over mij',
			title: 'Hi, ik ben *Femke*',
			body: STORY,
			dropCap: true,
			align: 'offset',
			surface: 'paper'
		}),
		b('chapters', {
			eyebrow: 'Van nul naar 100+ merken',
			title: 'Geen groot publiek, gewoon een aanpak die *werkte*.',
			surface: 'ivoire',
			items: MILESTONES
		}),
		b('cta', {
			eyebrow: 'The Paid Creator Academy',
			title: 'Je post al maanden. Je verdient er *niks* mee.',
			body: `En dat heeft echt niks te maken met je volgersaantal. ${ACADEMY_PITCH}`,
			label: 'Ja, ik wil dit',
			href: '/academy',
			logo: 'pca',
			surface: 'bordeaux'
		}),
		b('newsletter', {
			eyebrow: 'In je mailbox',
			title: 'Wat ik leer als creator, *gewoon* gedeeld.',
			body: 'Af en toe een mail met wat werkt, wat niet en wat ik zelf nog elke dag doe. Uitschrijven kan altijd, met één klik.'
		})
	];
}

export function overVoiceBlocks(): Block[] {
	return [
		b('section-header', {
			mark: '',
			eyebrow: 'Over mij',
			title: 'Hi, ik ben *Femke*.',
			epigraph:
				'Content creator en UGC expert uit Evergem. Veel te ambitieus voor een realistisch leven.',
			surface: 'paper'
		}),
		b('prose', {
			eyebrow: '',
			title: '',
			body: STORY,
			dropCap: true,
			align: 'offset',
			surface: 'paper'
		}),
		b('chapters', {
			eyebrow: 'Onderweg',
			title: 'Van mijn eerste *€150* tot vandaag.',
			surface: 'hemel',
			items: MILESTONES
		}),
		b('cta', {
			eyebrow: 'Samenwerken',
			title: 'Werk met mij, of leer het *zelf*.',
			body: 'Als merk vind je mijn UGC-portfolio en media kit hier. Wil je zelf betaald worden voor je content, dan is er The Paid Creator Academy.',
			label: 'Bekijk mijn portfolio',
			href: '/ugc',
			logo: 'none',
			surface: 'ivoire'
		}),
		b('signature', { closing: 'Ik zie je binnen 🤍', name: 'Femke' })
	];
}

const MODULES: [string, string, string][] = [
	[
		'De basis',
		'De Switch',
		'Waarom je nog niks verdient terwijl je al maanden post, en hoe je vanaf nu als business creator gaat denken.'
	],
	[
		'De basis',
		'Hoe het systeem werkt',
		'Wie UGC koopt en waarom, en wat merken eigenlijk zoeken in een creator.'
	],
	[
		'Content & zichtbaarheid',
		'Content maken die merken willen kopen',
		'Video’s maken waar merken voor terugkomen, gewoon met je gsm en CapCut.'
	],
	[
		'Content & zichtbaarheid',
		'Je portfolio bouwen',
		'Een portfolio dat merken overtuigt, ook als je nog geen enkele betaalde deal gedaan hebt.'
	],
	[
		'Content & zichtbaarheid',
		'Zo word je zichtbaar voor merken',
		'The P.A.I.D. Visibility Framework: zodat merken jou zelf vinden en je niet constant moet pitchen.'
	],
	[
		'Betaald worden',
		'Prijzen & je waarde',
		'Je prijs zeggen zonder vraagteken, en weten wat je doet als een merk wil onderhandelen.'
	],
	[
		'Betaald worden',
		'Je eerste deal binnenhalen',
		'Merken vinden, een pitch sturen die werkt en weten wat je doet met een ja, een nee of stilte.'
	],
	[
		'Betaald worden',
		'Je deal professioneel afronden',
		'Contract, briefing, revisies en factuur, en hoe een eenmalige klant een vaste klant wordt.'
	]
];

/** The academy sales page, following her own page section by section. */
export function academyVoiceBlocks(
	keep: { heroPortrait?: string; authorPortrait?: string } = {}
): Block[] {
	return [
		b('course-hero', {
			eyebrow: 'The Paid Creator Academy',
			title: 'Je post al maanden. Je verdient er *niks* mee.',
			epigraph: `En dat heeft echt *niks* te maken met je volgersaantal. ${ACADEMY_PITCH}`,
			primaryLabel: 'Ja, ik wil dit',
			primaryHref: '#aanbod',
			note: '48 uur garantie · Meteen toegang · Betalen in termijnen kan',
			proof: '€6.009 · Kayla, in haar eerste maand',
			portraitMediaId: keep.heroPortrait ?? ''
		}),
		marquee(),
		b('chapters', {
			eyebrow: 'Herkenbaar?',
			title: 'Je doet alles wat je moet doen, en toch word je niet *betaald* voor je content',
			surface: 'paper',
			items: [
				{
					title: 'Je blijft het uitstellen.',
					body: 'Je wil al zo lang een eigen inkomen opbouwen naast je job of je studies, maar je blijft het uitstellen omdat je echt niet weet waar je moet beginnen.'
				},
				{
					title: 'Er komt niks terug.',
					body: 'Je stuurt merken een DM of een mailtje en dan wacht je drie dagen, een week, en er komt gewoon niks terug.'
				},
				{
					title: 'Weer een barterdeal.',
					body: 'En als er dan toch eens een merk komt, is het weer maar een barterdeal: een pakketje in ruil voor een video waar je net zoveel werk in steekt als in betaalde content.'
				},
				{
					title: 'Eerst 10.000 volgers?',
					body: 'Ergens denk je dat je eerst 10.000 volgers nodig hebt, terwijl je creators met amper duizend volgers wel ziet verdienen en je echt niet snapt waar het bij jou misgaat.'
				}
			]
		}),
		b('callout', {
			eyebrow: 'Het goeie nieuws',
			title: 'Wat er ontbreekt, is een *systeem*.',
			body: 'Een systeem waardoor merken jou zien, onthouden en zelf benaderen, en dat is letterlijk iets wat je kan leren. Daar heb je geen talent, geluk of groot publiek voor nodig.',
			linkLabel: 'Ik wil het systeem',
			linkHref: '#aanbod'
		}),
		b('chapters', {
			eyebrow: 'Echte resultaten',
			title: 'Resultaten van *Academy-leden*',
			surface: 'ivoire',
			items: [
				{
					title: '*€6.009*',
					body: '*Kayla, Academy-lid.* In haar eerste maand, over 12 samenwerkingen.'
				},
				{
					title: '*€10.000*',
					body: '*Stefanie, Academy-lid.* Haar eerste 10k-maand, in november 2026. Ze zegt er zelf bij dat niet elke maand zo is.'
				},
				{
					title: '*€2.820*',
					body: '*Emma, Academy-lid.* Na een trage start, en haar prijs van €200 naar €250.'
				}
			]
		}),
		b('prose', {
			eyebrow: '',
			title: '',
			body: 'Resultaten van individuele leden, zoals ze het zelf deelden in onze besloten Telegram-groep. Wat jij verdient, hangt af van hoe snel je de stappen zet.',
			dropCap: false,
			align: 'offset',
			surface: 'ivoire'
		}),
		b('fit-list', {
			mark: '',
			title: 'Is dit voor *jou*?',
			epigraph:
				'Snel rijk worden bestaat niet en dat ga ik je ook nooit verkopen. Wat je hier wel leert, is het systeem waarmee je je eerste betaalde deal binnenhaalt, als je er zelf ook echt voor gaat.',
			yesTitle: 'Ja, als...',
			yes: [
				'je een eigen inkomen wil opbouwen naast je job of je studies, en echt niet meer wil blijven uitstellen',
				'je al een tijdje post, maar nog nooit betaald bent voor een samenwerking',
				'je het beu bent om merken achterna te lopen en wil dat ze jou zelf vinden',
				'merken je wel producten sturen, maar het altijd bij barterdeals blijft',
				'je eigenlijk niet goed weet wat UGC is of hoe je er geld mee verdient',
				'je bang bent om je prijs te zeggen, of gewoon niet weet welke prijs je mag vragen',
				'je dacht dat je eerst veel meer volgers nodig had om te kunnen starten'
			],
			noTitle: 'Nee, als...',
			no: [
				'je verwacht dat die eerste deal er komt zonder dat je er zelf iets voor doet',
				'je al elke maand consistent verdient als creator, want dan ken je dit systeem waarschijnlijk al',
				'je vooral meer volgers wil en eigenlijk geen inkomen',
				'je ervan overtuigd bent dat dit zonder groot publiek gewoon niet kan',
				'je na één week al je eerste deal verwacht'
			],
			surface: 'paper'
		}),
		b('system-steps', {
			mark: '',
			title: 'Wat is The Paid Creator *Academy*?',
			epigraph:
				'Een online videocursus die je volgt wanneer het jou past, met alles wat je nodig hebt om je eerste betaalde samenwerking binnen te halen.',
			steps: [
				{
					title: 'Je krijgt meteen toegang.',
					body: 'Na je betaling krijg je je login in je mailbox en kan je dezelfde dag nog starten met module 1.'
				},
				{
					title: 'Je volgt de modules in je eigen tempo.',
					body: 'Korte, concrete videolessen die je perfect naast je job of je studies kan volgen, met levenslange toegang en elke nieuwe les of update erbij.'
				},
				{
					title: 'Je past alles meteen toe.',
					body: 'Met mijn P.A.I.D. Visibility Framework, mijn Pricing Tool en mijn templates voor je portfolio, mediakit en pitchmail zet je elke les meteen om in actie.'
				},
				{
					title: 'Je komt in een community van creators.',
					body: 'In de besloten Telegram-groep delen jullie wins, inspireren jullie elkaar en helpen jullie elkaar verder, zodat je er nooit helemaal alleen voor staat.'
				}
			],
			surface: 'hemel'
		}),
		b('chapters', {
			eyebrow: 'Wat erin zit',
			title: 'In 8 modules naar je eerste *betaalde* deal',
			surface: 'paper',
			items: MODULES.map(([part, title, body], i) => ({
				title: `Module ${i + 1} · ${title}`,
				body: `*${part}.* ${body}`
			}))
		}),
		b('author-note', {
			mark: '',
			title: 'Hi, ik ben *Femke*',
			body: `${STORY}\n\nMijn allereerste betaalde deal was €150, met ongeveer 1.000 volgers. In september 2026 was het €9.400 aan merksamenwerkingen in één maand.`,
			signature: 'Femke',
			portraitMediaId: keep.authorPortrait ?? '',
			surface: 'paper'
		}),
		b('offer', {
			mark: '',
			title: 'Dit is wat je *krijgt*',
			epigraph:
				'Totale waarde €2.482. Jij betaalt €997 excl. btw, of in 2 of 3 termijnen. In één keer betalen blijft het voordeligst.',
			inclusions: [
				{ label: 'De volledige Paid Creator Academy, 8 modules', value: '€1.197' },
				{ label: 'The P.A.I.D. Visibility Framework', value: '€597' },
				{ label: 'De Paid Creator Playbooks', value: '€197' },
				{ label: 'Mijn pitch- en follow-up templates', value: '€47' },
				{ label: 'Portfolio- en mediakit template', value: '€47' },
				{ label: 'De besloten Telegram-groep', value: '€397' },
				{ label: 'Levenslange toegang + updates', value: 'inbegrepen' }
			],
			buttonLabel: 'Ik doe mee',
			guarantee:
				'De “wat je ziet, krijg je”-garantie: alles wat op deze pagina staat, zit ook echt in de cursus. Klopt de inhoud niet met wat ik hier beloof, stuur dan binnen 48 uur na je toegang een mailtje naar ugc@byfxm.com en je krijgt je geld terug.'
		}),
		b('faq', {
			mark: '',
			title: 'Veelgestelde *vragen*',
			items: [
				{
					q: 'Is er een terugbetalingsgarantie?',
					a: 'Ja, je krijgt 48 uur na je toegang om te kijken of de cursus is wat ik hier beloof. Klopt de inhoud niet met wat op deze pagina staat, stuur dan een mailtje naar ugc@byfxm.com en dan regelen we een terugbetaling, want ik sta volledig achter dit programma.'
				},
				{
					q: 'Ik heb al eens een cursus gekocht die het geld niet waard was, hoe weet ik dat dit anders is?',
					a: 'Dat hoor ik echt vaak, en daarom staat alles wat je krijgt letterlijk op deze pagina, module per module. Klopt de inhoud niet met wat ik hier beloof, dan vraag je binnen 48 uur je geld terug.'
				},
				{
					q: 'Is dit ook voor mij als ik nog nooit een samenwerking had?',
					a: 'Ja, eigenlijk is dit net voor jou. In module 4 leer je hoe je een sterk portfolio opbouwt zonder één betaalde deal, zodat je er voor merken meteen professioneel uitziet, ook al ben je pas gestart.'
				},
				{
					q: 'Ik heb maar 100 volgers, is dat genoeg?',
					a: 'Zeker, en in module 1 leg ik je met mijn eigen cijfers uit waarom. UGC draait om je skills en hoe professioneel je werkt, en merken die UGC kopen kijken letterlijk niet naar je volgersaantal. Ik had zelf 1.000 volgers toen ik mijn eerste betaalde deal had.'
				},
				{
					q: 'Hoeveel tijd heb ik nodig per week?',
					a: 'Dat hangt een beetje af van hoe snel je erdoor wil gaan, maar de cursus is zo opgebouwd dat je per module meteen aan de slag kan, zonder eerst alles te moeten bekijken. Je kan het dus perfect combineren met een job of je studies.'
				},
				{
					q: 'Is dit enkel voor UGC of ook voor influencers?',
					a: 'De focus ligt op betaald worden door merken, en dat kan op twee manieren: met UGC, waarbij je content maakt die het merk zelf gebruikt, en met samenwerkingen op je eigen account. In module 2 leer je het verschil en in module 5 hoe je zichtbaar wordt zodat merken jou zelf vinden.'
				},
				{
					q: 'Hoe lang heb ik toegang?',
					a: 'Levenslang, en alle updates zitten erbij. Als ik de cursus aanvul of iets aanpas, krijg jij dat automatisch ook.'
				},
				{
					q: 'Ik heb al je e-book, is dit hetzelfde?',
					a: 'Nee, dit gaat veel verder. Het e-book geeft je een breed overzicht en een eerste richting, terwijl de cursus een stap-voor-stap systeem is met video’s, Playbooks en templates waarmee je echt aan de slag gaat.'
				},
				{
					q: 'Wanneer zie ik resultaat?',
					a: 'Dat hangt af van hoe snel je de stappen zet, en ik ga je echt niet beloven dat je volgende week al een deal hebt. Wat ik je wel kan beloven, is dat je na deze cursus weet wat je moet doen, hoe je het doet en wat je tegen een merk zegt.'
				},
				{
					q: 'Verdien ik dit terug?',
					a: 'Eén betaalde UGC-samenwerking ligt al snel tussen €150 en €500, afhankelijk van het merk en de briefing, dus met je eerste deals heb je al een groot deel terug. Mijn eigen eerste deal was €150 en mijn tweede €330, met exact deze templates.'
				},
				{
					q: 'Kan ik betalen in termijnen?',
					a: 'Ja, in 2 termijnen van €525 of in 3 termijnen van €360 (excl. btw). In één keer betalen blijft wel het voordeligst, want dan betaal je €53 tot €83 minder, voor exact dezelfde inhoud en toegang.'
				},
				{
					q: 'Waarom is de prijs exclusief btw?',
					a: 'Bij het afrekenen komt er nog 21% btw bij. Zet je dit in voor je zaak, en dat doen veel creators, dan kan je die btw terugvorderen als beroepskost, waardoor de cursus in realiteit goedkoper uitvalt.'
				}
			],
			ctaLabel: 'Ik doe mee',
			ctaHref: '#aanbod',
			surface: 'paper'
		})
	];
}

export const COLOFON = [FEMKE_COMPANY + '.', `E-mail: [${FEMKE_EMAIL}](mailto:${FEMKE_EMAIL}).`];

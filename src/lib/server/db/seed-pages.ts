// CMS pages and letters for the demo. All content is editable in /admin.
import type { Block } from '$lib/types';
import { uuidv7 } from '../crypto';

const b = (type: string, props: Record<string, unknown>): Block => ({ id: uuidv7(), type, props });

export interface SeedPage {
	slug: string;
	title: string;
	seo: { title: string; description: string };
	system?: boolean;
	blocks: Block[];
}

export function seedPages(): SeedPage[] {
	return [
		/* ------------------------------------------------ Home */
		{
			slug: '',
			title: 'Home',
			system: true,
			seo: {
				title: 'Femke De Muynck · Een rustige gids',
				description:
					'Coaching, e-books en kleine cursussen voor wie liever vertraagt dan versnelt. Begin waar je bent. De rest komt vanzelf.'
			},
			blocks: [
				b('hero', {
					eyebrow: 'Maison Bordeaux · 2026',
					title: 'Een leven met *tempo* —',
					scriptWord: 'jouw',
					scriptTail: '*tempo*.',
					lede: 'Coaching, e-books en kleine cursussen voor wie liever *vertraagt* dan versnelt. Begin waar je bent. De rest komt vanzelf.',
					primaryLabel: 'Ontdek de academy',
					primaryHref: '/academy',
					secondaryLabel: 'Lees een brief',
					secondaryHref: '/brieven',
					portraitMediaId: '',
					portraitLabel: 'Portret · 4:5',
					stamp: true
				}),
				b('chapters', {
					eyebrow: '— Wie we zijn —',
					title: 'Een rustige gids voor wie zichzelf wat *zachter* wil benaderen.',
					surface: 'paper',
					items: [
						{ title: 'Zacht, niet zwak.', body: 'We spreken zacht, maar zijn duidelijk. Vriendelijk is geen synoniem voor vaag: de structuur is stevig, de toon warm.' },
						{ title: 'Tempo & ritme.', body: 'We werken niet harder dan nodig. Ritme is belangrijker dan snelheid; herhaling belangrijker dan de grootste prestatie.' },
						{ title: 'Editorial, niet flashy.', body: 'Het leest als een boek: rust, witruimte, één italic stem. Geen pop-ups en geen schreeuwende beloften.' },
						{ title: 'Persoonlijk gemaakt.', body: 'Alles wat je hier vindt, is door mij geschreven, gefilmd en getest. In mijn tempo, en straks in het jouwe.' }
					]
				}),
				b('cta', {
					eyebrow: '— Cursus · Nº I —',
					title: 'Van posten naar *betaald* worden.',
					body: 'The Paid Creator Academy begeleidt je in zeven modules naar je eerste betaalde UGC-samenwerking. Gebaseerd op het systeem waarmee ik met meer dan honderd merken werkte.',
					label: 'Bekijk de academy',
					href: '/academy',
					logo: 'pca',
					surface: 'bordeaux'
				}),
				b('cards', {
					eyebrow: '— Brieven —',
					title: 'Eens per week. Soms een brief, soms een *stilte*.',
					source: 'brieven',
					items: [],
					linkLabel: 'Alle brieven',
					linkHref: '/brieven',
					surface: 'paper'
				}),
				b('quote', {
					quote: 'Wat als de weg geen *haast* heeft? Wat als je begin gewoon hier is, vandaag, en de rest komt vanzelf?',
					attribution: '',
					label: '— Tagline · V1 —',
					surface: 'ivoire'
				}),
				b('cards', {
					eyebrow: '— Gidsen & e-books —',
					title: 'Kleine boeken voor een *trager* begin.',
					source: 'gidsen',
					items: [],
					linkLabel: 'Alle gidsen',
					linkHref: '/gidsen',
					surface: 'hemel'
				}),
				b('newsletter', {
					eyebrow: '— Brief Nº · vrijdag —',
					title: 'Een brief in je inbox, *eens* per week.',
					body: 'Lees mee onder een warme drank, en zonder telefoon binnen handbereik. Uitschrijven kan altijd, met één klik.'
				})
			]
		},
		/* ------------------------------------------------ Over */
		{
			slug: 'over',
			title: 'Over Femke',
			system: true,
			seo: {
				title: 'Over Femke De Muynck',
				description: 'Coach, schrijver en gids voor wie zichzelf wat zachter wil leren benaderen.'
			},
			blocks: [
				b('section-header', {
					mark: '§ 01',
					eyebrow: 'Over',
					title: 'Wie ik *ben*.',
					epigraph: 'Femke begeleidt mensen die liever vertragen dan versnellen. Werk dat duurzaam voelt, in plaats van indrukwekkend.',
					surface: 'paper'
				}),
				b('prose', {
					eyebrow: '',
					title: '',
					body:
						'Femke De Muynck is coach, schrijver en gids voor wie zichzelf wat zachter wil leren benaderen. Vanuit Maison Bordeaux, haar werk en haar wereld, biedt ze een-op-een coaching, e-books en kleine cursussen die rust, ritme en richting centraal stellen.\n\nAls creator werkte ik met meer dan honderd merken. Niet omdat ik het grootste account had, maar omdat ik een *systeem* vond dat herhaalbaar was, en dat niet vroeg om elke dag harder te duwen.\n\nDat systeem deel ik nu in [The Paid Creator Academy](/academy). Geen schema dat moet kloppen; een uitnodiging om te luisteren naar wat al klopt.',
					dropCap: true,
					align: 'offset',
					surface: 'paper'
				}),
				b('chapters', {
					eyebrow: '— De belofte —',
					title: 'Wat je van mij mag *verwachten*.',
					surface: 'hemel',
					items: [
						{ title: 'Tempo dat klopt.', body: 'Je gaat zo snel als je leven toelaat. Er is geen achterstand.' },
						{ title: 'Ruimte om aan te komen.', body: 'Elke module begint met rust en eindigt met één concrete opdracht.' },
						{ title: 'Werk dat duurzaam voelt.', body: 'We bouwen iets dat je volhoudt, niet iets dat er alleen goed uitziet.' }
					]
				}),
				b('signature', { closing: 'Met warme groet,', name: 'Femke' })
			]
		},
		/* ------------------------------------------------ Academy (sales page, rebuilt from blocks) */
		{
			slug: 'academy',
			title: 'The Paid Creator Academy',
			system: true,
			seo: {
				title: 'The Paid Creator Academy · Femke De Muynck',
				description:
					'Een videocursus die je stap voor stap naar je eerste betaalde UGC-samenwerking begeleidt. 7 modules, 35 video’s, in jouw tempo.'
			},
			blocks: [
				b('course-hero', {
					eyebrow: 'The Paid Creator Academy',
					title: 'Je post al maanden. Je verdient er *niks* mee.',
					epigraph:
						'Dat ligt niet aan je volgers. Een videocursus die je, stap voor stap en in jouw tempo, naar je eerste betaalde UGC-samenwerking begeleidt.',
					primaryLabel: 'Bekijk de modules',
					primaryHref: '#curriculum',
					note: '7 modules · 35 video’s · levenslange toegang',
					proof: '100+ merksamenwerkingen'
				}),
				b('brand-strip', {
					label: 'Het systeem achter samenwerkingen met 100+ merken',
					brands: ['Maison Lumen', 'Atelier Noord', 'Sœur Studio', 'Oaklane', 'Bloei', 'Kade & Co']
				}),
				b('prose', {
					eyebrow: '— Laten we eerlijk zijn —',
					title: 'Het ligt niet aan *jou*.',
					body:
						'Je werkt hard. Je post elke dag. En toch komt er niets terug. Merken antwoorden niet op je berichten, of ze sturen een gratis product en noemen het een “samenwerking”.\n\nIntussen zie je creators met nauwelijks duizend volgers die er elke maand een inkomen mee verdienen. Het verschil is geen talent, geen geluk en geen bereik. Het verschil is een *systeem*. En een systeem kun je leren.',
					dropCap: true,
					align: 'offset',
					surface: 'paper'
				}),
				b('fit-list', {
					mark: '§ 02',
					title: 'Is dit (niet) voor *jou*?',
					epigraph: 'Eerlijk is beter dan overtuigend. Lees beide kolommen.',
					yesTitle: 'Dit is voor jou als',
					yes: [
						'je al post, maar nog nooit betaald werd voor je content',
						'merken je gratis producten sturen, zonder vergoeding',
						'je niet goed weet wat UGC is of hoe je ermee verdient',
						'je het spannend vindt om een prijs te noemen',
						'je niet weet wat je tegen een merk moet zeggen',
						'je denkt dat je eerst meer volgers nodig hebt'
					],
					noTitle: 'Dit is niet voor jou als',
					no: [
						'je een deal verwacht zonder zelf stappen te zetten',
						'je al consistent verdient met samenwerkingen',
						'je vooral meer volgers wil, geen inkomsten',
						'je niet gelooft dat het kan zonder groot publiek',
						'je wil dat iemand het werk voor je doet',
						'je binnen één week een deal verwacht'
					],
					surface: 'paper'
				}),
				b('system-steps', {
					mark: '§ 03',
					title: 'Drie stappen, *herhaalbaar*.',
					epigraph: 'Stel je voor: binnen acht weken pitch je een merk waar je al lang aan denkt. Je noemt je prijs. Je levert, van briefing tot factuur.',
					steps: [
						{ title: 'Positioneren.', body: 'Je kiest een richting en bouwt een portfolio dat laat zien wat je kan, ook zonder eerdere klanten.' },
						{ title: 'Pitchen.', body: 'Je benadert de juiste mensen met een korte, rustige pitch die over het merk gaat, niet over jou.' },
						{ title: 'Prijzen & leveren.', body: 'Je noemt een onderbouwde prijs, levert professioneel en factureert correct. En dan doe je het opnieuw.' }
					],
					surface: 'hemel'
				}),
				b('curriculum', {
					mark: '§ 04',
					title: 'Zeven modules, *één* richting.',
					epigraph: 'Vijf korte lessen per module. Je kijkt wanneer het jou past.'
				}),
				b('offer', {
					mark: '§ 05',
					title: 'Wat je *krijgt*.',
					epigraph: 'Eén cursus, één prijs, drie manieren om te betalen. Je ziet altijd het totaal.',
					inclusions: [
						{ label: '7 modules · 35 video’s', value: '' },
						{ label: 'Pitch-templates & e-mailscripts', value: 'waarde €197' },
						{ label: 'Prijscalculator & tariefgids', value: 'waarde €97' },
						{ label: 'Media kit-, contract- en factuursjablonen', value: 'waarde €147' },
						{ label: 'Toegang tot de privé community', value: '' },
						{ label: 'Levenslange toegang & updates', value: '' }
					],
					buttonLabel: 'Schrijf je in',
					guarantee:
						'Binnen 48 uur na aankoop van gedachten veranderd? Stuur een bericht en je krijgt je volledige bedrag terug. Zonder vragen.'
				}),
				b('testimonials', {
					mark: '§ 06',
					title: 'In hun *woorden*.',
					items: [
						{ quote: 'Ik had 1.400 volgers en dacht dat ik moest wachten. Zes weken later stuurde ik mijn eerste factuur. Rustig, zonder te pushen.', name: 'Lien', role: 'Creator · lifestyle' },
						{ quote: 'De module over prijzen was voor mij alles. Ik durf nu een bedrag te noemen zonder me te verontschuldigen.', name: 'Sara', role: 'Creator · beauty' },
						{ quote: 'Geen hype, geen druk. Gewoon een duidelijk systeem en iemand die zegt: begin waar je bent.', name: 'Jonas', role: 'Creator · food' }
					],
					surface: 'ivoire'
				}),
				b('author-note', {
					mark: '§ 07',
					title: 'Over *mij*.',
					body:
						'Ik ben Femke. Als creator werkte ik met meer dan honderd merken, zonder het grootste account en zonder elke dag te duwen.\n\nWat ik leerde, is dat betaald worden geen kwestie is van geluk. Het is een systeem: positioneren, pitchen, prijzen. Herhaalbaar, en in je eigen tempo.\n\nIn deze cursus deel ik dat systeem, met alle sjablonen die ik zelf gebruik.',
					signature: 'Femke',
					portraitMediaId: '',
					surface: 'paper'
				}),
				b('faq', {
					mark: '§ 08',
					title: 'Vragen, *rustig* beantwoord.',
					items: [
						{ q: 'Heb ik veel volgers nodig?', a: 'Nee. UGC gaat over content die je *voor* een merk maakt. Je bereik speelt nauwelijks een rol. Veel cursisten starten met minder dan 2.000 volgers.' },
						{ q: 'Hoeveel tijd moet ik vrijmaken?', a: 'Reken op twee tot drie uur per week. De lessen zijn kort; de opdrachten doe je wanneer het jou past.' },
						{ q: 'Hoe lang heb ik toegang?', a: 'Levenslang, inclusief toekomstige updates van de cursus.' },
						{ q: 'Kan ik in termijnen betalen?', a: 'Ja: in één keer (€997), in twee termijnen (2 × €525) of in drie termijnen (3 × €360). Je ziet altijd het totaal vóór je bevestigt.' },
						{ q: 'Zijn de prijzen inclusief btw?', a: 'De prijzen zijn exclusief 21% btw. Bij het afrekenen zie je de btw als aparte regel. Bedrijven met een geldig btw-nummer buiten België betalen geen Belgische btw.' },
						{ q: 'Wat als de cursus niet bij me past?', a: 'Binnen 48 uur na aankoop krijg je je volledige bedrag terug. Stuur gewoon een bericht.' },
						{ q: 'Krijg ik een factuur?', a: 'Ja, na elke betaling verschijnt een genummerde factuur in je account.' },
						{ q: 'Is er een community?', a: 'Ja, een besloten community waar je vragen stelt en je opdrachten deelt. Je vindt de link in je leeromgeving.' },
						{ q: 'Ik heb nog nooit gefilmd. Kan ik dit?', a: 'Ja. Module III begint bij je telefoon en daglicht. Meer heb je niet nodig.' },
						{ q: 'Wanneer kan ik starten?', a: 'Meteen na je betaling. Je krijgt direct toegang tot alle modules.' }
					],
					ctaLabel: 'Ik begin',
					ctaHref: '#aanbod',
					surface: 'paper'
				})
			]
		},
		/* ------------------------------------------------ Legal */
		legal('algemene-voorwaarden', 'Algemene voorwaarden', [
			'Deze voorwaarden gelden voor elke aankoop op femkedemuynck.com. *Demotekst: laat de definitieve versie nakijken door een jurist.*',
			'**Digitale inhoud.** Bij aankoop van een cursus geef je uitdrukkelijk toestemming om meteen toegang te krijgen. Je erkent dat je daardoor je wettelijk herroepingsrecht van 14 dagen verliest. Femke biedt wel vrijwillig een terugbetaling binnen 48 uur na aankoop.',
			'**Betaling in termijnen.** Bij betaling in termijnen worden de volgende termijnen automatisch geïnd. Mislukt een termijn, dan krijg je een herinnering en blijft je toegang 7 dagen actief. Daarna wordt je toegang gepauzeerd tot de betaling in orde is.',
			'**Prijzen.** Prijzen worden getoond exclusief btw; de btw staat als aparte regel bij het afrekenen.'
		]),
		legal('privacy', 'Privacybeleid', [
			'Wij verwerken alleen de gegevens die nodig zijn om je cursus, je facturen en (als je dat wil) onze brieven te leveren. *Demotekst.*',
			'**Verwerkers.** Cloudflare (hosting), Neon (database en opslag), Brevo (e-mail), de betaalprovider en Cloudflare Stream (video). Er worden geen advertentiepixels gebruikt.',
			'**Je rechten.** Je kan je gegevens altijd inkijken, laten aanpassen of laten verwijderen via [contact](/contact).'
		]),
		legal('cookies', 'Cookiebeleid', [
			'Deze website gebruikt alleen één functionele cookie om je ingelogd te houden. Er zijn geen tracking- of marketingcookies, dus ook geen cookiebanner.',
			'Bezoekersstatistieken worden zonder cookies verzameld.'
		]),
		legal('colofon', 'Colofon', [
			'Femke De Muynck Coaching · Maison Bordeaux · Gent, België.',
			'Ondernemingsnummer: BE 0000.000.000 (demo). E-mail: [femke@maisonbordeaux.be](mailto:femke@maisonbordeaux.be).',
			'Vormgeving volgens de Brand Kit Maison Bordeaux V1.0, mei MMXXVI.'
		])
	];
}

function legal(slug: string, title: string, paragraphs: string[]): SeedPage {
	return {
		slug,
		title,
		system: true,
		seo: { title: `${title} · Femke De Muynck`, description: title },
		blocks: [
			b('section-header', { mark: '§', eyebrow: 'Juridisch', title: `${title}.`, epigraph: '', surface: 'paper' }),
			b('prose', {
				eyebrow: '',
				title: '',
				body: paragraphs.map((p) => p.replace(/\*\*(.+?)\*\*/g, '*$1*')).join('\n\n'),
				dropCap: false,
				align: 'offset',
				surface: 'paper'
			})
		]
	};
}

/* ------------------------------------------------ Letters (brieven) and guides (gidsen) */
export interface SeedPost {
	kind: 'brief' | 'gids';
	slug: string;
	title: string;
	excerpt: string;
	minutes: number;
	daysAgo: number;
	body: Block[];
}

export function seedPosts(): SeedPost[] {
	return [
		{
			kind: 'brief',
			slug: 'de-week-dat-ik-niet-opstond-om-vijf-uur',
			title: 'De week dat ik niet opstond om vijf uur.',
			excerpt: 'Er bestaat een idee dat ochtenden heilig zijn. Ik geloof het al een tijd niet meer.',
			minutes: 4,
			daysAgo: 3,
			body: [
				b('prose', {
					body:
						'Er bestaat een idee dat ochtenden heilig zijn: dat wie vroeg opstaat, vooruit komt. Ik geloof het al een tijd niet meer.\n\nDeze week werkte ik vier ochtenden om negen uur, en ik kwam verder dan in maanden. Niet omdat ik harder werkte. Omdat ik *aankwam*.\n\nLees mee onder een warme drank, en zonder telefoon binnen handbereik.',
					dropCap: true,
					align: 'offset',
					surface: 'paper'
				}),
				b('signature', { closing: 'Tot volgende vrijdag,', name: 'Femke' })
			]
		},
		{
			kind: 'brief',
			slug: 'een-prijs-noemen-zonder-sorry',
			title: 'Een prijs noemen, zonder *sorry*.',
			excerpt: 'Over de zin die ik jarenlang aan elke offerte toevoegde, en waarom ik ermee stopte.',
			minutes: 5,
			daysAgo: 10,
			body: [
				b('prose', {
					body:
						'Jarenlang eindigde elke offerte die ik verstuurde met dezelfde zin: “Laat gerust weten als dit te veel is.”\n\nHet voelde vriendelijk. Het was vooral onzeker. Een prijs is geen vraag; het is een *voorstel*. Je mag het rustig neerleggen, en dan even stil zijn.',
					dropCap: true,
					align: 'offset',
					surface: 'paper'
				}),
				b('signature', { closing: 'Warm,', name: 'Femke' })
			]
		},
		{
			kind: 'brief',
			slug: 'ritme-is-geen-schema',
			title: 'Ritme is geen *schema*.',
			excerpt: 'Een schema zegt wat je moet doen. Een ritme vertelt je wanneer je mag rusten.',
			minutes: 3,
			daysAgo: 17,
			body: [
				b('prose', {
					body:
						'Een schema zegt wat je moet doen. Een ritme vertelt je ook wanneer je mag rusten.\n\nDeze maand probeer ik iets kleins: één dag per week zonder pitches, zonder montage, zonder cijfers. Gewoon *kijken* wat er komt.',
					dropCap: true,
					align: 'offset',
					surface: 'paper'
				})
			]
		},
		{
			kind: 'gids',
			slug: 'aankomen-in-stilte',
			title: 'Aankomen in *stilte*.',
			excerpt: 'Een korte gids over rust, ritme en richting. Gratis e-book, 24 pagina’s.',
			minutes: 25,
			daysAgo: 30,
			body: [
				b('prose', {
					body: 'Een korte gids over rust, ritme en richting. Vier hoofdstukken, elk met één oefening die je in tien minuten doet.\n\nJe ontvangt het e-book na je inschrijving voor de brieven.',
					dropCap: true,
					align: 'offset',
					surface: 'paper'
				}),
				b('newsletter', { eyebrow: '— Gratis e-book —', title: 'Ontvang de *gids*.', body: 'Je krijgt de gids in je inbox, samen met de wekelijkse brief. Uitschrijven kan altijd.' })
			]
		},
		{
			kind: 'gids',
			slug: 'je-eerste-pitch',
			title: 'Je eerste *pitch*.',
			excerpt: 'Vijf zinnen die een merk wél leest. Gratis werkblad bij The Paid Creator Academy.',
			minutes: 10,
			daysAgo: 45,
			body: [
				b('prose', {
					body: 'Een gratis werkblad met de opbouw van een pitch in vijf zinnen, plus drie voorbeelden.\n\nWil je verder? In [The Paid Creator Academy](/academy) werken we de hele weg uit, van positie tot factuur.',
					dropCap: false,
					align: 'offset',
					surface: 'paper'
				}),
				b('newsletter', { eyebrow: '— Gratis werkblad —', title: 'Ontvang het *werkblad*.', body: '' })
			]
		},
		{
			kind: 'gids',
			slug: 'een-leven-met-tempo',
			title: 'Een leven met *tempo*.',
			excerpt: 'Het e-book over werken in je eigen ritme. Verschijnt binnenkort.',
			minutes: 40,
			daysAgo: 60,
			body: [
				b('prose', {
					body: 'Het e-book over werken in je eigen ritme, in drie delen: aankomen, ordenen, laten.\n\nSchrijf je in voor de brieven en je hoort het als eerste.',
					dropCap: false,
					align: 'offset',
					surface: 'paper'
				}),
				b('newsletter', { eyebrow: '— Binnenkort —', title: 'Hoor het als *eerste*.', body: '' })
			]
		}
	];
}

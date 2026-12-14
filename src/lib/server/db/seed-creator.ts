// The creator pages, in Femke's own Dutch copy from byfxm.com/ugc and /socials.
// Everything below becomes ordinary CMS blocks: editable, reorderable, revisioned.
import type { Block } from '$lib/types';
import { uuidv7 } from '../crypto';
import {
	BRANDS,
	CAMPAIGNS,
	cdn,
	FEATURED,
	FEED,
	HOOKS,
	LIBRARY,
	MARQUEE,
	MEDIAKIT_CAMPAIGNS,
	MEDIAKIT_PHOTOS,
	ORGANIC,
	PILLARS,
	QUOTES,
	UGC_PHOTOS
} from './creator-data';
import type { SeedPage } from './seed-pages';

const b = (type: string, props: Record<string, unknown>): Block => ({ id: uuidv7(), type, props });

export const PORTRAIT = {
	ugcHero: cdn('6added40d542268bb41aa9a2.jpg'),
	kitHero: cdn('6adde4709c1511d5b9b739d7.jpg'),
	ugcAbout: [cdn('6addee4cc9d5b7168d70a6f9.jpg'), cdn('6addef0236aa4a07e8bbae1f.jpg')],
	kitAbout: [cdn('6adde487d542268bb41a0d7e.jpg'), cdn('6adde47a736386d0dcbc6be5.jpg')]
};
const EMAIL = 'ugc@byfxm.com';
const SOCIALS = [
	{ label: 'Instagram', href: 'https://www.instagram.com/byfxm/' },
	{ label: 'TikTok', href: 'https://www.tiktok.com/@byfxm' },
	{ label: 'YouTube', href: 'https://www.youtube.com/channel/UCyeSeaZVsGLObo9WSJ49vOA' }
];

export const marquee = () => b('logo-marquee', { label: 'Merken waarmee ik werkte', logos: MARQUEE.map(([name, logo]) => ({ name, logo: cdn(logo) })) });

const campaigns = (rows: string[][]) =>
	rows.map(([brand, views, caption, platform, link, video, poster]) => ({ brand, views, caption, platform, link, videoUrl: cdn(video), poster: cdn(poster) }));

const brandWall = () =>
	b('brand-wall', {
		eyebrow: 'Ze gingen je voor',
		title: 'Merken waarmee ik werkte',
		intro: 'Al meer dan 100 merken. Ga over een logo of tik erop om te zien wat we samen maakten.',
		featured: FEATURED.map(([name, note, logo]) => ({ name, note, logo: cdn(logo) })),
		brands: BRANDS.map(([name, niche, logo]) => ({ name, niche, logo: cdn(logo) })),
		anchor: 'merken'
	});

const contact = (title: string, body: string) =>
	b('contact-cta', {
		badge: 'Laten we praten',
		title,
		body,
		email: EMAIL,
		primaryLabel: 'Of gebruik het contactformulier',
		primaryHref: '/contact',
		links: [{ label: 'Media kit', href: '/mediakit' }, ...SOCIALS],
		anchor: 'contact'
	});

export function creatorPages(): SeedPage[] {
	return [
		/* ------------------------------------------------ UGC portfolio */
		{
			slug: 'ugc',
			title: 'UGC-portfolio',
			seo: {
				title: 'UGC-portfolio · Femke De Muynck',
				description: 'UGC creator uit Gent. Content die aanvoelt als organisch en verkoopt als een ad, voor beauty, fashion, food en lifestyle. 100+ merken.'
			},
			blocks: [
				b('arch-hero', {
					badgeLeft: 'UGC Portfolio 2026',
					badgeRight: 'Beauty · Fashion · Food · Lifestyle',
					portrait: PORTRAIT.ugcHero,
					nameTop: 'Femke',
					nameBottom: 'De Muynck',
					sideLeft: 'UGC creator · Evergem, België',
					sideRight: 'Content voor ads, socials & websites',
					taglineBefore: 'Content die aanvoelt als',
					scriptWord: 'organisch',
					taglineAfter: 'en verkoopt als een ad.',
					primaryLabel: 'Vind een video zoals de jouwe',
					primaryHref: '#portfolio',
					secondaryLabel: 'Bekijk mijn media kit',
					secondaryHref: '/mediakit',
					stats: [
						{ value: '100+', label: 'Merken waarmee ik werkte' },
						{ value: '9,1M', label: 'Views op mijn beste ad' },
						{ value: '7', label: 'Niches, van beauty tot food' },
						{ value: 'NL & EN', label: 'Nederlands, Engels music-only' }
					]
				}),
				marquee(),
				b('feature-cards', {
					eyebrow: 'Waarom merken mij boeken',
					title: 'Een marketeer achter de camera',
					items: [
						{ title: 'Gemaakt om te converteren', body: 'Een hook die de scroll stopt, je USP helder in beeld en een call to action die binnenkomt. Ik werkte drie jaar als digital marketing coördinator, dus ik weet wat een ad nodig heeft.', href: '', linkLabel: '' },
						{ title: 'Native, nooit gespeeld', body: 'Content die eruitziet alsof ze in de feed thuishoort, niet als reclame. Gefilmd op echte plekken, met een echte stem die je doelgroep vertrouwt.', href: '', linkLabel: '' },
						{ title: 'Vlot van briefing tot final', body: 'Een script ter goedkeuring voor ik film, twee feedbackrondes inbegrepen en duidelijke afspraken in een contract. Geen achterna zitten, geen verrassingen.', href: '', linkLabel: '' }
					]
				}),
				b('video-showcase', {
					badge: 'Bewezen resultaten',
					title: 'Ads die liepen',
					intro: 'UGC die ik voor merken maakte en die met mediabudget op mijn eigen account liep. Dezelfde aanpak steek ik in content voor jouw kanalen.',
					footnote: 'Content die overeind blijft met budget erachter. Precies wat je wil van UGC voor je ads.',
					variant: 'phone',
					items: campaigns(CAMPAIGNS),
					anchor: 'resultaten',
					surface: 'paper'
				}),
				b('video-library', {
					badge: 'UGC-portfolio',
					title: 'Vind een video zoals de jouwe',
					intro: 'Content die ik voor merken maakte, om in te zetten in hun ads, op hun socials en op hun website. Kies je niche en de stijl die je in gedachten hebt, en zie meteen wat ik voor jou kan maken.',
					initial: '15',
					items: LIBRARY.map(([brand, niche, styles, date, video, poster]) => ({ brand, niche, styles, date, videoUrl: cdn(video), poster: cdn(poster) })),
					anchor: 'portfolio'
				}),
				b('hook-test', {
					badge: 'Hooks testen',
					title: 'Eén video, vijf hooks',
					body: 'De eerste seconden bepalen of iemand blijft kijken. Daarom kan ik voor dezelfde video meerdere openingen filmen, zodat je test welke hook het best scoort, zonder opnieuw te filmen.',
					example: 'Voorbeeld: Accountable, vijf hooks op één video.',
					items: HOOKS.map(([video, poster]) => ({ videoUrl: cdn(video), poster: cdn(poster) }))
				}),
				b('polaroid-gallery', {
					eyebrow: 'UGC-fotografie',
					title: 'Beelden die verkopen',
					intro: 'Lifestyle- en productfoto’s voor je ads, je website, je productpagina’s en je socials. Door mij gefotografeerd en gestyled.',
					items: UGC_PHOTOS.map(([caption, image]) => ({ caption, image: cdn(image) })),
					backdrop: 'stripes'
				}),
				brandWall(),
				b('services', {
					badge: 'Wat je krijgt',
					title: 'Eén video, volledig verzorgd',
					includedLabel: 'Altijd inbegrepen · elke UGC-video',
					included: [
						{ title: 'Concept & script', body: 'Uitgeschreven op basis van je briefing, ter goedkeuring voor ik film.' },
						{ title: 'Filmen & editen', body: 'Gefilmd, gemonteerd en klaar om te posten.' },
						{ title: '2 feedbackrondes', body: 'Aanpassingen tot de video precies goed zit.' }
					],
					extrasLabel: 'Extra’s · haal er meer uit',
					extras: [
						{ title: 'Extra hooks', body: 'Meerdere openingen om te A/B-testen.' },
						{ title: 'Raw footage', body: 'Alle ruwe clips, voor je eigen edits.' },
						{ title: 'UGC-foto’s', body: 'Lifestyle- en productfoto’s.' },
						{ title: 'Gebruiksrechten voor ads', body: 'Zet de video in als ad, per maand of als buyout.' },
						{ title: 'Op mijn profiel', body: 'Ook gepost op mijn Instagram of TikTok.' },
						{ title: 'Pakketprijs', body: 'Meerdere video’s of extra’s, één prijs.' }
					],
					priceTitle: 'Tarieven op aanvraag',
					priceBody: 'Elke samenwerking krijgt een offerte op maat, op basis van deliverables, extra’s en timing. Voice-overs in het Nederlands, music-only video’s voor Engelstalige merken.',
					anchor: 'aanbod'
				}),
				b('process-steps', {
					badge: 'Zo werk ik',
					title: 'Van briefing tot final',
					intro: '',
					items: [
						{ title: 'Deliverables', body: 'We spreken af wat je nodig hebt: aantal video’s, extra’s, gebruiksrechten en timing.', tag: 'Start' },
						{ title: 'Contract', body: 'Alles staat zwart op wit in een contract, zodat we allebei weten waar we aan toe zijn.', tag: 'Afspraken' },
						{ title: 'Briefing & pakket', body: 'Je stuurt de briefing en het product, zodat ik meteen kan beginnen zodra het script goed zit.', tag: 'Voorbereiding' },
						{ title: 'Script', body: 'Op basis van je briefing schrijf ik een script en stuur ik het ter goedkeuring door.', tag: 'Goedkeuring' },
						{ title: 'Filmen & editen', body: 'Script goedgekeurd? Dan film ik meteen, edit ik de video en stuur ik de eerste versie door.', tag: 'Productie' },
						{ title: 'Feedback & final', body: 'Jij geeft feedback, ik pas aan (2 rondes inbegrepen). Video goedgekeurd? Dan stuur ik mijn factuur.', tag: 'Oplevering' },
						{
							title: 'Samen verder',
							body: 'De final hoeft geen eindpunt te zijn. Ik denk graag mee over je volgende stap: nieuwe hooks om te testen, content voor je volgende campagne of een vaste samenwerking met maandelijkse content. Zo bouwen we verder op wat werkt.',
							tag: 'Lange termijn'
						}
					],
					footTitle: '',
					footBody: '',
					anchor: 'werkwijze'
				}),
				b('review-cards', { badge: 'Feedback van klanten', title: 'Wat merken zeggen', items: QUOTES.map(([quote, who]) => ({ quote, who })) }),
				b('about-polaroids', {
					imageOne: PORTRAIT.ugcAbout[0],
					captionOne: 'Ghent',
					imageTwo: PORTRAIT.ugcAbout[1],
					captionTwo: 'UGC',
					greeting: 'Hi, ik ben Femke',
					title: 'Eerst marketeer, dan creator',
					body: 'Ik ben fulltime UGC creator uit Gent. Daarvoor werkte ik drie jaar als digital marketing coördinator en beheerde ik de socials en campagnes van andere merken. Ik maak dus niet gewoon mooie video’s, ik maak content met een doel.\n\nVan skincare en haircare tot fashion, food, apps en tech: ik maakte al content voor meer dan 100 merken. Benieuwd wat ik op mijn eigen kanalen maak? Neem een kijkje in mijn [media kit](/mediakit).',
					tags: ['Uit Gent', 'Nederlandse voice-over', 'Engels music-only', 'Fulltime sinds 2025'],
					anchor: 'over'
				}),
				contact('Laten we content maken die verkoopt', 'Stuur me je briefing of je idee. Ik kom bij je terug met een voorstel.')
			]
		},

		/* ------------------------------------------------ Media kit */
		{
			slug: 'mediakit',
			title: 'Media kit',
			seo: {
				title: 'Media kit 2026 · Femke De Muynck',
				description: 'Content creator en influencer uit Gent. 20K+ volgers op Instagram, TikTok en YouTube, 717K views per maand, 100+ merken in beauty, fashion & lifestyle.'
			},
			blocks: [
				b('arch-hero', {
					badgeLeft: 'Media Kit 2026',
					badgeRight: 'Beauty · Fashion · Lifestyle',
					portrait: PORTRAIT.kitHero,
					nameTop: 'Femke',
					nameBottom: 'De Muynck',
					sideLeft: 'Content creator · Influencer · Evergem, België',
					sideRight: '100+ merken in beauty, fashion & lifestyle',
					taglineBefore: 'Veel te ambitieus voor een',
					scriptWord: 'realistisch',
					taglineAfter: 'leven.',
					primaryLabel: 'Bekijk de cijfers',
					primaryHref: '#cijfers',
					secondaryLabel: 'UGC-portfolio',
					secondaryHref: '/ugc',
					stats: [
						{ value: '20K+', label: 'Volgers op 3 platformen' },
						{ value: '717K', label: 'Views op Instagram / 30 dagen' },
						{ value: '5,8%', label: 'Engagement rate Instagram' },
						{ value: '100+', label: 'Merken' }
					]
				}),
				marquee(),
				b('about-polaroids', {
					imageOne: PORTRAIT.kitAbout[0],
					captionOne: 'Ghent',
					imageTwo: PORTRAIT.kitAbout[1],
					captionTwo: '2026',
					greeting: 'Hi, ik ben Femke',
					title: 'Marketeer én creator in één',
					body: 'Ik ben 26 en kom uit Gent. Wat begon als een droom naast mijn job, werd in 2025 mijn fulltime bedrijf. Sinds 2023 post ik elke dag op sociale media, en ben ik heel transparant en eerlijk. Zo bouw ik stap voor stap aan mijn droomleven, en mijn publiek is er elke dag bij.\n\nVoor ik fulltime ging, werkte ik drie jaar als digital marketing coördinator en beheerde ik de socials van andere merken. Daarom denk ik als een marketeer en maak ik content als een creator, en daarom blijft mijn content overeind als er budget achter staat.\n\nIk koop liever minder, maar wel kwaliteit. En ik vertel altijd eerlijk waarom ik iets koop en of het echt de moeite waard is. Daarom vertrouwen mijn volgers mijn aanbevelingen: wat ik aanraad, gebruik ik ook echt.',
					tags: ['Uit Gent', 'Content in het Nederlands', 'Fulltime sinds 2025', 'Elke dag posten sinds 2023'],
					anchor: 'over'
				}),
				b('audience-arch', {
					badge: 'Mijn publiek',
					title: 'Wie er kijkt',
					body: 'Ambitieuze vrouwen in België en Nederland, die iets van zichzelf bouwen en bewust kiezen waar hun geld naartoe gaat.',
					quote: 'Ze komen niet voor tutorials. Ze komen voor mijn eerlijke mening: waarom ik iets kies, of het de moeite waard is en wat het mij oplevert.',
					note: 'Exacte cijfers per platform hieronder ↓',
					archLabel: 'mijn mensen',
					traits: [
						{ title: 'Vooral vrouwen', label: 'Op elk platform' },
						{ title: '18 tot 34', label: 'Kerngroep' },
						{ title: 'België & NL', label: 'Nederlandstalig' },
						{ title: 'Kiest kwaliteit', label: 'Beauty · Fashion · Lifestyle' }
					]
				}),
				b('platform-stats', {
					eyebrow: 'De cijfers',
					title: 'Bereik & resultaten',
					platforms: [
						{
							name: 'Instagram',
							handle: '@byfxm',
							href: 'https://www.instagram.com/byfxm/',
							headline: '8.809',
							headlineLabel: 'Volgers (+3,4% / 30 dagen)',
							tiles: ['5,8% | Engagement rate', '207K | Bereikte accounts / 30 dagen', '717K | Views / 30 dagen', '72% | Bereik bij niet-volgers', '1,2K | Gem. story views', '15K | Profielbezoeken / 30 dagen'],
							bars: ['Vrouwen | 86', '18 tot 34 jaar | 70', 'België | 43', 'Nederland | 19'],
							note: 'Engagement rate = interacties ÷ bereikte accounts, laatste 30 dagen. Reels zorgen voor 66% van mijn views. Gemiddeldes over mijn laatste 9 organische reels: 6,8K views, 19 sec kijktijd en 165 interacties per reel.'
						},
						{
							name: 'TikTok',
							handle: '@byfxm',
							href: 'https://www.tiktok.com/@byfxm',
							headline: '11.200',
							headlineLabel: 'Volgers',
							tiles: ['4,9% | Engagement rate (organisch)', '12.532 | Gem. views per video', '4.933 | Mediaan views per video', '73K | Beste recente organische video', '345,9K | Likes in totaal', '18 sec | Gem. kijktijd per video'],
							bars: ['Vrouwen | 80', '18 tot 34 jaar | 75', 'België | 71', 'Nederland | 13'],
							note: 'Gemeten over mijn laatste 18 organische video’s (15/09 tot 19/10/2026). Betaalde posts niet meegeteld. Engagement = likes + reacties ÷ views. Publiek = volgers.'
						},
						{
							name: 'YouTube',
							handle: 'YouTube',
							href: 'https://www.youtube.com/channel/UCyeSeaZVsGLObo9WSJ49vOA',
							headline: '666',
							headlineLabel: 'Abonnees',
							tiles: ['35.626 | Views / 28 dagen', '10K | Kijkers per maand', '139 | Uren kijktijd / 28 dagen', '88% | Nieuwe kijkers', '14 sec | Gem. weergaveduur', '84% | Views via de Shorts-feed'],
							bars: ['Vrouwen | 68', '25 tot 44 jaar | 60', 'België | 32', 'Nederland | 16'],
							note: 'Een snel groeiend kanaal: Shorts zorgden voor 61% meer views dan de 28 dagen ervoor. De meeste creators in BE/NL zitten nog niet op YouTube.'
						}
					],
					updated: 'oktober 2026',
					anchor: 'cijfers'
				}),
				b('quote', { quote: 'Ik bouw aan het leven waar ik altijd van droomde, *stap voor stap*.', attribution: 'Femke', label: 'Waarom mensen mij volgen', surface: 'bordeaux' }),
				b('video-showcase', {
					badge: 'Campagnes',
					title: 'Betaalde samenwerkingen',
					intro: 'Deze campagnes liepen met mediabudget erachter. De cijfers zijn dus campagneresultaten, geen organisch bereik.',
					footnote: 'Mijn content werkt als advertentie. Merken die budget achter mijn werk zetten, bereiken veel meer dan alleen mijn eigen publiek.',
					variant: 'phone',
					items: campaigns(MEDIAKIT_CAMPAIGNS),
					anchor: 'campagnes',
					surface: 'paper'
				}),
				b('video-showcase', {
					badge: 'Organische content',
					title: 'Gemaakt voor mijn eigen feed',
					intro: 'Hier zit geen budget achter. Dit is wat mijn eigen publiek bekijkt, bewaart en deelt. Tik op een video om hem af te spelen, of open hem op het platform.',
					footnote: '',
					variant: 'polaroid',
					items: ORGANIC.map(([platform, views, caption, brand, link, video, poster]) => ({ brand, views, caption, platform, link, videoUrl: cdn(video), poster: cdn(poster) })),
					anchor: 'organisch',
					surface: 'ivoire'
				}),
				b('polaroid-gallery', {
					eyebrow: 'Fotografie',
					title: 'Beelden met een verhaal',
					intro: 'Naast video maak ik aesthetic outfit-, product- en lifestylefoto’s voor carousels op mijn profiel, voor merken zoals NA-KD. Scroll door mijn feed en voel de vibe.',
					items: MEDIAKIT_PHOTOS.map(([caption, image]) => ({ caption, image: cdn(image) })),
					backdrop: 'stripes'
				}),
				b('feed-grid', {
					name: 'Femke De Muynck',
					bio: 'Veel te ambitieus voor een “realistisch” leven',
					avatar: PORTRAIT.kitHero,
					stats: ['20K+ | volgers', '100+ | merken', '2023 | elke dag'],
					handle: 'Volg @byfxm',
					href: 'https://www.instagram.com/byfxm/',
					images: FEED.map((f) => ({ image: cdn(f) }))
				}),
				brandWall(),
				b('pillars', {
					badge: 'Contentpijlers',
					title: 'Waar ik over praat',
					intro: 'Elke post past in één van vier pijlers. Klik op een pijler voor voorbeelden en de merken die erbij passen.',
					items: PILLARS,
					footnote: 'Staat jouw merk er niet tussen? Elk merk dat bij mijn publiek past, krijgt zijn eigen invalshoek.'
				}),
				b('process-steps', {
					badge: 'Samenwerken',
					title: 'Zo kunnen we samenwerken',
					intro: '',
					items: [
						{ title: 'Instagram Reel', body: 'Gepost op mijn profiel, gemaakt om aandacht vast te houden en saves te scoren.', tag: '' },
						{ title: 'TikTok', body: 'Native storytelling recht in de camera, voor een BE/NL publiek.', tag: '' },
						{ title: 'Story set', body: 'Een reeks stories met een duidelijke verhaallijn en een link.', tag: '' },
						{ title: 'Carousel', body: 'Een aesthetic fotocarousel op mijn profiel, door mij gefotografeerd en gestyled.', tag: '' },
						{ title: 'YouTube', body: 'Een Short of een integratie in een lange video, die veel langer blijft scoren.', tag: '' },
						{ title: 'Gebruiksrechten voor ads', body: 'Zet mijn content in als paid social op je eigen kanalen, of via whitelisting.', tag: '' },
						{ title: 'Ambassadeurschap', body: 'Terugkerende content over meerdere maanden op mijn platformen, zodat mijn publiek je merk echt leert kennen.', tag: 'Meeste impact' }
					],
					footTitle: 'Tarieven op aanvraag',
					footBody: 'Elke campagne krijgt een offerte op maat, op basis van deliverables, gebruiksrechten en timing. Contenttaal: Nederlands.',
					anchor: 'samenwerken'
				}),
				contact('Laten we iets maken dat het kijken waard is', 'Vertel me over je merk en je campagne. Ik kom bij je terug met een voorstel op maat.')
			]
		}
	];
}

/** Home in the new look: arched hero, logo band and three ways to work together. */
export function homeCreatorBlocks(): Block[] {
	return [
		b('arch-hero', {
			badgeLeft: 'Femke De Muynck · 2026',
			badgeRight: 'UGC · Media kit · Academy',
			portrait: PORTRAIT.kitHero,
			nameTop: 'Femke',
			nameBottom: 'De Muynck',
			sideLeft: 'Content creator & UGC expert · Evergem, België',
			sideRight: 'Content die verkoopt, en een academy die het je leert',
			taglineBefore: 'Veel te ambitieus voor een',
			scriptWord: 'realistisch',
			taglineAfter: 'leven.',
			primaryLabel: 'Werk met mij',
			primaryHref: '/ugc',
			secondaryLabel: 'Ontdek de academy',
			secondaryHref: '/academy',
			stats: [
				{ value: '100+', label: 'Merken waarmee ik werkte' },
				{ value: '9,1M', label: 'Views op mijn beste ad' },
				{ value: '20K+', label: 'Volgers op 3 platformen' },
				{ value: '5,8%', label: 'Engagement rate Instagram' }
			]
		}),
		marquee(),
		b('feature-cards', {
			eyebrow: 'Drie manieren om samen te werken',
			title: 'Kies je *ingang*',
			items: [
				{ title: 'UGC voor je merk', body: 'Video’s en foto’s voor je ads, socials en website. 174 voorbeelden, te filteren op niche en stijl.', href: '/ugc', linkLabel: 'Bekijk het portfolio' },
				{ title: 'Op mijn kanalen', body: '20K+ volgers op Instagram, TikTok en YouTube. Reels, TikToks, stories en ambassadeurschappen.', href: '/mediakit', linkLabel: 'Bekijk de media kit' },
				{ title: 'Leer het zelf', body: 'The Paid Creator Academy: het systeem achter samenwerkingen met 100+ merken, in jouw tempo.', href: '/academy', linkLabel: 'Ontdek de academy' }
			]
		})
	];
}

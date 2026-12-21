// The Paid Creator Academy: demo course data for the learning area (7 modules, 35 lessons).
// The real course has 8 modules (see seed-voice.ts and her sales page); update with Femke's lesson list.

export interface SeedLesson {
	title: string;
	minutes: number;
	body: string;
	preview?: boolean;
	resources?: Array<{ label: string; fileType: 'PDF' | 'DOCX' | 'XLSX'; sizeKb: number }>;
}
export interface SeedModule {
	title: string;
	summary: string;
	lessons: SeedLesson[];
}

export const courseModules: SeedModule[] = [
	{
		title: 'Het fundament',
		summary: 'Wat UGC écht is, wat merken kopen, en waarom je volgers er minder toe doen dan je denkt.',
		lessons: [
			{
				title: 'Welkom: zo werk je met deze cursus',
				minutes: 6,
				preview: true,
				body: 'Een korte rondleiding. Je hoeft niets in één keer te doen: elke les is kort, en elke module eindigt met één opdracht. Neem gerust een pauze tussen de modules.\n\nIn deze les zie je hoe de cursus is opgebouwd, waar je de werkbladen vindt en hoe je de community gebruikt.',
				resources: [{ label: 'Werkboek module I', fileType: 'PDF', sizeKb: 840 }]
			},
			{
				title: 'Wat UGC is (en wat het niet is)',
				minutes: 12,
				preview: true,
				body: 'User-generated content is content die je *voor* een merk maakt, niet *op* je eigen kanaal. Dat verschil verandert alles: je verkoopt vakmanschap, geen bereik.'
			},
			{
				title: 'Waarom merken betalen voor content',
				minutes: 10,
				body: 'Merken hebben elke week nieuwe, geloofwaardige video’s nodig voor advertenties, productpagina’s en social. Jij lost dat probleem op.'
			},
			{
				title: 'Volgers zijn niet de valuta',
				minutes: 9,
				body: 'Creators met 1.000 volgers verdienen soms meer dan accounts met 50.000. We kijken waarom, en wat dat betekent voor jouw start.'
			},
			{
				title: 'Je eerste opdracht: je startpunt',
				minutes: 7,
				body: 'Je schrijft op waar je vandaag staat. Geen oordeel, alleen een vertrekpunt waar je later naar kunt terugkijken.',
				resources: [{ label: 'Startpunt-werkblad', fileType: 'DOCX', sizeKb: 64 }]
			}
		]
	},
	{
		title: 'Je positie',
		summary: 'Een niche die bij je past en een profiel dat merken in tien seconden begrijpen.',
		lessons: [
			{ title: 'Een niche kiezen zonder jezelf klein te maken', minutes: 14, body: 'Een niche is geen hokje maar een richting. We zoeken het snijpunt van wat je graag maakt en wat merken zoeken.' },
			{ title: 'De merken die bij jou passen', minutes: 11, body: 'Je maakt een lijst van twintig merken die je al gebruikt of bewondert. Dat wordt je eerste pitchlijst.', resources: [{ label: 'Merkenlijst-sjabloon', fileType: 'XLSX', sizeKb: 38 }] },
			{ title: 'Je creatorprofiel in één zin', minutes: 8, body: 'Wie ben je, voor wie maak je content, en wat levert dat op? Eén zin die je overal kunt gebruiken.' },
			{ title: 'Je socials als etalage', minutes: 10, body: 'Je bio, je highlights, je vastgepinde berichten: kleine aanpassingen die een merk laten zien dat je professioneel werkt.' },
			{ title: 'Opdracht: je positie op papier', minutes: 6, body: 'Je vult het positie-canvas in en deelt het (als je wil) in de community.' }
		]
	},
	{
		title: 'Je portfolio',
		summary: 'Content die merken willen kopen, ook als je nog geen enkele betaalde opdracht had.',
		lessons: [
			{ title: 'Wat een goede UGC-video maakt', minutes: 15, body: 'Hook, probleem, product, gevoel. We ontleden vijf video’s die het goed doen, en waarom.' },
			{ title: 'Filmen met wat je al hebt', minutes: 12, body: 'Je telefoon, daglicht en een rustige hoek. Meer heb je niet nodig om te beginnen.' },
			{ title: 'Spec-content: portfolio zonder klant', minutes: 13, body: 'Je maakt drie video’s voor producten die je al hebt. Zo toon je wat je kan, voor iemand erom vraagt.' },
			{ title: 'Monteren in je eigen tempo', minutes: 16, body: 'Een eenvoudige workflow in CapCut: knippen, ondertitels, muziek. Geen effecten die afleiden.' },
			{ title: 'Je portfolio-pagina bouwen', minutes: 9, body: 'Eén overzichtelijke pagina met je beste werk, je profiel en een manier om je te contacteren.', resources: [{ label: 'Portfolio-checklist', fileType: 'PDF', sizeKb: 210 }] }
		]
	},
	{
		title: 'Je pitch',
		summary: 'Merken benaderen zonder te smeken, met berichten die gelezen worden.',
		lessons: [
			{ title: 'Waarom je DM’s onbeantwoord blijven', minutes: 9, body: 'De meeste pitches gaan over de creator. Een goede pitch gaat over het merk.' },
			{ title: 'De juiste persoon vinden', minutes: 11, body: 'Marketing, social of e-commerce? Hoe je de mensen vindt die over content beslissen.' },
			{ title: 'De pitch-e-mail, zin per zin', minutes: 14, body: 'We schrijven samen een pitch van vijf zinnen. Kort, concreet, met een duidelijke volgende stap.', resources: [{ label: 'Pitch-templates (6 varianten)', fileType: 'DOCX', sizeKb: 96 }] },
			{ title: 'Opvolgen zonder op te dringen', minutes: 8, body: 'Een rustige opvolging na zeven dagen. Wat je schrijft, en wanneer je loslaat.' },
			{ title: 'Opdracht: je eerste vijf pitches', minutes: 6, body: 'Je verstuurt vijf pitches uit je merkenlijst. Niet meer. Vijf is genoeg om te leren.' }
		]
	},
	{
		title: 'Je prijs',
		summary: 'Tarieven, pakketten en een prijs durven noemen: kalm en onderbouwd.',
		lessons: [
			{ title: 'Waarom “gratis product” geen samenwerking is', minutes: 10, body: 'Wat je weggeeft als je voor een product werkt, en hoe je dat vriendelijk weigert.' },
			{ title: 'Je tarief berekenen', minutes: 15, body: 'Tijd, ervaring, gebruiksrechten: een eenvoudige formule voor je eerste prijs.', resources: [{ label: 'Prijscalculator', fileType: 'XLSX', sizeKb: 52 }] },
			{ title: 'Pakketten die merken makkelijk kopen', minutes: 12, body: 'Eén video, drie video’s, een maandpakket. Waarom keuze helpt.' },
			{ title: 'Onderhandelen zonder ongemak', minutes: 13, body: 'Wat je zegt als een merk je prijs te hoog vindt. Spoiler: je hoeft niet meteen te zakken.' },
			{ title: 'Gebruiksrechten en exclusiviteit', minutes: 11, body: 'Organisch, paid, whitelisting: wat het betekent en wat het kost.' }
		]
	},
	{
		title: 'De samenwerking',
		summary: 'Van briefing tot factuur: professioneel leveren, zonder stress.',
		lessons: [
			{ title: 'Een briefing lezen (en vragen stellen)', minutes: 10, body: 'Welke vragen je altijd stelt voor je begint te filmen.' },
			{ title: 'Afspraken en contracten', minutes: 14, body: 'Een eenvoudig contract dat jou en het merk beschermt.', resources: [{ label: 'Contractsjabloon', fileType: 'DOCX', sizeKb: 74 }] },
			{ title: 'Leveren, feedback en revisies', minutes: 12, body: 'Hoe je levert, hoeveel revisies je aanbiedt, en hoe je feedback ontvangt zonder jezelf te verliezen.' },
			{ title: 'Factureren als creator in België', minutes: 13, body: 'Btw, je ondernemingsnummer en een factuur die klopt. (Geen fiscaal advies: check altijd met je boekhouder.)', resources: [{ label: 'Factuursjabloon', fileType: 'DOCX', sizeKb: 58 }] },
			{ title: 'Je media kit', minutes: 9, body: 'Een media kit van twee pagina’s die je na elke opdracht bijwerkt.', resources: [{ label: 'Media kit-template', fileType: 'PDF', sizeKb: 1240 }] }
		]
	},
	{
		title: 'Je ritme',
		summary: 'Van één deal naar werk dat duurzaam voelt: terugkerende klanten, een vast ritme, rust.',
		lessons: [
			{ title: 'Van eenmalig naar terugkerend', minutes: 11, body: 'Hoe een eerste opdracht een tweede wordt, zonder te pushen.' },
			{ title: 'Je weekritme als creator', minutes: 10, body: 'Pitchen, maken, leveren, rusten. Een week die je volhoudt.' },
			{ title: 'Je cijfers bijhouden', minutes: 8, body: 'Een eenvoudig overzicht van pitches, antwoorden en inkomsten. Niet om te jagen, wel om te leren.' },
			{ title: 'Wanneer je je prijs verhoogt', minutes: 9, body: 'De signalen dat het tijd is, en hoe je het aan bestaande klanten vertelt.' },
			{ title: 'Afsluiting: waar je nu staat', minutes: 7, body: 'Je kijkt terug naar je startpunt uit module I. Neem even de tijd. Dit is jouw werk.' }
		]
	}
];

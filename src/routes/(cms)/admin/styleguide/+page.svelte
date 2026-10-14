<!--
	/admin/styleguide: every token and primitive, rendered live. This is the Phase 1 exit page
	("Femke signs off the styleguide") and doubles as her preview of the brand on the web.
-->
<script lang="ts">
	import PageHeader from '$lib/components/cms/PageHeader.svelte';
	import { Accordion, Button, Card, Checkbox, Dialog, Divider, Field, Input, Link, Radio, Select, Stamp, StatusBadge, Stripes, Tag, Textarea, toast } from '$lib/components/ui';
	import { Logo, SectionHeader, Signature, StripedFrame } from '$lib/components/editorial';
	import ProgressLine from '$lib/components/academy/ProgressLine.svelte';

	const colors = [
		{ name: 'Bordeaux', token: 'bordeaux', hex: '#6E1E2A', role: 'Main · 25% · stem, titels, knoppen, hairlines', cls: 'bg-bordeaux text-ivoire' },
		{ name: 'Hemel', token: 'hemel', hex: '#94B1C8', role: 'Secondary · 10% · rustpunt, vlakken. Nooit tekst.', cls: 'bg-hemel text-espresso' },
		{ name: 'Ivoire', token: 'ivoire', hex: '#EDE6CE', role: 'Whisper · 6% · warmte, labels. Nooit een knop.', cls: 'bg-ivoire text-bordeaux' },
		{ name: 'Espresso', token: 'espresso', hex: '#1F1612', role: 'Contrast · 4% · lopende tekst, vervangt zwart', cls: 'bg-espresso text-paper' },
		{ name: 'Paper', token: 'paper', hex: '#FBF7EB', role: 'Canvas · 55% · vervangt wit, overal', cls: 'bg-paper text-bordeaux border border-line-soft' }
	];
	const contrast = [
		['Espresso op Paper', '16,6 : 1', 'Lopende tekst, alle groottes'],
		['Bordeaux op Paper', '10,4 : 1', 'Titels, links, knoppen, hairlines'],
		['Ivoire op Bordeaux', '8,9 : 1', 'Aanbod-blokken, tekst op primaire knop'],
		['Espresso op Hemel', '7,9 : 1', 'Tekst in Hemel-vlakken'],
		['Bordeaux op Hemel', '5,0 : 1', 'AA, maar krap: tekst ≥ 16px'],
		['Paper op Hemel', '2,1 : 1', 'Faalt. Hemel is nooit tekst of focusring']
	];
	const scale = [
		{ role: 'H1', spec: '68/64 px · italic 300', cls: 'type-h1', text: 'Een leven met tempo.' },
		{ role: 'H2', spec: '44/46 px · italic 400', cls: 'type-h2', text: 'Beginnen zonder druk.' },
		{ role: 'H3', spec: '28/32 px · roman 500', cls: 'type-h3', text: 'De eerste week — aankomen.' },
		{ role: 'Epigraaf', spec: '22 px · italic 400', cls: 'type-epigraph', text: 'Wat als de weg geen haast heeft?' },
		{ role: 'Body', spec: '16/26 web · 14/22 UI', cls: 'text-body', text: 'Een cursus is geen race. Hij begint waar jij bent en gaat zo ver mee als je tempo toelaat.' },
		{ role: 'Eyebrow', spec: '11 px · caps · 0.28em', cls: 'type-eyebrow text-bordeaux', text: '— Module 01 · Aankomen —' },
		{ role: 'Numeraal', spec: 'Cormorant italic 300', cls: 'type-numeral', text: '07.' }
	];
	let dialogOpen = $state(false);
	let radio = $state('a');
</script>

<svelte:head><title>Styleguide · Beheer</title></svelte:head>

<PageHeader eyebrow="Systeem" title="Styleguide · Maison Bordeaux" description="Alle tokens en bouwstenen, live gerenderd. Wat je hier ziet, is wat de site gebruikt." />

<div class="flex flex-col gap-16 py-10 text-body">
	<!-- Logo -->
	<section>
		<p class="type-eyebrow mb-6 text-bordeaux">§ 02 · Logo-systeem</p>
		<div class="grid gap-6 md:grid-cols-3">
			<div class="flex aspect-[4/3] flex-col items-center justify-center gap-4 border border-line-soft"><Logo variant="primary" width={200} /><span class="type-eyebrow text-ink-soft">Primaire mark · min 80px</span></div>
			<div class="flex aspect-[4/3] flex-col items-center justify-center gap-4 border border-line-soft"><Logo variant="long" width={240} /><span class="type-eyebrow text-ink-soft">Lange lockup · min 64px</span></div>
			<div class="flex aspect-[4/3] flex-col items-center justify-center gap-4 border border-line-soft"><Logo variant="mono" width={120} /><span class="type-eyebrow text-ink-soft">Monogram · min 32px</span></div>
		</div>
		<div class="mt-6 grid gap-6 sm:grid-cols-2">
			<div class="flex aspect-[2/1] items-center justify-center bg-bordeaux"><img src="/brand/pca-logo-primary-ivoire.svg" alt="The Paid Creator Academy op Bordeaux" class="w-56" /></div>
			<div class="flex aspect-[2/1] items-center justify-center bg-ivoire"><img src="/brand/pca-logo-primary-bordeaux.svg" alt="The Paid Creator Academy op Ivoire" class="w-56" /></div>
		</div>
	</section>

	<!-- Colours -->
	<section>
		<p class="type-eyebrow mb-6 text-bordeaux">§ 03 · Kleuren · Paper 55 · Bordeaux 25 · Hemel 10 · Ivoire 6 · Espresso 4</p>
		<div class="grid gap-px sm:grid-cols-5">
			{#each colors as c (c.token)}
				<div class="flex min-h-44 flex-col justify-between p-4 {c.cls}">
					<span class="type-eyebrow opacity-80">--color-{c.token}</span>
					<span><span class="block font-display text-3xl italic">{c.name}</span><span class="font-mono text-caption">{c.hex}</span></span>
				</div>
			{/each}
		</div>
		<ul class="mt-4 grid gap-2 text-ui sm:grid-cols-5">
			{#each colors as c (c.token)}<li class="text-ink-soft">{c.role}</li>{/each}
		</ul>
		<table class="tabular mt-8 w-full max-w-3xl text-ui">
			<thead><tr class="border-b border-line text-left"><th class="type-eyebrow py-2 font-medium text-bordeaux">Paar</th><th class="type-eyebrow py-2 font-medium text-bordeaux">Contrast</th><th class="type-eyebrow py-2 font-medium text-bordeaux">Gebruik</th></tr></thead>
			<tbody>
				{#each contrast as [pair, ratio, use] (pair)}
					<tr class="border-b border-line-soft"><td class="py-2">{pair}</td><td class="py-2">{ratio}</td><td class="py-2 text-ink-soft">{use}</td></tr>
				{/each}
			</tbody>
		</table>
	</section>

	<!-- Type -->
	<section>
		<p class="type-eyebrow mb-6 text-bordeaux">§ 04 · Typografie · Cormorant Garamond · DM Sans · Allura</p>
		<div class="border-t border-line">
			{#each scale as s (s.role)}
				<div class="grid items-baseline gap-4 border-b border-line-soft py-6 md:grid-cols-[12rem_1fr]">
					<div><p class="type-eyebrow text-bordeaux">{s.role}</p><p class="text-caption text-ink-soft">{s.spec}</p></div>
					<p class={s.cls}>{s.text}</p>
				</div>
			{/each}
			<div class="grid items-baseline gap-4 border-b border-line-soft py-6 md:grid-cols-[12rem_1fr]">
				<div><p class="type-eyebrow text-bordeaux">Signature</p><p class="text-caption text-ink-soft">56 px · Allura · max één per pagina</p></div>
				<Signature name="Femke" />
			</div>
			<div class="grid items-baseline gap-4 border-b border-line-soft py-6 md:grid-cols-[12rem_1fr]">
				<div><p class="type-eyebrow text-bordeaux">Drop cap</p><p class="text-caption text-ink-soft">één per hoofdstuk</p></div>
				<p class="drop-cap max-w-prose">Er bestaat een idee dat ochtenden heilig zijn: dat wie vroeg opstaat, vooruit komt. Ik geloof het al een tijd niet meer. Deze week werkte ik vier ochtenden om negen uur, en ik kwam verder dan in maanden.</p>
			</div>
		</div>
	</section>

	<!-- Elements -->
	<section>
		<p class="type-eyebrow mb-6 text-bordeaux">§ 05 · Visuele elementen</p>
		<div class="grid gap-8 md:grid-cols-2">
			<div class="flex flex-col gap-6">
				<Divider variant="rule" />
				<Divider variant="ornament" />
				<Divider variant="mark" mark="§ 03" />
				<Divider variant="double" />
				<p class="font-display text-3xl text-bordeaux italic">— I · II · III · IV · V —</p>
			</div>
			<div class="grid grid-cols-2 gap-4">
				<Stripes tone="hemel" class="h-28" />
				<Stripes tone="bordeaux" class="h-28" />
				<Stripes tone="ivoire" class="h-28 border border-line-soft" />
				<div class="flex items-center justify-center"><Stamp script={false} monogram="FdM" ring="MAISON BORDEAUX · MMXXVI · " size={112} /></div>
			</div>
		</div>
	</section>

	<!-- Components -->
	<section>
		<p class="type-eyebrow mb-6 text-bordeaux">Componenten · één eigenschap verandert, over 400 ms</p>
		<div class="grid gap-10 lg:grid-cols-2">
			<div class="flex flex-col gap-6">
				<div class="flex flex-wrap items-center gap-4">
					<Button onclick={() => toast('Zo klinkt een rustige bevestiging.')}>Primair</Button>
					<Button variant="secondary">Secundair</Button>
					<Button variant="quiet">Stil</Button>
					<Button loading>Bezig</Button>
				</div>
				<div class="flex flex-wrap items-center gap-4 bg-bordeaux p-6"><Button variant="inverse">Op Bordeaux</Button><span class="text-ivoire">Nooit Hemel als knop.</span></div>
				<p>Een <Link href="#styleguide">stille link</Link> heeft een hairline, geen onderstreping.</p>
				<div class="flex flex-wrap gap-2">
					<Tag>Ivoire tag</Tag><Tag tone="hemel">Hemel</Tag><Tag tone="outline">Status: gepubliceerd</Tag>
				</div>
				<div class="flex flex-wrap gap-2">
					{#each ['draft', 'scheduled', 'published', 'archived', 'paid', 'failed', 'refunded', 'past_due'] as s (s)}<StatusBadge status={s} />{/each}
				</div>
				<ProgressLine done={3} total={7} label="Module 3 van 7" />
				<div><Button variant="secondary" size="sm" onclick={() => (dialogOpen = true)}>Open een dialoog</Button></div>
			</div>
			<div class="flex flex-col gap-5">
				<Field label="E-mailadres" for="sg-email" hint="Boxed velden: 22% Bordeaux, 2px radius."><Input id="sg-email" placeholder="jouw@e-mailadres.be" /></Field>
				<Field label="E-mailadres" for="sg-err" error="Dit e-mailadres lijkt niet te kloppen."><Input id="sg-err" value="femke@" aria-invalid="true" /></Field>
				<Field label="Onderwerp" for="sg-sel"><Select id="sg-sel" options={[{ value: 'a', label: 'Academy' }, { value: 'b', label: 'Coaching' }]} /></Field>
				<Field label="Bericht" for="sg-ta"><Textarea id="sg-ta" rows={3} /></Field>
				<Checkbox checked>Ik heb de voorwaarden gelezen.</Checkbox>
				<div class="flex gap-6"><Radio bind:group={radio} value="a">In één keer</Radio><Radio bind:group={radio} value="b">In termijnen</Radio></div>
			</div>
		</div>
	</section>

	<section class="grid gap-10 lg:grid-cols-[1fr_1fr]">
		<div>
			<SectionHeader mark="§ 04" eyebrow="Curriculum" title="Zeven modules, *één* richting." epigraph="Vijf korte lessen per module. Je kijkt wanneer het jou past." />
			<Accordion items={[{ id: 'a', open: true }, { id: 'b' }]} class="mt-8">
				{#snippet summary(item)}<span class="font-display text-2xl text-bordeaux italic">{item.id === 'a' ? 'I · Het fundament' : 'II · Je positie'}</span>{/snippet}
				{#snippet content()}<p class="max-w-prose">Accordeonrijen met hairlines; de dunne + draait naar × over 400 ms.</p>{/snippet}
			</Accordion>
		</div>
		<div class="grid gap-8 sm:grid-cols-2">
			<Card eyebrow="Brief · 3 oktober" title="Een prijs noemen, zonder *sorry*." body="Over de zin die ik jarenlang aan elke offerte toevoegde." href="#styleguide" />
			<StripedFrame label="Portret · 4:5" />
		</div>
	</section>
</div>

<Dialog bind:open={dialogOpen} title="Een rustige dialoog">
	<p>Alleen geopend door de gebruiker. Paper-paneel, Espresso/40 achtergrond, 300 ms vervagen en 8 px omhoog. Esc sluit.</p>
	{#snippet footer()}<div class="flex justify-end"><Button variant="secondary" size="sm" onclick={() => (dialogOpen = false)}>Sluiten</Button></div>{/snippet}
</Dialog>

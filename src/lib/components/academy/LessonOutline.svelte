<!--
	LessonOutline: modules → lessons. Done = filled ◆, current = Bordeaux outline ◇,
	upcoming = 22% Bordeaux ◇. Lesson titles in DM Sans 14.
-->
<script lang="ts">
	import { roman } from '$lib/utils';
	import { cn } from '$lib/utils';

	type L = { id: string; slug: string; title: string; minutes: number; state: 'done' | 'current' | 'upcoming' };
	type M = { id: string; position: number; title: string; lessons: L[]; done: number };

	let { modules, activeSlug, onnavigate }: { modules: M[]; activeSlug?: string; onnavigate?: () => void } = $props();
</script>

<nav aria-label="Cursusoverzicht">
	<ol class="flex flex-col gap-8">
		{#each modules as m (m.id)}
			<li>
				<div class="flex items-baseline gap-3 border-b border-bordeaux/30 pb-2">
					<span class="font-display text-xl text-bordeaux italic">{roman(m.position)}</span>
					<span class="flex-1 font-display text-lg leading-tight text-bordeaux italic">{m.title}</span>
					<span class="tabular text-caption text-ink-soft">{m.done}/{m.lessons.length}</span>
				</div>
				<ol class="mt-2">
					{#each m.lessons as l (l.id)}
						{@const isActive = l.slug === activeSlug}
						<li>
							<a
								href="/learn/les/{l.slug}"
								onclick={onnavigate}
								aria-current={isActive ? 'page' : undefined}
								class={cn(
									'flex items-start gap-3 border-l py-2 pr-2 pl-3 text-ui transition-colors duration-400',
									isActive ? 'border-bordeaux bg-paper text-bordeaux' : 'border-transparent text-espresso hover:border-bordeaux/40'
								)}
							>
								<span
									class={cn('mt-[3px] text-[0.7rem] leading-none', l.state === 'upcoming' && !isActive ? 'text-bordeaux/25' : 'text-bordeaux')}
									aria-label={l.state === 'done' ? 'afgerond' : l.state === 'current' ? 'huidige les' : 'nog te doen'}
									>{l.state === 'done' ? '◆' : '◇'}</span
								>
								<span class="flex-1">{l.title}</span>
								<span class="tabular shrink-0 text-caption text-ink-soft">{l.minutes}′</span>
							</a>
						</li>
					{/each}
				</ol>
			</li>
		{/each}
	</ol>
</nav>

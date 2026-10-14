// Motion you barely notice: sections fade in once as they enter the viewport.
// No parallax, no counters, no auto-play. Reduced motion is handled in CSS.
// Only sections that start below the fold are hidden, so nothing disappears without JS.
import type { Action } from 'svelte/action';

export const reveal: Action<HTMLElement, boolean | undefined> = (node, enabled = true) => {
	if (!enabled || typeof IntersectionObserver === 'undefined') return;
	if (node.getBoundingClientRect().top < window.innerHeight * 0.92) return;
	node.classList.add('reveal-pending');
	const io = new IntersectionObserver(
		(entries) => {
			for (const e of entries) {
				if (e.isIntersecting) {
					node.classList.remove('reveal-pending');
					io.disconnect();
				}
			}
		},
		{ rootMargin: '0px 0px -8% 0px' }
	);
	io.observe(node);
	return { destroy: () => io.disconnect() };
};

export const QUIET_MS = 400;

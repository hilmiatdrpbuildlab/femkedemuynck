import type { BlockContext } from '$lib/blocks/context';

export interface BlockProps<P = Record<string, unknown>> {
	props: P;
	ctx: BlockContext;
	id: string;
	index: number;
}

// Loose prop bags from the CMS: read with these helpers instead of trusting shapes.
export const str = (v: unknown): string => (typeof v === 'string' ? v : '');
export const bool = (v: unknown): boolean => v === true;
export const list = <T = Record<string, unknown>>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

/** An 'image' field: a media-library id (resolved through ctx.media) or a full URL. */
export const imageUrl = (ctx: BlockContext, v: unknown): string => {
	const s = str(v);
	return ctx.media[s]?.url ?? (/^https?:/.test(s) || s.startsWith('/') ? s : '');
};

/** "value | label" lines from a strings field. */
export const pairs = (v: unknown): Array<[string, string]> =>
	list<string>(v).map((l) => {
		const [a, ...b] = String(l).split('|');
		return [a.trim(), b.join('|').trim()];
	});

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

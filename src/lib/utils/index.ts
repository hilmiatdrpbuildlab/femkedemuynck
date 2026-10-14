type ClassInput = unknown;

/** Join class names (strings, arrays, { class: condition } objects), like clsx. */
export function cn(...parts: ClassInput[]): string {
	const out: string[] = [];
	const walk = (v: ClassInput) => {
		if (!v) return;
		if (typeof v === 'string' || typeof v === 'number' || typeof v === 'bigint') out.push(String(v));
		else if (Array.isArray(v)) v.forEach(walk);
		else if (typeof v === 'object') for (const [k, on] of Object.entries(v)) if (on) out.push(k);
	};
	parts.forEach(walk);
	return out.join(' ');
}

const eur = new Intl.NumberFormat('nl-BE', { style: 'currency', currency: 'EUR' });
const eurRound = new Intl.NumberFormat('nl-BE', {
	style: 'currency',
	currency: 'EUR',
	maximumFractionDigits: 0
});

/** €997 for whole amounts, €1.050,50 otherwise. */
export function formatPrice(cents: number, opts: { exact?: boolean } = {}): string {
	if (!opts.exact && cents % 100 === 0) return eurRound.format(cents / 100);
	return eur.format(cents / 100);
}

const dateFmt = new Intl.DateTimeFormat('nl-BE', { day: 'numeric', month: 'long', year: 'numeric' });
const dateShort = new Intl.DateTimeFormat('nl-BE', { day: '2-digit', month: '2-digit', year: 'numeric' });
const dateTime = new Intl.DateTimeFormat('nl-BE', {
	day: 'numeric',
	month: 'short',
	hour: '2-digit',
	minute: '2-digit'
});

export function formatDate(iso: string | null | undefined, style: 'long' | 'short' | 'time' = 'long') {
	if (!iso) return '—';
	const d = new Date(iso);
	return style === 'short' ? dateShort.format(d) : style === 'time' ? dateTime.format(d) : dateFmt.format(d);
}

export function formatDuration(seconds: number): string {
	const m = Math.floor(seconds / 60);
	const s = Math.floor(seconds % 60);
	return `${m}:${String(s).padStart(2, '0')}`;
}

const ROMAN: Array<[number, string]> = [
	[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
	[50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
];
export function roman(n: number): string {
	let out = '';
	for (const [v, s] of ROMAN) {
		while (n >= v) {
			out += s;
			n -= v;
		}
	}
	return out;
}

export function slugify(input: string): string {
	return input
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

export function pad(n: number, size = 2): string {
	return String(n).padStart(size, '0');
}

/** Dutch plural helper: plural(5, 'les', 'lessen') */
export function plural(n: number, one: string, many: string): string {
	return `${n} ${n === 1 ? one : many}`;
}

/**
 * Brand-safe inline formatting for CMS text. The only allowed marks are
 * italic and link (design system §3.3), so the "rich text" grammar is tiny:
 *
 *   *woorden*         -> <em>        (in a headline: the Allura script accent, as on her sales page)
 *   [tekst](/pad)     -> quiet link with a hairline, never an underline
 *   blank line        -> new paragraph (paragraphs() only)
 *
 * Everything is HTML-escaped first, so output is safe for {@html}.
 */

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export function escapeHtml(s: string): string {
	return s.replace(/[&<>"']/g, (c) => ESC[c]);
}

function safeHref(href: string): string | null {
	const h = href.trim();
	if (/^(https?:|mailto:|\/|#)/i.test(h)) return h;
	return null;
}

export function inline(text: string | undefined | null, opts: { heading?: boolean } = {}): string {
	if (!text) return '';
	let out = escapeHtml(String(text));
	out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, href: string) => {
		const url = safeHref(href.replace(/&amp;/g, '&'));
		if (!url) return label;
		const ext = /^https?:/i.test(url);
		return `<a class="link-quiet" href="${escapeHtml(url)}"${ext ? ' rel="noopener" target="_blank"' : ''}>${label}</a>`;
	});
	out = out.replace(/\*([^*]+)\*/g, (_m, inner: string) =>
		opts.heading ? `<span class="accent-roman">${inner}</span>` : `<em>${inner}</em>`
	);
	return out.replace(/\n/g, '<br />');
}

export function paragraphs(text: string | undefined | null): string[] {
	if (!text) return [];
	return String(text)
		.split(/\n\s*\n/)
		.map((p) => p.trim())
		.filter(Boolean)
		.map((p) => inline(p));
}

export function plainText(text: string | undefined | null): string {
	if (!text) return '';
	return String(text)
		.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
		.replace(/\*/g, '');
}

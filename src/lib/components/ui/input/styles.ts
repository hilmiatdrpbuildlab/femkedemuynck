// Boxed fields: Paper background, 1px border at 22% Bordeaux, soft 10px radius.
// Focus = full Bordeaux border, no glow. Error = Bordeaux border.
export const fieldBase =
	'w-full bg-paper text-ink font-sans text-body rounded-sm border border-line-soft px-4 ' +
	'transition-colors duration-400 ease-quiet placeholder:text-ink-soft/60 ' +
	'focus:border-bordeaux focus:outline-none focus-visible:outline-none ' +
	'aria-[invalid=true]:border-bordeaux disabled:opacity-50';

// Underline style: only for the single newsletter field in the footer.
export const fieldUnderline =
	'w-full bg-transparent text-ink font-sans text-body border-0 border-b border-bordeaux px-0 py-3 ' +
	'rounded-none focus:outline-none placeholder:text-ink-soft/70';

import { error } from '@sveltejs/kit';

/** Orders, users, prices, e-mail and logs are for admins; editors manage content. */
export function requireAdmin(locals: App.Locals) {
	if (locals.user?.role !== 'admin') error(403, 'Dit deel van het beheer is alleen voor beheerders.');
	return locals.user;
}

export function requireEditor(locals: App.Locals) {
	if (locals.user?.role !== 'admin' && locals.user?.role !== 'editor') error(403, 'Geen toegang.');
	return locals.user;
}

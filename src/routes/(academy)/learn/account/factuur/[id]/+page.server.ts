import { error } from '@sveltejs/kit';
import { invoiceData } from '$lib/server/invoices';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const inv = await invoiceData(params.id);
	if (!inv || (locals.user!.role === 'student' && inv.userId !== locals.user!.id)) error(404, 'Factuur niet gevonden.');
	return { invoice: inv };
};

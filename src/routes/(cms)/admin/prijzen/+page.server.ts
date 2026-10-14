import { fail } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { emptyContext } from '$lib/blocks/context';
import { getPlans, getProduct } from '$lib/server/commerce';
import { buildContext, getPublishedPage } from '$lib/server/content';
import { useDb } from '$lib/server/db';
import { pricePlans, products } from '$lib/server/db/schema';
import { audit, nowIso } from '$lib/server/db/store';
import { requireAdmin } from '$lib/server/guards';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	requireAdmin(locals);
	const [product, plans, academy] = await Promise.all([getProduct(), getPlans(true), getPublishedPage('academy')]);
	const offer = academy?.blocks.find((b) => b.type === 'offer');
	return {
		product: { title: product.title, vatRate: product.vatRate },
		plans: plans.map((p) => ({ id: p.id, instalments: p.instalments, label: p.label, amountCents: p.amountCents, active: p.active })),
		offer: offer ? { id: offer.id, props: offer.props } : null,
		ctx: offer ? await buildContext([offer]) : emptyContext
	};
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		requireAdmin(locals);
		const f = await request.formData();
		const vat = Number(String(f.get('vatRate') ?? '21').replace(',', '.'));
		if (!(vat >= 0 && vat <= 30)) return fail(400, { message: 'Kies een btw-tarief tussen 0 en 30%.' });
		const plans = await getPlans(true);
		const updates: Array<{ plan: (typeof plans)[number]; amountCents: number; label: string; active: boolean }> = [];
		for (const plan of plans) {
			const euros = Number(String(f.get(`amount-${plan.id}`) ?? '').replace(',', '.'));
			if (!(euros > 0 && euros < 100000)) return fail(400, { message: `Vul een geldig bedrag in voor “${plan.label}”.` });
			updates.push({ plan, amountCents: Math.round(euros * 100), label: String(f.get(`label-${plan.id}`) ?? plan.label).trim() || plan.label, active: f.get(`active-${plan.id}`) === 'on' });
		}
		if (!updates.some((u) => u.active)) return fail(400, { message: 'Laat minstens één betaalplan actief.' });
		const product = await getProduct();
		await useDb().transaction(async (tx) => {
			await tx.update(products).set({ vatRate: vat / 100, updatedAt: nowIso() }).where(eq(products.id, product.id));
			for (const u of updates)
				await tx
					.update(pricePlans)
					.set({ amountCents: u.amountCents, totalCents: u.amountCents * u.plan.instalments, label: u.label, active: u.active, updatedAt: nowIso() })
					.where(eq(pricePlans.id, u.plan.id));
		});
		await audit(locals.user!.id, 'pricing.update', updates.map((u) => `${u.plan.instalments}× €${u.amountCents / 100}`).join(', '));
		return { message: 'Prijzen bewaard. Nieuwe bestellingen gebruiken meteen deze bedragen; lopende betaalplannen veranderen niet.' };
	}
};

import { eq } from 'drizzle-orm';
import { config } from './config';
import { useDb } from './db';
import { pricePlans } from './db/schema';

const person = {
	'@type': 'Person',
	'@id': `${config.siteUrl}/#femke`,
	name: 'Femke De Muynck',
	jobTitle: 'Content creator & UGC expert',
	url: `${config.siteUrl}/over`,
	worksFor: { '@id': `${config.siteUrl}/#org` }
};
const organization = {
	'@type': 'Organization',
	'@id': `${config.siteUrl}/#org`,
	name: 'FDM Collective BV',
	url: config.siteUrl,
	logo: `${config.siteUrl}/brand/fdm-logo-primary-web.png`,
	address: { '@type': 'PostalAddress', addressLocality: 'Evergem', addressCountry: 'BE' }
};

export async function jsonLdFor(slug: string): Promise<Record<string, unknown> | undefined> {
	if (slug === '' || slug === 'over') return { '@context': 'https://schema.org', '@graph': [organization, person] };
	if (slug === 'academy') {
		const [plan] = await useDb().select().from(pricePlans).where(eq(pricePlans.instalments, 1)).limit(1);
		return {
			'@context': 'https://schema.org',
			'@type': 'Course',
			name: 'The Paid Creator Academy',
			description: 'De videocursus die je stap voor stap toont hoe je zo zichtbaar wordt dat merken jou zelf vinden, zodat je je eerste betaalde samenwerking binnenhaalt.',
			inLanguage: 'nl-BE',
			provider: { '@id': `${config.siteUrl}/#org` },
			author: person,
			hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: 'PT8H' },
			offers: plan
				? { '@type': 'Offer', price: (plan.amountCents / 100).toFixed(2), priceCurrency: 'EUR', category: 'Paid', url: `${config.siteUrl}/academy` }
				: undefined
		};
	}
	return undefined;
}

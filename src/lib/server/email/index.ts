/**
 * Mailer. Production: Brevo REST API v3 via plain fetch (Workers-safe).
 * Demo: no third-party calls. Every message is rendered and written to `email_log`,
 * which the CMS shows as an outbox (/admin/emails).
 */
import { sql } from 'drizzle-orm';
import { uuidv7 } from '../crypto';
import { useDb, type DB } from '../db';
import { contacts, emailLog } from '../db/schema';
import { nowIso } from '../db/store';
import { templates, type TemplateData } from './templates';

export async function sendEmail(template: keyof typeof templates | string, to: string, data: TemplateData, db: DB = useDb()) {
	const t = templates[template];
	if (!t) throw new Error(`Unknown e-mail template: ${template}`);
	const { subject, html } = t.render(data);
	const entry = { id: uuidv7(), template, to, subject, html, status: 'sent' as const, messageId: `demo-${uuidv7().slice(-12)}`, createdAt: nowIso() };
	await db.insert(emailLog).values(entry);
	return entry;
}

/** Brevo contact sync stand-in: buyers go to a "Studenten" list; marketing consent stays separate. */
export async function syncContact(
	input: { email: string; name: string; list?: string; attributes?: Record<string, string>; marketingConsent?: boolean },
	db: DB = useDb()
) {
	const email = input.email.toLowerCase();
	const lists = input.list ? [input.list] : [];
	const attrs = input.attributes ?? {};
	await db
		.insert(contacts)
		.values({ email, name: input.name, lists, attributes: attrs, marketingConsent: input.marketingConsent ?? false, updatedAt: nowIso() })
		.onConflictDoUpdate({
			target: contacts.email,
			set: {
				name: input.name ? input.name : sql`${contacts.name}`,
				lists: sql`(select coalesce(jsonb_agg(distinct x), '[]'::jsonb) from jsonb_array_elements(${contacts.lists} || ${JSON.stringify(lists)}::jsonb) as x)`,
				attributes: sql`${contacts.attributes} || ${JSON.stringify(attrs)}::jsonb`,
				marketingConsent: input.marketingConsent === undefined ? sql`${contacts.marketingConsent}` : input.marketingConsent,
				updatedAt: nowIso()
			}
		});
}

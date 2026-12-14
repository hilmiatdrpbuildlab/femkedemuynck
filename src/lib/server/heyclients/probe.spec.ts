/**
 * Manual, read-only look at real HeyClients data. Skipped unless HEYCLIENTS_PROBE=1.
 * Fetches the latest transactions, their orders and contacts, masks personal data and writes
 * the samples to .data/heyclients-samples/ (git-ignored). Nothing is changed in HeyClients.
 *
 *   $env:HEYCLIENTS_PROBE="1"; $env:HEYCLIENTS_TOKEN="…"; $env:HEYCLIENTS_LOCATION_ID="T1INIETVjBEPSQzSCIcf"
 *   npx vitest run src/lib/server/heyclients/probe.spec.ts
 *
 * Share the files in .data/heyclients-samples/ (they are anonymised) so the adapter
 * HeyClients → Sale can be written against real field names.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { anonymise } from './anonymise';
import { createHeyClientsClient, transactionStatus } from './client';

const env = process.env;

describe.skipIf(env.HEYCLIENTS_PROBE !== '1')('HeyClients probe (manual, read-only)', () => {
	it(
		'saves anonymised samples of transactions, orders and contacts',
		{ timeout: 120_000 },
		async () => {
			const client = createHeyClientsClient({
				token: env.HEYCLIENTS_TOKEN ?? '',
				locationId: env.HEYCLIENTS_LOCATION_ID ?? ''
			});
			const dir = join(process.cwd(), '.data', 'heyclients-samples');
			mkdirSync(dir, { recursive: true });

			const transactions = await client.listTransactions({
				max: Number(env.HEYCLIENTS_PROBE_MAX ?? 15)
			});
			writeFileSync(
				join(dir, 'transactions.json'),
				JSON.stringify(anonymise(transactions), null, 2)
			);

			const summary: Record<string, unknown>[] = [];
			const seenOrders = new Set<string>();
			const seenContacts = new Set<string>();
			for (const t of transactions) {
				summary.push({
					transaction: t._id,
					status: transactionStatus(t),
					amount: t.amount,
					entityType: t.entityType,
					subscription: Boolean(t.subscriptionId),
					refunded: t.amountRefunded ?? 0,
					createdAt: t.createdAt
				});
				if (t.entityType === 'order' && t.entityId && !seenOrders.has(t.entityId)) {
					seenOrders.add(t.entityId);
					try {
						const order = await client.getOrder(t.entityId);
						writeFileSync(
							join(dir, `order-${t.entityId}.json`),
							JSON.stringify(anonymise(order), null, 2)
						);
					} catch (error) {
						console.log(`order ${t.entityId}:`, (error as Error).message);
					}
				}
				if (t.contactId && !seenContacts.has(t.contactId)) {
					seenContacts.add(t.contactId);
					try {
						const contact = await client.getContact(t.contactId);
						writeFileSync(
							join(dir, `contact-${t.contactId}.json`),
							JSON.stringify(anonymise(contact), null, 2)
						);
					} catch (error) {
						console.log(`contact ${t.contactId}:`, (error as Error).message);
					}
				}
			}
			console.table(summary);
			console.log(`Samples written to ${dir}`);
			expect(transactions.length).toBeGreaterThan(0);
		}
	);
});

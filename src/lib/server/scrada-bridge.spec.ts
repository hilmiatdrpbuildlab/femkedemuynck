import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { beforeEach, describe, expect, it } from 'vitest';
import type { DB } from './db';
import * as schema from './db/schema';
import type { HcContact, HcOrder, HcTransaction, HeyClientsClient } from './heyclients/client';
import { FEMKE_VAT_NUMBER_FIELD_ID } from './heyclients/to-sale';
import { bridgeConfig, runScradaBridge, type BridgeEnv } from './scrada-bridge';
import type { PosReceipt } from './scrada/types';
import type { BrevoMessage } from './email/brevo';

const env: BridgeEnv = {
	HEYCLIENTS_TOKEN: 't',
	HEYCLIENTS_LOCATION_ID: 'loc',
	SCRADA_ENVIRONMENT: 'test',
	SCRADA_COMPANY_ID: 'c',
	SCRADA_API_KEY: 'k',
	SCRADA_PASSWORD: 'p',
	SCRADA_LIVE_FROM: '2026-12-14',
	SCRADA_DRY_RUN: false
};
// 15 Dec 2026, 10:00 in Brussels.
const now = () => new Date('2026-12-15T09:00:00Z');

function tx(id: string, over: Partial<HcTransaction> = {}): HcTransaction {
	return {
		_id: id,
		altId: 'loc',
		altType: 'location',
		contactId: 'c1',
		amount: 1206.37,
		status: 'succeeded',
		liveMode: true,
		entityType: 'order',
		entityId: 'o1',
		entitySourceType: 'funnel',
		chargeId: `pi_${id}`,
		paymentMethod: { card: { brand: 'visa' } },
		createdAt: '2026-12-14T10:00:00.000Z',
		updatedAt: '2026-12-14T10:00:05.000Z',
		...over
	};
}

const order = (rate: number | null, price = 997): HcOrder => ({
	_id: 'o1',
	altId: 'loc',
	status: 'completed',
	amount: price,
	amountSummary: { subtotal: price, discount: 0 },
	taxSummary: rate === null ? [] : [{ rate, amount: price * (rate / 100), taxInclusive: false }],
	items: [
		{
			_id: 'i1',
			name: 'The Paid Creator Academy',
			qty: 1,
			price: { amount: price, type: 'one_time' }
		}
	],
	createdAt: '2026-12-14T10:00:00.000Z',
	updatedAt: '2026-12-14T10:00:00.000Z'
});

const contact = (country = 'BE', vat?: string): HcContact => ({
	id: 'c1',
	firstName: 'Test',
	lastName: 'Koper',
	country,
	customFields: vat ? [{ id: FEMKE_VAT_NUMBER_FIELD_ID, value: vat }] : []
});

function fakeHeyClients(transactions: HcTransaction[], ord: HcOrder, con: HcContact) {
	const calls = { list: 0, order: 0, contact: 0 };
	const client: HeyClientsClient = {
		listTransactions: async () => (calls.list++, transactions),
		getOrder: async () => (calls.order++, ord),
		getContact: async () => (calls.contact++, con)
	};
	return { client, calls };
}

function fakeScrada() {
	const sent: PosReceipt[][] = [];
	return {
		sent,
		client: {
			addReceipts: async (receipts: PosReceipt[]) => {
				sent.push(receipts);
				return receipts.map((_, i) => `scrada-${sent.length}-${i}`);
			}
		}
	};
}

let db: DB;
beforeEach(async () => {
	const client = new PGlite();
	const d = drizzle({ client, schema });
	await migrate(d, { migrationsFolder: 'drizzle' });
	db = d as unknown as DB;
});

describe('bridgeConfig', () => {
	it('is off until everything incl. the go-live day is set', () => {
		expect(bridgeConfig({ ...env, SCRADA_LIVE_FROM: undefined })).toEqual({
			off: 'not configured: SCRADA_LIVE_FROM'
		});
		expect(bridgeConfig({ ...env, SCRADA_LIVE_FROM: '14/12/2026' })).toHaveProperty('off');
		expect(bridgeConfig({ ...env, SCRADA_DRY_RUN: undefined })).toMatchObject({
			config: { dryRun: true }
		});
	});
});

describe('runScradaBridge', () => {
	it('does nothing before the go-live day', async () => {
		const r = await runScradaBridge(db, { ...env, SCRADA_LIVE_FROM: '2026-12-20' }, { now });
		expect(r).toMatchObject({ status: 'waiting' });
	});

	it('sends paid sales, ignores failed ones and skips them next run', async () => {
		const hc = fakeHeyClients(
			[
				tx('t1'),
				tx('t2', { status: 'failed' }),
				tx('t0', { createdAt: '2026-12-13T10:00:00.000Z' })
			],
			order(21),
			contact()
		);
		const scrada = fakeScrada();
		const r = await runScradaBridge(db, env, { heyclients: hc.client, scrada: scrada.client, now });

		expect(r.status).toBe('ok');
		expect(r.counts).toMatchObject({ sent: 1, ignored: 1, skipped: 1, held: 0 });
		expect(scrada.sent[0].map((x) => [x.receiptID, x.totalInclVat])).toEqual([['hc-t1', 1206.37]]);
		const rows = await db.select().from(schema.scradaSync);
		expect(rows).toMatchObject([
			{
				saleId: 't1',
				status: 'sent',
				scradaId: 'scrada-1-0',
				saleDay: '2026-12-14',
				amountCents: 120637
			}
		]);
		const audit = await db.select().from(schema.auditLog);
		expect(audit[0]).toMatchObject({ action: 'scrada.sync' });

		// Second run: t1 unchanged since it was sent → not fetched, not resent.
		hc.calls.order = 0;
		const again = await runScradaBridge(db, env, {
			heyclients: hc.client,
			scrada: scrada.client,
			now: () => new Date('2026-12-15T10:00:00Z')
		});
		expect(again.counts).toMatchObject({ skipped: 2 });
		expect(scrada.sent).toHaveLength(1);
		expect(hc.calls.order).toBe(0);
	});

	it('holds a 0% sale without a valid VAT number and sends it once fixed', async () => {
		const scrada = fakeScrada();
		const bad = fakeHeyClients(
			[tx('t3', { amount: 360 })],
			order(null, 360),
			contact('NL', '123456789')
		);
		const r = await runScradaBridge(db, env, {
			heyclients: bad.client,
			scrada: scrada.client,
			now
		});
		expect(r.counts).toMatchObject({ held: 1 });
		expect(r.held?.[0]).toMatchObject({ saleId: 't3', amount: '€360.00' });
		expect(scrada.sent).toHaveLength(0);
		expect((await db.select().from(schema.scradaSync))[0]).toMatchObject({ status: 'held' });

		const fixed = fakeHeyClients(
			[tx('t3', { amount: 360, updatedAt: '2026-12-15T08:00:00.000Z' })],
			order(null, 360),
			contact('NL', 'NL123456789B01')
		);
		const r2 = await runScradaBridge(
			db,
			{ ...env, SCRADA_VAT_RATES: '21, 0' },
			{
				heyclients: fixed.client,
				scrada: scrada.client,
				now
			}
		);
		expect(r2.counts).toMatchObject({ sent: 1, held: 0 });
		expect(scrada.sent[0][0].convertToInvoice).toBe(true);
		expect((await db.select().from(schema.scradaSync))[0]).toMatchObject({
			status: 'sent',
			problems: []
		});
	});

	it('keeps a sent sale `sent` when a refund shows up later, with the problem noted', async () => {
		const scrada = fakeScrada();
		await runScradaBridge(db, env, {
			heyclients: fakeHeyClients([tx('t4')], order(21), contact()).client,
			scrada: scrada.client,
			now
		});
		const refunded = fakeHeyClients(
			[tx('t4', { amountRefunded: 1206.37, updatedAt: '2026-12-15T11:00:00.000Z' })],
			order(21),
			contact()
		);
		const r = await runScradaBridge(db, env, {
			heyclients: refunded.client,
			scrada: scrada.client,
			now: () => new Date('2026-12-15T12:00:00Z')
		});
		expect(r.held?.[0].problems[0]).toMatch(/^refunded/);
		const row = (await db.select().from(schema.scradaSync))[0];
		expect(row.status).toBe('sent');
		expect(row.problems[0].code).toBe('refunded');
		expect(scrada.sent).toHaveLength(1);
	});

	it('dry run reports what it would send and writes nothing but the audit line', async () => {
		const scrada = fakeScrada();
		const r = await runScradaBridge(
			db,
			{ ...env, SCRADA_DRY_RUN: true },
			{
				heyclients: fakeHeyClients([tx('t5')], order(21), contact('BE', 'BE0123456749')).client,
				scrada: scrada.client,
				now
			}
		);
		expect(r.wouldSend).toEqual([
			{ saleId: 't5', day: '2026-12-14', amount: '€1206.37', invoice: true }
		]);
		expect(scrada.sent).toHaveLength(0);
		expect(await db.select().from(schema.scradaSync)).toEqual([]);
		expect(await db.select().from(schema.auditLog)).toHaveLength(1);
	});

	it('reports Scrada errors without storing anything as sent', async () => {
		const r = await runScradaBridge(db, env, {
			heyclients: fakeHeyClients([tx('t6')], order(21), contact()).client,
			scrada: {
				addReceipts: async () => {
					throw new Error('Scrada 500');
				}
			},
			now
		});
		expect(r.status).toBe('error');
		expect(r.failed).toEqual([{ saleId: 't6', error: 'Scrada 500' }]);
		expect(await db.select().from(schema.scradaSync)).toEqual([]);
	});
});

describe('alerts', () => {
	const alertEnv: BridgeEnv = {
		...env,
		EMAIL_FROM: 'noreply@example.be',
		SCRADA_ALERT_TO: 'femke@example.be',
		SCRADA_ALERT_TEAM: 'team@example.be'
	};
	function mailbox() {
		const sent: BrevoMessage[] = [];
		return { sent, notify: async (m: BrevoMessage) => (sent.push(m), `id-${sent.length}`) };
	}

	it('mails Femke once per held problem, with the team in cc', async () => {
		const box = mailbox();
		const hc = () =>
			fakeHeyClients([tx('t7', { amount: 360 })], order(null, 360), contact('NL', 'NL 12345'));
		const r = await runScradaBridge(db, alertEnv, {
			heyclients: hc().client,
			scrada: fakeScrada().client,
			now,
			notify: box.notify
		});
		expect(r.alerts).toBe('1 held mailed');
		expect(box.sent).toHaveLength(1);
		expect(box.sent[0].to).toEqual([{ email: 'femke@example.be' }]);
		expect(box.sent[0].cc).toEqual([{ email: 'team@example.be' }]);
		expect(box.sent[0].subject).toMatch(/^Actie nodig: 1 verkoop/);
		expect(box.sent[0].html).toContain('NL 12345');
		expect(box.sent[0].html).toContain('€360,00');
		expect(await db.select().from(schema.emailLog)).toHaveLength(1);

		// Next hour: same problem → no second mail.
		const again = await runScradaBridge(db, alertEnv, {
			heyclients: hc().client,
			scrada: fakeScrada().client,
			now: () => new Date('2026-12-15T10:00:00Z'),
			notify: box.notify
		});
		expect(again.counts).toMatchObject({ held: 1 });
		expect(box.sent).toHaveLength(1);
	});

	it('mails again when a sent sale gets refunded', async () => {
		const box = mailbox();
		const scrada = fakeScrada();
		await runScradaBridge(db, alertEnv, {
			heyclients: fakeHeyClients([tx('t8')], order(21), contact()).client,
			scrada: scrada.client,
			now,
			notify: box.notify
		});
		expect(box.sent).toHaveLength(0);
		await runScradaBridge(db, alertEnv, {
			heyclients: fakeHeyClients(
				[tx('t8', { amountRefunded: 1206.37, updatedAt: '2026-12-15T11:00:00.000Z' })],
				order(21),
				contact()
			).client,
			scrada: scrada.client,
			now: () => new Date('2026-12-15T12:00:00Z'),
			notify: box.notify
		});
		expect(box.sent).toHaveLength(1);
		expect(box.sent[0].html).toContain('creditnota');
	});

	it('keeps the run going when the mail fails, and retries next run', async () => {
		let fail = true;
		const sent: BrevoMessage[] = [];
		const notify = async (m: BrevoMessage) => {
			if (fail) throw new Error('Brevo 401');
			sent.push(m);
			return 'ok';
		};
		const hc = () => fakeHeyClients([tx('t9', { amount: 360 })], order(null, 360), contact('NL'));
		const r = await runScradaBridge(db, alertEnv, {
			heyclients: hc().client,
			scrada: fakeScrada().client,
			now,
			notify
		});
		expect(r.status).toBe('ok');
		expect(r.alerts).toMatch(/held mail failed: Brevo 401/);
		fail = false;
		await runScradaBridge(db, alertEnv, {
			heyclients: hc().client,
			scrada: fakeScrada().client,
			now,
			notify
		});
		expect(sent).toHaveLength(1);
	});

	it('mails the team about failures at most once per 6 hours', async () => {
		const box = mailbox();
		const failing = {
			addReceipts: async () => {
				throw new Error('Scrada 500');
			}
		};
		const run = (at: string, id: string) =>
			runScradaBridge(db, alertEnv, {
				heyclients: fakeHeyClients([tx(id)], order(21), contact()).client,
				scrada: failing,
				now: () => new Date(at),
				notify: box.notify
			});
		expect((await run('2026-12-15T09:00:00Z', 'a1')).alerts).toBe('failure mailed to the team');
		expect((await run('2026-12-15T10:00:00Z', 'a2')).alerts).toBe(
			'failure already mailed in the last 6 hours'
		);
		expect((await run('2026-12-15T16:00:00Z', 'a3')).alerts).toBe('failure mailed to the team');
		expect(box.sent.map((m) => m.to)).toEqual([
			[{ email: 'team@example.be' }],
			[{ email: 'team@example.be' }]
		]);
	});

	it('says so when alerts are not configured', async () => {
		const r = await runScradaBridge(db, env, {
			heyclients: fakeHeyClients([tx('t10', { amount: 360 })], order(null, 360), contact('NL'))
				.client,
			scrada: fakeScrada().client,
			now
		});
		expect(r.alerts).toBe('1 held not mailed (alerts not configured)');
	});
});

describe('inspectScradaReceipts', () => {
	it('lists field names and only status-like values, no personal data', async () => {
		const { inspectScradaReceipts } = await import('./scrada-bridge');
		const out = await inspectScradaReceipts(env, {
			now,
			scrada: {
				listReceipts: async () => ({
					marker: null,
					receipts: [
						{
							receiptID: 'hc-t1',
							number: 'HC-T1',
							status: 'Unprocessed',
							customer: { name: 'Secret Person', vatNumber: 'BE0123456749' },
							email: 'x@y.be'
						} as never
					]
				})
			}
		});
		expect(out).toMatchObject({ status: 'ok', count: 1 });
		const r = (out.receipts as { keys: string[]; fields: Record<string, unknown> }[])[0];
		expect(r.keys).toEqual(['customer', 'email', 'number', 'receiptID', 'status']);
		expect(r.fields).toEqual({ status: 'Unprocessed' });
		expect(JSON.stringify(out)).not.toContain('Secret Person');
	});
});

describe('held payments outside the checkout', () => {
	it('holds and mails a paid HeyClients invoice instead of ignoring it', async () => {
		const sent: BrevoMessage[] = [];
		const notify = async (m: BrevoMessage) => (sent.push(m), 'id');
		const r = await runScradaBridge(
			db,
			{ ...env, EMAIL_FROM: 'noreply@example.be', SCRADA_ALERT_TO: 'femke@example.be' },
			{
				heyclients: fakeHeyClients(
					[
						tx('inv-t1', {
							entityType: 'invoice',
							entitySourceType: 'invoice',
							entityId: 'inv1',
							amount: 57.07
						})
					],
					order(21),
					contact()
				).client,
				scrada: fakeScrada().client,
				now,
				notify
			}
		);
		expect(r.counts).toMatchObject({ held: 1, ignored: 0 });
		expect(r.held?.[0]).toMatchObject({ saleId: 'inv-t1', amount: '€57.07' });
		expect(sent).toHaveLength(1);
		expect(sent[0].html).toContain('bestelformulier');
		expect((await db.select().from(schema.scradaSync))[0]).toMatchObject({
			status: 'held',
			amountCents: 5707
		});
	});

	it('reads the configured VAT rates', async () => {
		const { vatRates } = await import('./scrada-bridge');
		expect(vatRates(undefined)).toEqual([21]);
		expect(vatRates('21, 6;0')).toEqual([21, 6, 0]);
		expect(vatRates('abc')).toEqual([21]);
		expect(vatRates('')).toEqual([21]);
	});
});

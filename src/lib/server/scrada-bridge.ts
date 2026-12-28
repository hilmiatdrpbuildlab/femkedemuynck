/**
 * The HeyClients → Scrada job. Runs from the Cron Trigger (hourly, see wrangler.jsonc and
 * worker/index.js) through POST /api/cron/scrada-sync, and can be run by hand the same way.
 *
 * One run:
 * 1. Off unless SCRADA_LIVE_FROM and all credentials are set. Before the go-live day it does
 *    nothing (Femke enters her dagontvangsten by hand until then: no double days).
 * 2. Reads the HeyClients transactions of the last 7 days (never before go-live). Transactions
 *    already sent and not changed since are skipped without extra API calls.
 * 3. Maps them (heyclients/to-sale.ts). Failed / pending attempts are ignored. Sales with a
 *    problem are stored as `held` and NOT sent; they are re-checked every run.
 * 4. Sends the rest to Scrada (scrada/sync.ts). Same receiptID = update, so resending is safe.
 * 5. Writes one audit_log line per run. SCRADA_DRY_RUN (default on) maps and reports only.
 * 6. Alerts through Brevo: Femke gets one e-mail per newly held sale problem (refund, unclear
 *    VAT number, …), with the team in cc; the team gets run failures, at most once per 6 hours.
 *
 * The report holds ids, amounts and problem codes only: no names or e-mail addresses.
 */
import { and, eq, gt, inArray } from 'drizzle-orm';
import { uuidv7 } from './crypto';
import type { DB } from './db';
import { auditLog, emailLog, scradaSync } from './db/schema';
import { parseAddressList, sendBrevoEmail, type BrevoMessage } from './email/brevo';
import { renderScradaError, renderScradaHeld, type ScradaHeldItem } from './email/templates';
import { createHeyClientsClient, type HeyClientsClient } from './heyclients/client';
import { collectHeyClientsSales } from './heyclients/to-sale';
import { createScradaClient, type ScradaClient, type ScradaEnvironment } from './scrada/client';
import { UNCONFIRMED_CODES, type ScradaCodes } from './scrada/codes';
import { saleTotalCents, toPosReceipt } from './scrada/mapper';
import type { Sale } from './scrada/sale';
import { syncSales, type SyncRecord, type SyncResult, type SyncStore } from './scrada/sync';
import { brusselsDate, toBrusselsIso } from './scrada/time';

export const SOURCE = 'hc';
const LOOKBACK_DAYS = 7;

export interface BridgeEnv {
	HEYCLIENTS_TOKEN?: string;
	HEYCLIENTS_LOCATION_ID?: string;
	SCRADA_ENVIRONMENT?: ScradaEnvironment;
	SCRADA_COMPANY_ID?: string;
	SCRADA_API_KEY?: string;
	SCRADA_PASSWORD?: string;
	SCRADA_LIVE_FROM?: string;
	SCRADA_DRY_RUN?: boolean;
	/** VAT rates set up in Scrada, e.g. "21" or "21,6". Default "21". Others are held. */
	SCRADA_VAT_RATES?: string;
	BREVO_API_KEY?: string;
	EMAIL_FROM?: string;
	EMAIL_FROM_NAME?: string;
	/** Femke: held sales that need her action. */
	SCRADA_ALERT_TO?: string;
	/** DRP team: cc on held sales, and run failures. */
	SCRADA_ALERT_TEAM?: string;
}

export interface BridgeConfig {
	heyclients: { token: string; locationId: string };
	scrada: { environment: ScradaEnvironment; companyId: string; apiKey: string; password: string };
	liveFrom: string;
	dryRun: boolean;
}

/** Config from the environment, or the reason the bridge is off. */
export function bridgeConfig(env: BridgeEnv): { config: BridgeConfig } | { off: string } {
	const missing = (
		[
			'HEYCLIENTS_TOKEN',
			'HEYCLIENTS_LOCATION_ID',
			'SCRADA_COMPANY_ID',
			'SCRADA_API_KEY',
			'SCRADA_PASSWORD',
			'SCRADA_LIVE_FROM'
		] as const
	).filter((k) => !env[k]);
	if (missing.length > 0) return { off: `not configured: ${missing.join(', ')}` };
	if (!/^\d{4}-\d{2}-\d{2}$/.test(env.SCRADA_LIVE_FROM!)) {
		return { off: `SCRADA_LIVE_FROM must be YYYY-MM-DD, got "${env.SCRADA_LIVE_FROM}"` };
	}
	return {
		config: {
			heyclients: { token: env.HEYCLIENTS_TOKEN!, locationId: env.HEYCLIENTS_LOCATION_ID! },
			scrada: {
				environment: env.SCRADA_ENVIRONMENT ?? 'test',
				companyId: env.SCRADA_COMPANY_ID!,
				apiKey: env.SCRADA_API_KEY!,
				password: env.SCRADA_PASSWORD!
			},
			liveFrom: env.SCRADA_LIVE_FROM!,
			dryRun: env.SCRADA_DRY_RUN !== false
		}
	};
}

export interface BridgeReport {
	status: 'off' | 'waiting' | 'ok' | 'error';
	reason?: string;
	dryRun?: boolean;
	environment?: ScradaEnvironment;
	window?: { from: string; to: string };
	counts?: Record<string, number>;
	held?: { saleId: string; day: string; amount: string; problems: string[] }[];
	failed?: { saleId: string; error: string }[];
	/** Dry run only: what would be sent. */
	wouldSend?: { saleId: string; day: string; amount: string; invoice: boolean }[];
	/** What happened with alert e-mails this run. */
	alerts?: string;
}

/** Sends one alert e-mail; returns the provider's message id. */
export type Notifier = (message: BrevoMessage) => Promise<string>;

interface AlertConfig {
	notify: Notifier;
	from: BrevoMessage['from'];
	to: BrevoMessage['to'];
	team: BrevoMessage['to'];
}

const ERROR_ALERT_EVERY_MS = 6 * 60 * 60 * 1000;

function alertConfig(env: BridgeEnv, notify?: Notifier): AlertConfig | null {
	const from = parseAddressList(env.EMAIL_FROM)[0];
	const sender =
		notify ??
		(env.BREVO_API_KEY ? (m: BrevoMessage) => sendBrevoEmail(env.BREVO_API_KEY!, m) : null);
	if (!sender || !from) return null;
	return {
		notify: sender,
		from: { ...from, name: env.EMAIL_FROM_NAME || 'Femke De Muynck – website' },
		to: parseAddressList(env.SCRADA_ALERT_TO),
		team: parseAddressList(env.SCRADA_ALERT_TEAM)
	};
}

async function sendAlert(
	db: DB,
	alerts: AlertConfig,
	template: string,
	to: BrevoMessage['to'],
	cc: BrevoMessage['to'],
	rendered: { subject: string; html: string }
) {
	const messageId = await alerts.notify({
		from: alerts.from,
		to,
		cc: cc.filter((c) => !to.some((t) => t.email === c.email)),
		replyTo: cc[0],
		subject: rendered.subject,
		html: rendered.html,
		tags: ['scrada-bridge', template]
	});
	// Same outbox as the site's other e-mails (/admin/emails).
	await db.insert(emailLog).values({
		id: uuidv7(),
		template,
		to: to.map((t) => t.email).join(', '),
		subject: rendered.subject,
		html: rendered.html,
		status: 'sent',
		messageId: messageId || 'brevo'
	});
}

/** Team alert for a failed run, at most once per ERROR_ALERT_EVERY_MS. */
async function alertFailure(
	db: DB,
	alerts: AlertConfig | null,
	now: () => Date,
	summary: { reason: string; failed: { saleId: string; error: string }[] }
): Promise<string> {
	if (!alerts || alerts.team.length === 0) return 'failure not mailed (no team address)';
	const since = new Date(now().getTime() - ERROR_ALERT_EVERY_MS).toISOString();
	const recent = await db
		.select({ id: auditLog.id })
		.from(auditLog)
		.where(and(eq(auditLog.action, 'scrada.alert.error'), gt(auditLog.createdAt, since)))
		.limit(1);
	if (recent.length) return 'failure already mailed in the last 6 hours';
	await sendAlert(db, alerts, 'scrada-error', alerts.team, [], renderScradaError(summary));
	await db.insert(auditLog).values({
		id: uuidv7(),
		actorId: null,
		action: 'scrada.alert.error',
		target: summary.reason.slice(0, 500),
		createdAt: now().toISOString()
	});
	return 'failure mailed to the team';
}

/** "21, 6" → [21, 6]; empty or invalid → [21]. */
export function vatRates(value: string | undefined): number[] {
	const rates = (value ?? '')
		.split(/[,;\s]+/)
		.filter((v) => v.trim() !== '')
		.map((v) => Number(v))
		.filter((n) => Number.isFinite(n) && n >= 0 && n <= 100);
	return rates.length ? [...new Set(rates)] : [21];
}

const problemKey = (problems: { code: string }[]) =>
	[...new Set(problems.map((p) => p.code))].sort().join(',');

export interface BridgeDeps {
	heyclients?: HeyClientsClient;
	scrada?: Pick<ScradaClient, 'addReceipts'>;
	codes?: ScradaCodes;
	now?: () => Date;
	/** Replaces Brevo (tests). */
	notify?: Notifier;
}

const euro = (cents: number) => `€${(cents / 100).toFixed(2)}`;

function addDays(day: string, days: number): string {
	const d = new Date(`${day}T12:00:00Z`);
	d.setUTCDate(d.getUTCDate() + days);
	return d.toISOString().slice(0, 10);
}

/** SyncStore over the scrada_sync table (only `sent` rows count as sent). */
class DbSyncStore implements SyncStore {
	constructor(
		private db: DB,
		private sales: Map<string, Sale>,
		private sentRows: Map<string, typeof scradaSync.$inferSelect>
	) {}

	async get(saleId: string): Promise<SyncRecord | null> {
		const r = this.sentRows.get(saleId);
		return r
			? {
					saleId,
					receiptId: r.receiptId,
					hash: r.hash,
					scradaId: r.scradaId,
					sentAt: r.sentAt ?? ''
				}
			: null;
	}

	async put(record: SyncRecord): Promise<void> {
		const sale = this.sales.get(record.saleId);
		const values = {
			status: 'sent',
			receiptId: record.receiptId,
			hash: record.hash,
			scradaId: record.scradaId,
			saleDay: sale ? brusselsDate(sale.paidAt) : '',
			amountCents: sale ? saleTotalCents(sale) : 0,
			problems: [],
			sentAt: record.sentAt,
			updatedAt: record.sentAt
		};
		await this.db
			.insert(scradaSync)
			.values({ saleId: record.saleId, ...values })
			.onConflictDoUpdate({ target: scradaSync.saleId, set: values });
	}
}

export async function runScradaBridge(
	db: DB,
	env: BridgeEnv,
	deps: BridgeDeps = {}
): Promise<BridgeReport> {
	const cfg = bridgeConfig(env);
	if ('off' in cfg) return { status: 'off', reason: cfg.off };
	const { config } = cfg;
	const now = deps.now ?? (() => new Date());
	const today = brusselsDate(now());
	const base = { dryRun: config.dryRun, environment: config.scrada.environment };
	if (today < config.liveFrom) {
		return {
			...base,
			status: 'waiting',
			reason: `go-live is ${config.liveFrom}, today is ${today}`
		};
	}

	const from = [config.liveFrom, addDays(today, -LOOKBACK_DAYS)].sort().at(-1)!;
	// HeyClients filters by UTC date; one extra day so a Belgian day is never cut off.
	const window = { startAt: addDays(from, -1), endAt: addDays(today, 1) };
	const heyclients = deps.heyclients ?? createHeyClientsClient(config.heyclients);

	try {
		const transactions = await heyclients.listTransactions(window);
		const ids = transactions.map((t) => t._id);
		const rows = ids.length
			? await db.select().from(scradaSync).where(inArray(scradaSync.saleId, ids))
			: [];
		const sentRows = new Map(rows.filter((r) => r.status === 'sent').map((r) => [r.saleId, r]));
		const allRows = new Map(rows.map((r) => [r.saleId, r]));
		const heldItems: ScradaHeldItem[] = [];

		const results = await collectHeyClientsSales(
			{ ...heyclients, listTransactions: async () => transactions },
			window,
			{
				allowedVatRates: vatRates(env.SCRADA_VAT_RATES),
				skip: (t) => {
					if (brusselsDate(t.createdAt) < config.liveFrom) return true;
					const r = sentRows.get(t._id);
					return Boolean(r?.sentAt && t.updatedAt && t.updatedAt <= r.sentAt);
				}
			}
		);

		const counts: Record<string, number> = {
			transactions: transactions.length,
			ignored: 0,
			held: 0
		};
		const held: NonNullable<BridgeReport['held']> = [];
		const ready: Sale[] = [];
		for (const r of results) {
			// A paid HeyClients invoice or payment link has no checkout order: held and mailed,
			// so Femke books it herself (promised by Par, 21 Dec 2026). Other sale-less results
			// (failed, pending, test) are ignored.
			const info = r.sale
				? {
						day: brusselsDate(r.sale.paidAt),
						amount: saleTotalCents(r.sale),
						customer: r.sale.customer?.name ?? '',
						company: r.sale.customer?.companyName ?? null
					}
				: r.payment
					? {
							day: brusselsDate(r.payment.paidAt),
							amount: r.payment.amountCents,
							customer: r.payment.customer,
							company: null
						}
					: null;
			if (!info || info.day < config.liveFrom) {
				counts.ignored++;
				continue;
			}
			const day = info.day;
			if (r.sale && r.problems.length === 0) {
				ready.push(r.sale);
				continue;
			}
			counts.held++;
			const amount = info.amount;
			held.push({
				saleId: r.transactionId,
				day,
				amount: euro(amount),
				problems: r.problems.map((p) => `${p.code}: ${p.detail}`)
			});
			if (config.dryRun) continue;
			const already = sentRows.get(r.transactionId);
			if (allRows.get(r.transactionId)?.notifiedKey !== problemKey(r.problems)) {
				heldItems.push({
					transactionId: r.transactionId,
					day,
					amount: euro(amount).replace('.', ','),
					customer: info.customer,
					company: info.company,
					vatAsTyped: r.vatNumberAsTyped,
					alreadyInScrada: Boolean(already),
					problems: r.problems
				});
			}
			// A sale that was sent and later got a problem (e.g. a refund) stays `sent`: the
			// problems tell a human to correct it in Scrada.
			await db
				.insert(scradaSync)
				.values({
					saleId: r.transactionId,
					status: 'held',
					saleDay: day,
					amountCents: amount,
					problems: r.problems
				})
				.onConflictDoUpdate({
					target: scradaSync.saleId,
					set: {
						status: already ? 'sent' : 'held',
						problems: r.problems,
						updatedAt: now().toISOString()
					}
				});
		}

		const sales = new Map(ready.map((s) => [s.id, s]));
		const codes = deps.codes ?? UNCONFIRMED_CODES;
		let syncResults: SyncResult[];
		let wouldSend: BridgeReport['wouldSend'];
		if (config.dryRun) {
			wouldSend = ready.map((s) => ({
				saleId: s.id,
				day: brusselsDate(s.paidAt),
				amount: euro(saleTotalCents(s)),
				invoice: toPosReceipt(s, { codes, source: SOURCE }).convertToInvoice ?? false
			}));
			syncResults = [];
		} else {
			const scrada = deps.scrada ?? createScradaClient({ ...config.scrada, language: 'NL' });
			syncResults = await syncSales(ready, {
				client: scrada,
				store: new DbSyncStore(db, sales, sentRows),
				codes,
				source: SOURCE,
				liveFrom: config.liveFrom,
				now
			});
		}
		for (const r of syncResults) counts[r.status] = (counts[r.status] ?? 0) + 1;
		counts.skipped = transactions.length - results.length;
		const failed = syncResults
			.filter((r) => r.status === 'failed' || r.status === 'invalid')
			.map((r) => ({ saleId: r.saleId, error: r.error ?? r.status }));

		// Alerts. A failed e-mail never fails the run: it is retried next run.
		const alerts = alertConfig(env, deps.notify);
		const alertNotes: string[] = [];
		if (heldItems.length) {
			if (!alerts || alerts.to.length === 0) {
				alertNotes.push(`${heldItems.length} held not mailed (alerts not configured)`);
			} else {
				try {
					await sendAlert(
						db,
						alerts,
						'scrada-held',
						alerts.to,
						alerts.team,
						renderScradaHeld(heldItems)
					);
					for (const h of heldItems) {
						await db
							.update(scradaSync)
							.set({ notifiedKey: problemKey(h.problems), notifiedAt: now().toISOString() })
							.where(eq(scradaSync.saleId, h.transactionId));
					}
					alertNotes.push(`${heldItems.length} held mailed`);
				} catch (error) {
					alertNotes.push(
						`held mail failed: ${error instanceof Error ? error.message : String(error)}`
					);
				}
			}
		}
		if (failed.length) {
			alertNotes.push(
				await alertFailure(db, alerts, now, {
					reason: 'Scrada did not accept some receipts.',
					failed
				}).catch((e) => `failure mail failed: ${e instanceof Error ? e.message : String(e)}`)
			);
		}

		const report: BridgeReport = {
			...base,
			...(alertNotes.length ? { alerts: alertNotes.join('; ') } : {}),
			status: failed.length ? 'error' : 'ok',
			window: { from, to: today },
			counts,
			held,
			failed,
			...(wouldSend ? { wouldSend } : {})
		};
		await log(db, report);
		return report;
	} catch (error) {
		const report: BridgeReport = {
			...base,
			status: 'error',
			reason: error instanceof Error ? error.message : String(error)
		};
		report.alerts = await alertFailure(db, alertConfig(env, deps.notify), now, {
			reason: report.reason ?? 'unknown error',
			failed: []
		}).catch((e) => `failure mail failed: ${e instanceof Error ? e.message : String(e)}`);
		await log(db, report).catch(() => {});
		return report;
	}
}

async function log(db: DB, report: BridgeReport) {
	const c = report.counts ?? {};
	const summary = [
		report.dryRun ? 'dry-run' : report.environment,
		report.status,
		...Object.entries(c).map(([k, v]) => `${k} ${v}`),
		report.reason ?? ''
	]
		.filter(Boolean)
		.join(' · ');
	await db
		.insert(auditLog)
		.values({ id: uuidv7(), actorId: null, action: 'scrada.sync', target: summary.slice(0, 500) });
}

/**
 * Read-only look at the receipts Scrada holds (last 14 days), to learn which field says whether
 * a receipt was processed into the day book. Shows field names, the receipt id and only the
 * values of status-like fields: no names, addresses or VAT numbers.
 */
export async function inspectScradaReceipts(
	env: BridgeEnv,
	deps: { scrada?: Pick<ScradaClient, 'listReceipts'>; now?: () => Date } = {}
): Promise<Record<string, unknown>> {
	const cfg = bridgeConfig({ ...env, SCRADA_LIVE_FROM: env.SCRADA_LIVE_FROM || '2000-01-01' });
	if ('off' in cfg) return { status: 'off', reason: cfg.off };
	const now = deps.now ?? (() => new Date());
	const scrada = deps.scrada ?? createScradaClient({ ...cfg.config.scrada, language: 'NL' });
	// Scrada wants full date-times here ("2026-12-05" alone is refused).
	const from = toBrusselsIso(new Date(now().getTime() - 14 * 24 * 60 * 60 * 1000));
	const { receipts } = await scrada.listReceipts({
		fromReceiptCreatedOn: from,
		tillReceiptCreatedOn: toBrusselsIso(now()),
		pageSize: 50
	});
	const interesting = /status|state|process|book|journal|invoic|error|valid|final|closed|day/i;
	const scalar = (v: unknown) => v === null || ['string', 'number', 'boolean'].includes(typeof v);
	return {
		status: 'ok',
		environment: cfg.config.scrada.environment,
		from,
		count: receipts.length,
		receipts: receipts.slice(0, 10).map((r) => {
			const rec = r as Record<string, unknown>;
			return {
				receiptID: rec.receiptID ?? null,
				number: rec.number ?? rec.receiptNumber ?? null,
				keys: Object.keys(rec).sort(),
				fields: Object.fromEntries(
					Object.entries(rec).filter(([k, v]) => interesting.test(k) && scalar(v))
				)
			};
		})
	};
}

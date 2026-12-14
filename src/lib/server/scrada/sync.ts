/**
 * One sync run: paid sales in, receipts out to Scrada.
 *
 * - `liveFrom` is the go-live day agreed with Femke (Belgian date). Until then she enters her
 *   dagontvangsten by hand, so anything paid earlier is skipped: no backfill, no double days.
 * - A sale is only (re)sent when its receipt changed since the last successful send. Resending
 *   is harmless anyway: the same receiptID updates the receipt in Scrada instead of adding one.
 * - A failed run marks its sales `failed` and stores nothing, so the next run simply retries.
 */
import type { ScradaClient } from './client';
import type { ScradaCodes } from './codes';
import { SaleValidationError, toPosReceipt } from './mapper';
import type { Sale } from './sale';
import { brusselsDate } from './time';
import type { PosReceipt } from './types';

export interface SyncRecord {
	saleId: string;
	receiptId: string;
	hash: string;
	scradaId: string;
	sentAt: string;
}

/** Where we remember what was sent. Back it with a table (Neon / D1) in the deployed bridge. */
export interface SyncStore {
	get(saleId: string): Promise<SyncRecord | null>;
	put(record: SyncRecord): Promise<void>;
}

export type SyncStatus = 'sent' | 'unchanged' | 'before-live' | 'invalid' | 'failed';

export interface SyncResult {
	saleId: string;
	status: SyncStatus;
	scradaId?: string;
	error?: string;
}

export interface SyncOptions {
	client: Pick<ScradaClient, 'addReceipts'>;
	store: SyncStore;
	codes: ScradaCodes;
	source: string;
	/** Go-live day, YYYY-MM-DD in Belgian time. */
	liveFrom: string;
	now?: () => Date;
}

async function sha256(text: string): Promise<string> {
	const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
	return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function syncSales(sales: Sale[], options: SyncOptions): Promise<SyncResult[]> {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(options.liveFrom)) {
		throw new Error(`liveFrom must be YYYY-MM-DD, got "${options.liveFrom}"`);
	}
	const now = options.now ?? (() => new Date());
	const results: SyncResult[] = [];
	const pending: { sale: Sale; receipt: PosReceipt; hash: string }[] = [];

	for (const sale of sales) {
		if (brusselsDate(sale.paidAt) < options.liveFrom) {
			results.push({ saleId: sale.id, status: 'before-live' });
			continue;
		}
		let receipt: PosReceipt;
		try {
			receipt = toPosReceipt(sale, { codes: options.codes, source: options.source });
		} catch (error) {
			const message =
				error instanceof SaleValidationError ? error.problems.join('; ') : String(error);
			results.push({ saleId: sale.id, status: 'invalid', error: message });
			continue;
		}
		const hash = await sha256(JSON.stringify(receipt));
		const previous = await options.store.get(sale.id);
		if (previous?.hash === hash) {
			results.push({ saleId: sale.id, status: 'unchanged', scradaId: previous.scradaId });
			continue;
		}
		pending.push({ sale, receipt, hash });
	}

	if (pending.length === 0) return results;

	let ids: string[];
	try {
		ids = await options.client.addReceipts(pending.map((p) => p.receipt));
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		for (const p of pending) results.push({ saleId: p.sale.id, status: 'failed', error: message });
		return results;
	}

	const sentAt = now().toISOString();
	for (const [i, p] of pending.entries()) {
		const scradaId = ids[i];
		await options.store.put({
			saleId: p.sale.id,
			receiptId: p.receipt.receiptID ?? '',
			hash: p.hash,
			scradaId,
			sentAt
		});
		results.push({ saleId: p.sale.id, status: 'sent', scradaId });
	}
	return results;
}

/** In-memory store for tests and dry runs. */
export class MemorySyncStore implements SyncStore {
	readonly records = new Map<string, SyncRecord>();
	async get(saleId: string) {
		return this.records.get(saleId) ?? null;
	}
	async put(record: SyncRecord) {
		this.records.set(record.saleId, record);
	}
}

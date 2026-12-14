/**
 * Manual check against Scrada's TEST environment (never production). Skipped unless
 * SCRADA_SANDBOX=1. Sends three sample receipts (BE consumer, BE business, NL business),
 * then reads them back. Check the result in https://mytest.scrada.be afterwards:
 * the consumer sale in the dagontvangsten, the two business sales as draft invoices.
 *
 *   SCRADA_SANDBOX=1 SCRADA_COMPANY_ID=… SCRADA_API_KEY=… SCRADA_API_PASSWORD=… \
 *     npx vitest run src/lib/server/scrada/sandbox.spec.ts
 */
import { describe, expect, it } from 'vitest';
import { createScradaClient } from './client';
import { UNCONFIRMED_CODES } from './codes';
import { beBusinessSale, beConsumerSale, nlBusinessSale } from './fixtures';
import { toPosReceipt } from './mapper';
import { toBrusselsIso } from './time';

const env = process.env;

describe.skipIf(env.SCRADA_SANDBOX !== '1')('Scrada sandbox (manual)', () => {
	it('accepts the three sample receipts and lists them', { timeout: 120_000 }, async () => {
		const client = createScradaClient({
			environment: 'test',
			companyId: env.SCRADA_COMPANY_ID ?? '',
			apiKey: env.SCRADA_API_KEY ?? '',
			password: env.SCRADA_API_PASSWORD ?? '',
			language: 'NL'
		});

		const run = Date.now().toString(36);
		const paidAt = new Date().toISOString();
		const sales = [
			beConsumerSale(`${run}-1`, paidAt),
			beBusinessSale(`${run}-2`, paidAt),
			nlBusinessSale(`${run}-3`, paidAt)
		];
		const receipts = sales.map((s) =>
			toPosReceipt(s, { codes: UNCONFIRMED_CODES, source: 'sandbox' })
		);

		// One request per scenario, so one rejected receipt does not hide the others.
		const labels = ['BE consumer 21%', 'BE business 21%', 'NL business 0% reverse charge'];
		const outcome: { scenario: string; result: string }[] = [];
		for (const [i, receipt] of receipts.entries()) {
			try {
				const [id] = await client.addReceipts([receipt]);
				outcome.push({ scenario: labels[i], result: `ok ${id}` });
			} catch (error) {
				outcome.push({
					scenario: labels[i],
					result: error instanceof Error ? error.message : String(error)
				});
			}
		}
		for (const o of outcome) console.log(`\n${o.scenario}:\n${o.result}`);
		const accepted = receipts.filter((_, i) => outcome[i].result.startsWith('ok'));

		const from = toBrusselsIso(new Date(Date.now() - 60 * 60_000));
		const till = toBrusselsIso(new Date(Date.now() + 60 * 60_000));
		const { receipts: back, marker } = await client.listReceipts({
			fromReceiptCreatedOn: from,
			tillReceiptCreatedOn: till
		});
		const ours = back.filter((r) => accepted.some((x) => x.receiptID === r.receiptID));
		console.table(
			ours.map((r) => ({ receiptID: r.receiptID, number: r.number, total: r.totalInclVat }))
		);
		console.log('marker:', marker);
		expect(outcome.filter((o) => !o.result.startsWith('ok'))).toEqual([]);
		expect(ours.length).toBe(accepted.length);
	});
});

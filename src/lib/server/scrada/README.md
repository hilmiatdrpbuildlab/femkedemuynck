# Scrada bridge

Sends every paid Academy sale to Scrada as a POS receipt ("Scrada receipts"), so Femke's books in Scrada (FDM Collective BV) fill themselves.

```
Buyer → HeyClients checkout (Stripe) → [this bridge] → Scrada → accountant
```

**Source of truth.** The emails from Femke and Scrada (Nov–Dec 2026) win over `execution_plan.md`. Femke's sales page, checkout and VAT calculation run on HeyClients, so this bridge reads from HeyClients. The plan's own checkout (Mollie/Stripe, own invoices) is on hold until Par confirms with Femke whether it is still wanted. If it ever goes live, it becomes a second source adapter, and `src/lib/server/invoices.ts` must stop numbering its own invoices: Scrada makes them.

## What Scrada does with a receipt (Femke's choices)

| Sale                        | Receipt                   | In Scrada                                                                                                                    |
| --------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| No VAT number               | `convertToInvoice: false` | Dagontvangstenboek                                                                                                           |
| VAT number (BE or other EU) | `convertToInvoice: true`  | Draft invoice (`conceptfactuur`) for Femke to review; Scrada books it out of the dagontvangsten, so nothing is counted twice |

- VAT rate and amount come from HeyClients, never from Stripe (Stripe only knows the total).
- Every date-time is sent in Europe/Brussels time: the day of a sale is the Belgian day.
- Femke wants drafts first, and automatic sending later. That switch is a Scrada setting, not code.

## Files

| File          | Role                                                                                                                         |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `client.ts`   | `createScradaClient`: POST/GET `/company/{companyID}/pos/receipts`, auth headers, test/prod host, batching, retry on 429/5xx |
| `sale.ts`     | Neutral `Sale` model. Each source adapter produces these                                                                     |
| `mapper.ts`   | `toPosReceipt`, `validateSale`: the rules above, plus "payments = total"                                                     |
| `codes.ts`    | Scrada's integer codes (`vatType`, `itemType`, …). **Unconfirmed**, see below                                                |
| `sync.ts`     | `syncSales`: go-live cut-over, change detection, per-sale result                                                             |
| `time.ts`     | Brussels timestamps and dates                                                                                                |
| `fixtures.ts` | Sample sales (BE consumer, BE business, NL business)                                                                         |
| `*.spec.ts`   | Unit tests. `sandbox.spec.ts` calls the real test API and is skipped by default                                              |

The folder has no `$app` or `$lib` imports, so it can run inside this app or in a small standalone Worker.

Around it, in this app:

| File                                         | Role                                                                                       |
| -------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `../heyclients/client.ts`                    | Read-only HeyClients (HighLevel) API client: transactions, orders, contacts                |
| `../heyclients/to-sale.ts`                   | HeyClients transaction + order + contact → `Sale`, or `problems` when a human must look    |
| `../scrada-bridge.ts`                        | One run of the job: window, skip already-sent, hold problems, send, `scrada_sync`, audit   |
| `src/routes/api/cron/scrada-sync/+server.ts` | `POST`, `Authorization: Bearer $CRON_SECRET`. Returns the run report (ids, amounts, codes) |
| `worker/index.js`                            | Worker entry = SvelteKit + `scheduled()`: the hourly Cron Trigger calls the endpoint above |
| table `scrada_sync` (`drizzle/0001_…`)       | One row per transaction: `sent` (hash, Scrada id) or `held` (problems)                     |

## Configuration

| Name                     | Where                  | Value                                                                   |
| ------------------------ | ---------------------- | ----------------------------------------------------------------------- |
| `CRON_SECRET`            | secret                 | Long random string. Without it the endpoint and the cron do nothing     |
| `HEYCLIENTS_TOKEN`       | secret                 | Femke's Private Integration Token (read-only scopes)                    |
| `HEYCLIENTS_LOCATION_ID` | var (`wrangler.jsonc`) | `T1INIETVjBEPSQzSCIcf`                                                  |
| `SCRADA_ENVIRONMENT`     | var                    | `test` (sandbox) or `production`                                        |
| `SCRADA_COMPANY_ID`      | secret                 | Company UUID in Scrada                                                  |
| `SCRADA_API_KEY`         | secret                 | Scrada: menu > Instellingen > API-sleutels                              |
| `SCRADA_PASSWORD`        | secret                 | The password of that API key                                            |
| `SCRADA_LIVE_FROM`       | var                    | Go-live day agreed with Femke, `YYYY-MM-DD` (Belgian date). Empty = off |
| `SCRADA_DRY_RUN`         | var                    | `1` (default): map and report only. `0`: really send                    |
| `BREVO_API_KEY`          | secret                 | Brevo API key (alerts)                                                  |
| `EMAIL_FROM`             | var                    | Sender, must be a verified sender/domain in Brevo                       |
| `SCRADA_ALERT_TO`        | var                    | Femke: `ugc@byfxm.com`                                                  |
| `SCRADA_ALERT_TEAM`      | var                    | DRP team: cc on held sales, and run failures                            |

Secrets: `npx wrangler secret put NAME` (production) and `.env` (local), never in the repo. For production, Femke creates the Scrada API key in her own account and shares it through a password manager, not by email. (`sandbox.spec.ts` still reads `SCRADA_API_PASSWORD` for the manual sandbox check.)

## How the job runs

- **Hourly at :15** (Cron Trigger). Scrada processes receipts nightly at 00:30 Belgian time; Belgium's offset is whole hours, so there is always a run at 00:15 Belgian time, before that.
- Each run reads the HeyClients transactions of the **last 7 days** (never before `SCRADA_LIVE_FROM`). Only `succeeded` ones are sales; failed and pending attempts are ignored.
- **One receipt per payment**: each instalment of a 2×/3× plan is its own transaction, so its own receipt on the day it was paid. `receiptID` = `hc-<transaction id>`; resending updates instead of duplicating.
- Already sent and not changed since → skipped without extra API calls.
- **Held, not sent** (stored as `held` with the reason, re-checked every run): refunds, amounts that don't add up, an unreadable VAT number, 0% VAT without a valid VAT number. A refund on a sale that was already sent keeps it `sent` with the problem noted: correct it in Scrada by hand.
- Also held, with a mail to Femke: a paid HeyClients **invoice or payment link** (no checkout order: she books it herself), and a sale at a **VAT rate that is not set up** (`SCRADA_VAT_RATES`, default `21`; 0% reverse charge included). Both were promised to Femke by Par on 21 Dec 2026: only checkout payments are booked automatically, and a new VAT rate needs a one-time change first (add the rate to `SCRADA_VAT_RATES` and its category in Scrada Receipts).
- Also held, with a mail to Femke: a sale with a **VAT number from another country than Belgium** charged at 21% (Femke, 28 Dec 2026). Her checkout charges every buyer 21%, but such a company should get a 0% reverse-charge invoice, which she makes herself (and refunds the VAT). Sending it would put a 21% invoice in Scrada. Only the format of the number is checked, not VIES. A 0% sale with a foreign VAT number falls under the VAT-rate rule above instead.
- **Alerts (Brevo)**: when a sale is held, Femke gets one e-mail per problem (Dutch, with what to do: credit note for a refund, fix the VAT number in HeyClients, …), the team in cc. She asked for this on 17 Dec 2026. A run failure mails the team, at most once per 6 hours. A failed e-mail never stops the run and is retried next run. Alerts also land in the CMS outbox (`email_log`).
- Every run writes one `audit_log` line (`scrada.sync`) and logs its report (Cloudflare Workers logs, observability is on).

Run by hand (same report as the cron):

```bash
curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://femkedemuynck.goosebumpsevents.workers.dev/api/cron/scrada-sync
```

## Sandbox (https://mytest.scrada.be, API https://apitest.scrada.be/v1/)

1. The password came as a one-time link: save it in the team password manager when it is opened. E-mail is off in the test environment, so there is no password reset.
2. The sandbox company **FDM Collective BV** exists, company ID `aa321364-f7cd-4aea-a53f-cae7e0f3680d` (use it as `SCRADA_COMPANY_ID`). Companies cannot be created through the API, only in the portal.
3. Create an API key: Settings > API Keys > Add new (there was none on 11 Dec 2026).
4. Settings > Integrations > Scrada Receipts. Receipts are not processed without it. **Done in the sandbox on 11 Dec 2026** (Config #1):
   - Retrieve receipts: on, into the book **Dagontvangsten** (a day runs 00:00:00–23:59:59; the opening time is set per book).
   - VAT categories: 21% → `Ontvangsten (21%)`, 0% → `Ontvangsten (0%)`. 12%, 6% and NA are not mapped (the Academy is sold at 21%).
   - Sync payment methods: on, with "Automatically create Receipts payment methods in Scrada", so names like "Stripe – kaart" appear by themselves.
   - Convert receipts to invoices: on, into the sales invoice book **V1**, rule **Ticket with VAT number**, status Start. (The other rules, "Ticket with customer" and "Ticket with Receipts payment method", would also invoice consumers or depend on payment names.)
   - Not found on this page: whether a converted invoice stays a draft or is sent. The book settings pages hold a password field, so check this by hand in Settings > Books > V1.
5. Run the manual check, then look at the result in the portal:

```bash
SCRADA_SANDBOX=1 SCRADA_COMPANY_ID=… SCRADA_API_KEY=… SCRADA_API_PASSWORD=… \
  npx vitest run src/lib/server/scrada/sandbox.spec.ts
```

`npm test` runs the unit tests only.

## Still to build

1. **Real Scrada codes** in `codes.ts` once Scrada answers (one-file change).
2. **Refunds**: decide with Scrada how to send them; until then they are held.
3. **Nightly check**: paid HeyClients transactions vs `listReceipts` in Scrada.

## Open questions (answer before go-live)

**Scrada**

- Real values for the integer codes in `codes.ts` (`vatType` for 21% and for 0% reverse charge, `itemType`, `unitType`, payment `type`, `paymentMethodType`). The docs' example uses 1 everywhere.
- Refunds (48-hour policy): resend the receipt with changed content, a negative receipt, or a credit note? `validateSale` refuses non-positive totals until this is known.
- Does "send something every day, €0 if there were no sales" also apply to POS receipts? Anja wrote it under the daily-totals route. When the integration is started, Scrada warns that starting before any ticket arrives "may result in empty" days being recorded, which suggests it fills days without sales itself. Confirm.

**Femke and her accountant: answered 17 Dec 2026**

- 0% VAT for the Dutch buyer was a setting error, fixed in HeyClients: all consumers (BE, NL, other EU) pay Belgian 21%, confirmed by her accountant. The one 0% sale (7 Dec, €360) she booked by hand: the bridge ignores it (before go-live). Remaining instalments of that 3× plan may still come in at 0% (existing Stripe subscription): the bridge holds and mails them.
- One invoice per instalment: OK. Invoices as **drafts (concept)** first; automatic sending later. Set in her Scrada account (Integrations > Scrada Receipts), not in this code.
- VAT number field cannot be made stricter in HeyClients; she added an example (BE0123456789). Invoices only for numbers that pass our check, the rest goes to her (alert mail).
- Refunds: none yet. Flag them and mail her (done: alert mail).
- Production Scrada API key + password: sent as a one-time link; company ID `e1bbb111-cd05-4fa9-b966-1b7459934e19`.
- Go-live: **1 January 2027** if the tests are done, otherwise 1 February 2027.

## Go-live

1. All sandbox scenarios pass: BE consumer, BE business, NL business, instalment, refund, a sale at 23:50 and at 00:10 Belgian time, the same sale sent twice.
2. Database: `npm run db:migrate` against Neon (creates `scrada_sync`).
3. Secrets: `CRON_SECRET`, `HEYCLIENTS_TOKEN`, `SCRADA_COMPANY_ID`, `SCRADA_API_KEY`, `SCRADA_PASSWORD` with `npx wrangler secret put`. First with the sandbox (`SCRADA_ENVIRONMENT=test`).
4. **Dry run on real data**: set `SCRADA_LIVE_FROM` to a recent day, keep `SCRADA_DRY_RUN=1`, deploy, call the endpoint and compare `wouldSend` with HeyClients. Then `SCRADA_DRY_RUN=0` against the sandbox and look at the receipts in mytest.scrada.be.
5. Agree `SCRADA_LIVE_FROM` with Femke at least a week ahead (start of a month is easiest for the accountant). She keeps entering her dagontvangsten by hand until the day before. No backfill.
6. Tell Scrada (Anja) the tests passed, so they start the integration on Femke's account **on the go-live day, not earlier**. Starting it records days, empty ones included, from that moment, which would clash with the days Femke still enters by hand.
7. Switch to production: Femke's API key and company id, `SCRADA_ENVIRONMENT=production`, `SCRADA_LIVE_FROM=<go-live day>`, `SCRADA_DRY_RUN=0`, deploy.
8. Femke's production company is registered on Peppol (Scrada: Register, included in the subscription). The sandbox company is not, so invoices to business buyers there cannot go out via Peppol.
9. First two weeks: check daily that every paid HeyClients transaction shows up in Scrada, and look at `held` rows in `scrada_sync`.

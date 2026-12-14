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

## Secrets

| Name                                    | Value                                                      |
| --------------------------------------- | ---------------------------------------------------------- |
| `SCRADA_ENV`                            | `test` or `production`                                     |
| `SCRADA_COMPANY_ID`                     | Company UUID in Scrada                                     |
| `SCRADA_API_KEY`, `SCRADA_API_PASSWORD` | Scrada: menu > Instellingen > API-sleutels                 |
| `SCRADA_LIVE_FROM`                      | Go-live day agreed with Femke, `YYYY-MM-DD` (Belgian date) |

Wrangler secrets in production, never in the repo. For production, Femke creates the API key in her own account and shares it through a password manager, not by email.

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

1. **HeyClients adapter**: `HeyClients order → Sale`. Write it once the order/webhook payload is visible in Femke's HeyClients account (we are invited as team member). It needs: customer (name, company, country, VAT number), products, VAT rate and amount per line, payment details, paid-at time.
2. **Trigger**: a HeyClients webhook for paid orders if it exists, otherwise a Cron Trigger that polls. Plus a nightly check: paid orders in HeyClients vs `listReceipts` in Scrada.
3. **Persistent `SyncStore`**: one table (`saleId`, `receiptId`, `hash`, `scradaId`, `sentAt`), in Neon or D1.
4. **Alerts** on `invalid` and `failed` results (e-mail to the team).
5. **Deployment**: small Worker with its own secrets, so it does not wait for the new website.

## Open questions (answer before go-live)

**Scrada**

- Real values for the integer codes in `codes.ts` (`vatType` for 21% and for 0% reverse charge, `itemType`, `unitType`, payment `type`, `paymentMethodType`). The docs' example uses 1 everywhere.
- Refunds (48-hour policy): resend the receipt with changed content, a negative receipt, or a credit note? `validateSale` refuses non-positive totals until this is known.
- Does "send something every day, €0 if there were no sales" also apply to POS receipts? Anja wrote it under the daily-totals route. When the integration is started, Scrada warns that starting before any ticket arrives "may result in empty" days being recorded, which suggests it fills days without sales itself. Confirm.

**Femke and her accountant**

- Instalments (2× / 3×): one receipt per payment on the day it is paid? For business buyers, one invoice for the total or one per instalment? `validateSale` requires payments to equal the receipt total.
- EU consumers outside Belgium: does HeyClients charge their country's VAT (OSS) or 21%? Scrada books whatever rate HeyClients sends. Scrada has an OSS page (Settings > OSS) with per-country VAT types: OSS Goods, OSS Services, OSS Import.

## Go-live

1. All sandbox scenarios pass: BE consumer, BE business, NL business, instalment, refund, a sale at 23:50 and at 00:10 Belgian time, the same sale sent twice.
2. Agree `SCRADA_LIVE_FROM` with Femke at least a week ahead (start of a month is easiest for the accountant). She keeps entering her dagontvangsten by hand until the day before. No backfill.
3. Tell Scrada (Anja) the tests passed, so they start the integration on Femke's account **on the go-live day, not earlier**. Starting it records days, empty ones included, from that moment, which would clash with the days Femke still enters by hand.
4. Femke's production company is registered on Peppol (Scrada: Register, included in the subscription). The sandbox company is not, so invoices to business buyers there cannot go out via Peppol.
5. First two weeks: check daily that every paid HeyClients order shows up in Scrada.

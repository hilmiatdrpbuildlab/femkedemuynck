# Femke De Muynck · The Paid Creator Academy (demo)

One SvelteKit app with four surfaces: the public site, the academy storefront and checkout, the logged-in learning area, and the CMS (`/admin`). It follows `execution_plan.md` and `design_system_architecture.md` (Maison Bordeaux).

Data lives in **Neon Postgres** (Drizzle ORM) and files in **Neon object storage** (S3-compatible). The remaining third-party services are replaced by local stand-ins, each behind the same interface the real service will use. No MFA.

| Plan | In this build | Where |
| --- | --- | --- |
| Neon Postgres + Drizzle | **Real.** Locally without `DATABASE_URL`: embedded PGlite (same SQL and migrations) | `src/lib/server/db/` |
| Neon object storage | **Real.** Presigned PUT uploads straight from the browser; presigned GET for private files. Locally without credentials: files kept in Postgres | `src/lib/server/storage/` |
| Mollie / Stripe | `demo-pay` hosted checkout (`/demo-betaling/…`) that sends **signed webhooks** | `src/lib/server/commerce/provider.ts` |
| Brevo e-mail + contact sync | E-mail outbox (`/admin/emails`) + contacts table (`/admin/berichten`) | `src/lib/server/email/` |
| Better Auth magic links | E-mail + password (PBKDF2), sessions in Postgres | `src/lib/server/auth/` |
| Cloudflare Stream | Simulated player (resume, speed, captions, progress) | `src/lib/components/academy/LessonPlayer.svelte` |
| Workers Cron | Scheduled pages are published on request (at most once a minute) | `publishDue()` in `src/lib/server/content.ts` |

## Run it locally

```bash
npm install          # if npm 10 fails with "edgesOut", use: npx npm@11 install
cp .env.example .env # optional: leave DATABASE_URL empty to use local PGlite
npm run dev          # http://localhost:5173. An empty database is migrated (PGlite) and seeded with demo content.
npm test             # order state machine, VAT and refund rules
npm run check        # svelte-check
npm run build        # Cloudflare Workers build (adapter-cloudflare)
```

`npm run db:reset-local` deletes the local PGlite database (`.data/`), so the next start is fresh.

## Connect Neon

### 1. Database

1. Create a Neon project in an EU region (Frankfurt, matching the audience and GDPR). Copy the **pooled** connection string.
2. Put it in `.env` as `DATABASE_URL=postgresql://…`.
3. Apply the migrations: `npm run db:migrate` (SQL in `./drizzle`, generated from `src/lib/server/db/schema.ts`).
4. Start the app. The first request on an empty database seeds the demo content and the demo accounts.

After a schema change, run `npm run db:generate` to write a new migration, then `npm run db:migrate`. Follow the plan's "expand, then contract" rule.

### 2. Object storage

1. Create two buckets on the same branch:
   - `media-public`, access `public_read` (website images)
   - `media-private`, access `private` (course worksheets)
2. Create a storage credential, and put the endpoint, region, key and secret in `.env` (`AWS_ENDPOINT_URL_S3`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`).
3. Allow browser uploads with CORS on both buckets (Neon supports `PutBucketCors`). For example, with the AWS CLI:

   ```bash
   aws s3api put-bucket-cors --endpoint-url "$AWS_ENDPOINT_URL_S3" --bucket media-public --cors-configuration '{
     "CORSRules": [{ "AllowedOrigins": ["http://localhost:5173", "https://femkedemuynck.com"],
                     "AllowedMethods": ["PUT", "GET", "HEAD"], "AllowedHeaders": ["*"], "MaxAgeSeconds": 3600 }]
   }'
   # same for media-private
   ```

4. Optional: set `MEDIA_PUBLIC_BASE_URL` to the public URL of `media-public` so images skip the Worker. Without it, images are served through `/media/<id>/<name>` with long cache headers.

When storage credentials are set, the media library shows "Neon object storage". Upload flow: `POST /api/uploads` → presigned `PUT` to the bucket → `POST /api/uploads/<id>/complete` (checks the object exists).

### 3. Deploy to Cloudflare Workers

```bash
npx wrangler secret put DATABASE_URL
npx wrangler secret put AWS_ENDPOINT_URL_S3   # and AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY
npx wrangler secret put AUTH_SECRET
npx wrangler secret put PAYMENT_WEBHOOK_SECRET
npm run build && npx wrangler deploy
```

Non-secret values (`AWS_REGION`, bucket names) can go under `vars` in `wrangler.jsonc`. The Worker opens a Neon WebSocket Pool per request and closes it with `waitUntil`. Transactions are used for webhooks, orders, seeding and reordering. Measured bundle: about 340 KiB gzip.

### Current deployment

| | |
| --- | --- |
| Live URL | https://femkedemuynck.goosebumpsevents.workers.dev |
| Cloudflare Worker | `femkedemuynck` (secrets uploaded with `wrangler deploy --secrets-file`) |
| Neon project | `femkedemuynck` (`fragrant-fog-51358200`), `aws-eu-central-1`, branch `main` |
| Buckets | `media-public` (public_read), `media-private` (private). CORS allows the live URL and `http://localhost:5173` |
| Storage credential | `femkedemuynck-worker` (storage:read, storage:write) |

To redeploy: `npm run build && npx wrangler deploy`. Secrets persist between deploys. If you add a custom domain, add it to the bucket CORS rules too.

## Demo accounts

| Role | E-mail | Password |
| --- | --- | --- |
| Admin (Femke) | femke@maisonbordeaux.be | femke-demo |
| Editor | redactie@maisonbordeaux.be | redactie-demo |
| Student (paying in 3 instalments, partway through the course) | student@demo.be | student-demo |

These accounts are seeded into the database. Change or remove them before going live.

## What to try

1. **Buy the course:** go to `/academy`, open "Wat je krijgt", choose a plan, then "Schrijf je in". Use a new e-mail address and pay on the demo page. The confirmation screen waits until the webhook arrives, then you land in `/learn`.
2. **Learn:** play a lesson (simulated playhead), mark it as done, write notes (autosaved), and download a worksheet (signed link, valid for 5 minutes).
3. **Instalments and refunds:** in `/admin/bestellingen/<id>` you can charge the next instalment (successful or failed), expire the grace period, replay a webhook (nothing changes) and refund it.
4. **CMS:**
   - **Pages** (`/admin/paginas`): block editor with live preview at phone, tablet and desktop widths, publishing, scheduling, revisions, and brand-rule checks.
   - **Letters & guides**: written in blocks, like pages.
   - **Media**: direct upload to Neon, alt text required.
   - **Course builder**: drag lessons between modules; worksheets upload to the private bucket.
   - **Admin areas**: prices with a live OfferCard preview, orders, users (GDPR erasure keeps orders anonymised), messages & lists, outbox, log, and `/admin/styleguide`.

## Structure

```
src/env.ts             environment variables (SvelteKit 3: $app/env/private)
src/lib/design/        tokens.css (Maison Bordeaux), fonts.css (self-hosted), motion.ts
src/lib/components/    ui/ · editorial/ · public/ · academy/ · cms/
src/lib/blocks/        schema.ts (fields) + registry.ts (one registry, two renderers)
src/lib/server/db/     schema.ts (Drizzle), index.ts (Neon / PGlite), seed*.ts
src/lib/server/        auth, commerce (state machine), content, learning, storage, email
src/routes/(site)      public pages + checkout     (academy)/learn   learning area
src/routes/(cms)/admin CMS                         api/              webhooks, uploads, progress, notes
drizzle/               SQL migrations
```

## Open decisions (from the plan, still open)

- Prices shown excl. or incl. VAT to consumers. Shown excl. VAT for now, with VAT as a separate line at checkout.
- Payment provider (Mollie or Stripe), grace period length (7 days for now), video host.
- Real photography: upload portraits in Media, then choose them in the hero, author-note or image blocks.
- Course copy, testimonials and brand names are demo content, editable in the CMS.

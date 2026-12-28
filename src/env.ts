/**
 * Environment variables (SvelteKit 3: read via `$app/env/private`).
 * On Cloudflare Workers these come from Wrangler vars/secrets; locally from `.env`.
 * See `.env.example`.
 */
import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => (value && value.trim() ? value.trim() : undefined);

export const variables = defineEnvVars({
	DATABASE_URL: {
		schema: optional,
		description: 'Neon Postgres connection string (pooled). Leave empty for a local PGlite database (dev only).'
	},
	AWS_ENDPOINT_URL_S3: { schema: optional, description: 'Neon object storage S3 endpoint for the branch.' },
	AWS_REGION: { schema: (v) => optional(v) ?? 'us-east-2', description: 'Region of the Neon storage cell, e.g. us-east-2.' },
	AWS_ACCESS_KEY_ID: { schema: optional, description: 'Neon storage credential token_id.' },
	AWS_SECRET_ACCESS_KEY: { schema: optional, description: 'Neon storage credential secret.' },
	MEDIA_BUCKET_PUBLIC: { schema: (v) => optional(v) ?? 'media-public', description: 'Bucket for website images (public_read).' },
	MEDIA_BUCKET_PRIVATE: { schema: (v) => optional(v) ?? 'media-private', description: 'Bucket for course resources (private).' },
	MEDIA_PUBLIC_BASE_URL: {
		schema: optional,
		description: 'Optional public URL prefix for the public bucket. Empty: images are served through /media/… by the Worker.'
	},
	AUTH_SECRET: { schema: (v) => optional(v) ?? 'dev-auth-secret-change-me', description: 'Secret for signed tokens.' },
	PAYMENT_WEBHOOK_SECRET: { schema: (v) => optional(v) ?? 'dev-webhook-secret-change-me', description: 'Webhook signature secret.' },

	// HeyClients → Scrada bridge (see src/lib/server/scrada/README.md). Empty = bridge off.
	CRON_SECRET: {
		schema: optional,
		description: 'Bearer secret for /api/cron/* (the Cron Trigger sends it).'
	},
	HEYCLIENTS_TOKEN: {
		schema: optional,
		description: "Private Integration Token of Femke's HeyClients sub-account (read-only scopes)."
	},
	HEYCLIENTS_LOCATION_ID: {
		schema: optional,
		description: 'HeyClients location (sub-account) id.'
	},
	SCRADA_ENVIRONMENT: {
		schema: (v) => (optional(v) === 'production' ? 'production' : 'test'),
		description: 'Scrada API: "test" (apitest.scrada.be, default) or "production".'
	},
	SCRADA_COMPANY_ID: { schema: optional, description: 'Company UUID in Scrada.' },
	SCRADA_API_KEY: { schema: optional, description: 'Scrada API key (X-API-KEY).' },
	SCRADA_PASSWORD: { schema: optional, description: 'Scrada API key password (X-PASSWORD).' },
	SCRADA_LIVE_FROM: {
		schema: optional,
		description:
			'Go-live day agreed with Femke, YYYY-MM-DD (Belgian date). Empty = bridge off. Earlier sales are never sent.'
	},
	SCRADA_DRY_RUN: {
		schema: (v) => optional(v) !== '0',
		description: 'Default on: map and log, send nothing. Set to 0 to really send receipts.'
	},
	SCRADA_VAT_RATES: { schema: optional, description: 'VAT rates set up in Scrada, comma-separated (default "21"). Sales at other rates are held.' },
	BREVO_API_KEY: { schema: optional, description: 'Brevo API key (transactional e-mail). Used for the Scrada bridge alerts.' },
	EMAIL_FROM: { schema: optional, description: 'Sender address for alerts; must be a verified sender/domain in Brevo.' },
	EMAIL_FROM_NAME: { schema: optional, description: 'Sender name for alerts.' },
	SCRADA_ALERT_TO: { schema: optional, description: "Femke's address for sales that need her action (comma-separated)." },
	SCRADA_ALERT_TEAM: { schema: optional, description: 'DRP team address(es): cc on held sales, and run failures.' }
});

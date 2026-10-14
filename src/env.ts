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
	PAYMENT_WEBHOOK_SECRET: { schema: (v) => optional(v) ?? 'dev-webhook-secret-change-me', description: 'Webhook signature secret.' }
});

/**
 * App configuration. Secrets come from the environment (`src/env.ts`):
 * Wrangler secrets in production, `.env` locally. Never commit real values.
 */
import { AUTH_SECRET, PAYMENT_WEBHOOK_SECRET } from '$app/env/private';

export const config = {
	siteName: 'Femke De Muynck',
	siteUrl: 'https://femkedemuynck.com',
	sessionCookie: 'fdm_session',
	sessionDays: 30,
	authSecret: AUTH_SECRET,
	webhookSecret: PAYMENT_WEBHOOK_SECRET,
	storageSecret: `${AUTH_SECRET}:storage`,
	streamSecret: `${AUTH_SECRET}:stream`,
	/** Days a student keeps access after a failed instalment (to agree with Femke). */
	gracePeriodDays: 7,
	/** Refund policy shown on the sales page. */
	refundWindowHours: 48,
	sender: { name: 'Femke De Muynck', email: 'hallo@femkedemuynck.com' }
} as const;

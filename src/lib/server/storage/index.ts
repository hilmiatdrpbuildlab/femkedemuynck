/**
 * Object storage behind one interface.
 *
 * Neon object storage (S3-compatible, path-style addressing, SigV4) via `aws4fetch`, which runs on
 * Workers without the AWS SDK. Browsers upload straight to the bucket with a presigned PUT, so large
 * files never pass through the Worker; private files are served with short-lived presigned GETs.
 *
 * Without S3 credentials (local dev), objects are stored in the `media_blobs` table instead.
 */
import { AwsClient } from 'aws4fetch';
import { eq } from 'drizzle-orm';
import {
	AWS_ACCESS_KEY_ID,
	AWS_ENDPOINT_URL_S3,
	AWS_REGION,
	AWS_SECRET_ACCESS_KEY,
	MEDIA_BUCKET_PRIVATE,
	MEDIA_BUCKET_PUBLIC,
	MEDIA_PUBLIC_BASE_URL
} from '$app/env/private';
import type { Bucket, Media } from '$lib/types';
import { config } from '../config';
import { signToken, verifyToken } from '../crypto';
import { useDb } from '../db';
import { mediaBlobs } from '../db/schema';

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
export const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'application/pdf',
	'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
	'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];

const s3 =
	AWS_ENDPOINT_URL_S3 && AWS_ACCESS_KEY_ID && AWS_SECRET_ACCESS_KEY
		? new AwsClient({ accessKeyId: AWS_ACCESS_KEY_ID, secretAccessKey: AWS_SECRET_ACCESS_KEY, service: 's3', region: AWS_REGION })
		: null;

export const storageMode: 'neon-s3' | 'database' = s3 ? 'neon-s3' : 'database';

const bucketName = (b: Bucket) => (b === 'public' ? MEDIA_BUCKET_PUBLIC : MEDIA_BUCKET_PRIVATE);
const encodeKey = (key: string) => key.split('/').map(encodeURIComponent).join('/');
/** Path-style URL: {endpoint}/{bucket}/{key} (Neon does not support virtual-hosted style). */
const objectUrl = (b: Bucket, key: string) => `${AWS_ENDPOINT_URL_S3!.replace(/\/$/, '')}/${bucketName(b)}/${encodeKey(key)}`;

/**
 * Server-side S3 calls use query-signed (presigned) URLs rather than an Authorization header.
 * From Cloudflare Workers, header-signed requests to Neon storage were intermittently rejected
 * with 403; query signing works reliably (it is also what browsers use for uploads).
 */
async function s3fetch(b: Bucket, key: string, method: 'GET' | 'HEAD' | 'PUT' | 'DELETE', init: RequestInit = {}): Promise<Response> {
	const signed = await s3!.sign(`${objectUrl(b, key)}?X-Amz-Expires=300`, { method, aws: { signQuery: true, allHeaders: false } });
	return fetch(signed.url, { ...init, method });
}

export const storage = {
	async put(bucket: Bucket, key: string, bytes: Uint8Array, mime: string): Promise<void> {
		if (s3) {
			const res = await s3fetch(bucket, key, 'PUT', { body: bytes as BodyInit, headers: { 'content-type': mime } });
			if (!res.ok) throw new Error(`Opslag weigerde het bestand (${res.status}).`);
			return;
		}
		await useDb()
			.insert(mediaBlobs)
			.values({ key: `${bucket}/${key}`, bytes })
			.onConflictDoUpdate({ target: mediaBlobs.key, set: { bytes } });
	},

	async get(bucket: Bucket, key: string): Promise<{ body: BodyInit; type?: string } | null> {
		if (s3) {
			const res = await s3fetch(bucket, key, 'GET');
			if (res.status === 404) return null;
			if (!res.ok) {
				console.warn('[storage] GET', res.status, bucketName(bucket), key, await res.text().catch(() => ''));
				throw new Error(`Opslag gaf ${res.status}.`);
			}
			return { body: res.body as BodyInit, type: res.headers.get('content-type') ?? undefined };
		}
		const [b] = await useDb().select().from(mediaBlobs).where(eq(mediaBlobs.key, `${bucket}/${key}`)).limit(1);
		return b ? { body: b.bytes as BodyInit } : null;
	},

	async exists(bucket: Bucket, key: string): Promise<boolean> {
		if (s3) {
			// A one-byte ranged GET, not HEAD: through Cloudflare's network a signed HEAD can reach the bucket
			// as a GET and fail the signature check (403).
			const res = await s3fetch(bucket, key, 'GET', { headers: { range: 'bytes=0-0' } });
			await res.body?.cancel();
			if (!res.ok) console.warn('[storage] exists', res.status, bucketName(bucket), key);
			return res.ok;
		}
		const [b] = await useDb().select({ key: mediaBlobs.key }).from(mediaBlobs).where(eq(mediaBlobs.key, `${bucket}/${key}`)).limit(1);
		return !!b;
	},

	async delete(bucket: Bucket, key: string): Promise<void> {
		if (s3) {
			await s3fetch(bucket, key, 'DELETE');
			return;
		}
		await useDb().delete(mediaBlobs).where(eq(mediaBlobs.key, `${bucket}/${key}`));
	},

	/**
	 * Where the browser should PUT the file. With Neon storage: a presigned URL straight to the bucket.
	 * Without: our own upload endpoint, guarded by a signed token.
	 */
	async uploadUrl(bucket: Bucket, key: string, mediaId: string, ttlSeconds = 600): Promise<{ url: string; direct: boolean }> {
		if (s3) {
			const signed = await s3.sign(`${objectUrl(bucket, key)}?X-Amz-Expires=${ttlSeconds}`, {
				method: 'PUT',
				aws: { signQuery: true, allHeaders: false }
			});
			return { url: signed.url, direct: true };
		}
		const token = await signToken(config.storageSecret, `upload:${mediaId}`, ttlSeconds);
		return { url: `/api/uploads/${mediaId}?token=${encodeURIComponent(token)}`, direct: false };
	},

	/** Short-lived URL to download a private object. */
	async downloadUrl(bucket: Bucket, key: string, filename: string, ttlSeconds = 300): Promise<string | null> {
		if (!s3) return null;
		const u = new URL(objectUrl(bucket, key));
		u.searchParams.set('X-Amz-Expires', String(ttlSeconds));
		u.searchParams.set('response-content-disposition', `attachment; filename="${filename.replace(/"/g, '')}"`);
		const signed = await s3.sign(u.toString(), { method: 'GET', aws: { signQuery: true } });
		return signed.url;
	}
};

/** Signed app URL (our own route) for private downloads, e.g. course resources. */
export async function signedPath(path: string, ttlSeconds = 300): Promise<string> {
	const token = await signToken(config.storageSecret, path, ttlSeconds);
	return `${path}?token=${encodeURIComponent(token)}`;
}

export function verifySignedPath(path: string, token: string | null): Promise<boolean> {
	if (!token) return Promise.resolve(false);
	return verifyToken(config.storageSecret, path, token);
}

/** Public URL for an image in the public bucket. */
export function mediaUrl(m: Pick<Media, 'id' | 'filename' | 'bucket' | 'storageKey'> | null | undefined): string | null {
	if (!m || m.bucket !== 'public') return null;
	if (s3 && MEDIA_PUBLIC_BASE_URL) return `${MEDIA_PUBLIC_BASE_URL.replace(/\/$/, '')}/${encodeKey(m.storageKey)}`;
	return `/media/${m.id}/${encodeURIComponent(m.filename)}`;
}

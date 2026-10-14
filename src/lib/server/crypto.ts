// Web Crypto only: runs unchanged on Cloudflare Workers and Node.

const enc = new TextEncoder();

/** UUID v7: time-ordered, as the data model specifies. */
export function uuidv7(): string {
	const bytes = crypto.getRandomValues(new Uint8Array(16));
	const ts = BigInt(Date.now());
	for (let i = 0; i < 6; i++) bytes[i] = Number((ts >> BigInt(8 * (5 - i))) & 0xffn);
	bytes[6] = (bytes[6] & 0x0f) | 0x70;
	bytes[8] = (bytes[8] & 0x3f) | 0x80;
	const h = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
	return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function randomToken(bytes = 32): string {
	return toB64url(crypto.getRandomValues(new Uint8Array(bytes)));
}

export function toB64url(buf: ArrayBuffer | Uint8Array): string {
	const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
	let s = '';
	for (const x of b) s += String.fromCharCode(x);
	return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64url(s: string): Uint8Array {
	const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
	return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export async function sha256(input: string): Promise<string> {
	return toB64url(await crypto.subtle.digest('SHA-256', enc.encode(input)));
}

async function hmacKey(secret: string) {
	return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
		'sign',
		'verify'
	]);
}

export async function hmacSign(secret: string, payload: string): Promise<string> {
	return toB64url(await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(payload)));
}

export async function hmacVerify(secret: string, payload: string, signature: string): Promise<boolean> {
	try {
		return await crypto.subtle.verify(
			'HMAC',
			await hmacKey(secret),
			fromB64url(signature) as BufferSource,
			enc.encode(payload)
		);
	} catch {
		return false;
	}
}

/* Password hashing: PBKDF2-SHA256. 100k iterations is the Workers maximum. */
const ITERATIONS = 100_000;

export async function hashPassword(password: string): Promise<string> {
	const salt = crypto.getRandomValues(new Uint8Array(16));
	const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
	const bits = await crypto.subtle.deriveBits(
		{ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
		key,
		256
	);
	return `pbkdf2$${ITERATIONS}$${toB64url(salt)}$${toB64url(bits)}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
	const [scheme, iter, saltB64, hashB64] = stored.split('$');
	if (scheme !== 'pbkdf2') return false;
	const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
	const bits = await crypto.subtle.deriveBits(
		{ name: 'PBKDF2', hash: 'SHA-256', salt: fromB64url(saltB64) as BufferSource, iterations: Number(iter) },
		key,
		256
	);
	const a = new Uint8Array(bits);
	const b = fromB64url(hashB64);
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
	return diff === 0;
}

/** Short-lived signed URL token (stands in for presigned storage / Stream tokens). */
export async function signToken(secret: string, subject: string, ttlSeconds: number): Promise<string> {
	const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
	const sig = await hmacSign(secret, `${subject}.${exp}`);
	return `${exp}.${sig}`;
}
export async function verifyToken(secret: string, subject: string, token: string): Promise<boolean> {
	const [expStr, sig] = token.split('.');
	const exp = Number(expStr);
	if (!exp || exp < Date.now() / 1000) return false;
	return hmacVerify(secret, `${subject}.${exp}`, sig ?? '');
}

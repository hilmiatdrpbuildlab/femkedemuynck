/**
 * Auth: e-mail + password, sessions stored server-side in Postgres.
 * Production plan: Better Auth with magic links via Brevo. Magic links need an e-mail
 * provider, so this demo uses passwords. No MFA, by request.
 */
import type { Cookies } from '@sveltejs/kit';
import { eq, sql } from 'drizzle-orm';
import type { PublicUser, Role, User } from '$lib/types';
import { config } from '../config';
import { hashPassword, randomToken, sha256, verifyPassword } from '../crypto';
import { useDb, type DB } from '../db';
import { rateLimits, sessions, users } from '../db/schema';
import { nowIso, row } from '../db/store';

export function publicUser(u: User): PublicUser {
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const { passwordHash, ...rest } = u;
	return rest;
}

export async function findUserByEmail(email: string, db: DB = useDb()): Promise<User | undefined> {
	const [u] = await db.select().from(users).where(eq(users.email, email.trim().toLowerCase())).limit(1);
	return u;
}

export async function getUser(id: string, db: DB = useDb()): Promise<User | undefined> {
	const [u] = await db.select().from(users).where(eq(users.id, id)).limit(1);
	return u;
}

export async function createUser(input: { email: string; name: string; password: string; role?: Role }, db: DB = useDb()): Promise<User> {
	const user: User = {
		...row(),
		email: input.email.trim().toLowerCase(),
		name: input.name.trim(),
		role: input.role ?? 'student',
		locale: 'nl-BE',
		passwordHash: await hashPassword(input.password)
	};
	await db.insert(users).values(user);
	return user;
}

export async function authenticate(email: string, password: string): Promise<User | null> {
	const user = await findUserByEmail(email);
	if (!user) {
		await hashPassword(password); // equalise timing
		return null;
	}
	return (await verifyPassword(password, user.passwordHash)) ? user : null;
}

export async function createSession(userId: string, cookies: Cookies, secure: boolean) {
	const token = randomToken(32);
	const id = await sha256(token);
	const expires = new Date(Date.now() + config.sessionDays * 86400_000);
	await useDb().insert(sessions).values({ id, userId, expiresAt: expires.toISOString(), createdAt: nowIso() });
	cookies.set(config.sessionCookie, token, { path: '/', httpOnly: true, sameSite: 'lax', secure, expires });
}

export async function resolveSession(cookies: Cookies, db: DB): Promise<User | null> {
	const token = cookies.get(config.sessionCookie);
	if (!token) return null;
	const id = await sha256(token);
	const [hit] = await db
		.select({ user: users, expiresAt: sessions.expiresAt })
		.from(sessions)
		.innerJoin(users, eq(users.id, sessions.userId))
		.where(eq(sessions.id, id))
		.limit(1);
	if (!hit) return null;
	if (new Date(hit.expiresAt) < new Date()) {
		await db.delete(sessions).where(eq(sessions.id, id));
		return null;
	}
	return hit.user;
}

export async function destroySession(cookies: Cookies) {
	const token = cookies.get(config.sessionCookie);
	if (token) await useDb().delete(sessions).where(eq(sessions.id, await sha256(token)));
	cookies.delete(config.sessionCookie, { path: '/' });
}

export function canEdit(role: Role | undefined): boolean {
	return role === 'admin' || role === 'editor';
}

/** Fixed-window rate limit stored in Postgres, so it holds across Worker isolates. */
export async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
	const reset = new Date(Date.now() + windowSeconds * 1000).toISOString();
	const [r] = await useDb()
		.insert(rateLimits)
		.values({ key, count: 1, resetAt: reset })
		.onConflictDoUpdate({
			target: rateLimits.key,
			set: {
				count: sql`case when ${rateLimits.resetAt} < now() then 1 else ${rateLimits.count} + 1 end`,
				resetAt: sql`case when ${rateLimits.resetAt} < now() then ${reset}::timestamptz else ${rateLimits.resetAt} end`
			}
		})
		.returning({ count: rateLimits.count });
	return r.count <= limit;
}

/** Only allow same-site relative redirects after login. */
export function safeRedirect(target: string | null | undefined, fallback: string): string {
	if (!target || !target.startsWith('/') || target.startsWith('//')) return fallback;
	return target;
}

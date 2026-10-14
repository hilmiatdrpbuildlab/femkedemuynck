/** Small helpers shared by the repositories. */
import { uuidv7 } from '../crypto';
import { useDb, type DB } from './index';
import { auditLog } from './schema';

export function nowIso(): string {
	return new Date().toISOString();
}

/** Base columns for a new row. */
export function row() {
	const t = nowIso();
	return { id: uuidv7(), createdAt: t, updatedAt: t };
}

export async function audit(actorId: string | null, action: string, target: string, db: DB = useDb()) {
	await db.insert(auditLog).values({ id: uuidv7(), actorId, action, target, createdAt: nowIso() });
}

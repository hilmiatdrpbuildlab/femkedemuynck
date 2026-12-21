/**
 * Femke's books run on Belgian time. A sale paid at 23:30 in Ghent belongs to that day's
 * dagontvangsten, wherever our servers (or developers) happen to be. Scrada also requires a
 * timezone offset on every date-time, so we always format in Europe/Brussels.
 */

export const BOOKS_TIME_ZONE = 'Europe/Brussels';

const formatter = new Intl.DateTimeFormat('en-GB', {
	timeZone: BOOKS_TIME_ZONE,
	year: 'numeric',
	month: '2-digit',
	day: '2-digit',
	hour: '2-digit',
	minute: '2-digit',
	second: '2-digit',
	hourCycle: 'h23'
});

interface WallTime {
	year: string;
	month: string;
	day: string;
	hour: string;
	minute: string;
	second: string;
}

function toDate(value: Date | string): Date {
	const date = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(date.getTime())) throw new RangeError(`Invalid date: ${String(value)}`);
	return date;
}

function wallTime(date: Date): WallTime {
	const parts: Partial<WallTime> = {};
	for (const { type, value } of formatter.formatToParts(date)) {
		if (type in { year: 1, month: 1, day: 1, hour: 1, minute: 1, second: 1 }) {
			parts[type as keyof WallTime] = value;
		}
	}
	return parts as WallTime;
}

const pad = (n: number, width = 2) => String(n).padStart(width, '0');

/** Offset of Brussels from UTC at this instant, in minutes (60 in winter, 120 in summer). */
export function brusselsOffsetMinutes(value: Date | string): number {
	const date = toDate(value);
	const w = wallTime(date);
	const wallAsUtc = Date.UTC(+w.year, +w.month - 1, +w.day, +w.hour, +w.minute, +w.second);
	const instant = date.getTime() - date.getUTCMilliseconds();
	return Math.round((wallAsUtc - instant) / 60_000);
}

/** e.g. 2026-12-11T09:30:00.000+01:00 — the format Scrada expects for date-times. */
export function toBrusselsIso(value: Date | string): string {
	const date = toDate(value);
	const w = wallTime(date);
	const offset = brusselsOffsetMinutes(date);
	const sign = offset < 0 ? '-' : '+';
	const abs = Math.abs(offset);
	const ms = pad(date.getUTCMilliseconds(), 3);
	return `${w.year}-${w.month}-${w.day}T${w.hour}:${w.minute}:${w.second}.${ms}${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

/** The Belgian calendar day (YYYY-MM-DD) an instant falls on. */
export function brusselsDate(value: Date | string): string {
	const w = wallTime(toDate(value));
	return `${w.year}-${w.month}-${w.day}`;
}

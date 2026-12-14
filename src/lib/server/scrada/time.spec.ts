import { describe, expect, it } from 'vitest';
import { brusselsDate, brusselsOffsetMinutes, toBrusselsIso } from './time';

describe('Brussels time', () => {
	it('uses +01:00 in winter and +02:00 in summer', () => {
		expect(toBrusselsIso('2026-12-14T10:15:00Z')).toBe('2026-12-14T11:15:00.000+01:00');
		expect(toBrusselsIso('2026-07-01T10:15:00.250Z')).toBe('2026-07-01T12:15:00.250+02:00');
		expect(brusselsOffsetMinutes('2026-12-14T10:15:00Z')).toBe(60);
		expect(brusselsOffsetMinutes('2026-07-01T10:15:00Z')).toBe(120);
	});

	it('puts a late-evening sale on the Belgian day, not the UTC or Jakarta day', () => {
		// 23:30 in Ghent on 14 Dec is 22:30 UTC and 05:30 on 15 Dec in Jakarta.
		expect(brusselsDate('2026-12-14T22:30:00Z')).toBe('2026-12-14');
		// 00:10 in Ghent on 15 Dec is still 14 Dec in UTC.
		expect(brusselsDate('2026-12-14T23:10:00Z')).toBe('2026-12-15');
	});

	it('handles the DST switch (29 March 2026, 02:00 → 03:00)', () => {
		expect(toBrusselsIso('2026-03-29T00:59:59Z')).toBe('2026-03-29T01:59:59.000+01:00');
		expect(toBrusselsIso('2026-03-29T01:00:00Z')).toBe('2026-03-29T03:00:00.000+02:00');
	});

	it('rejects invalid dates', () => {
		expect(() => toBrusselsIso('not a date')).toThrow(RangeError);
	});
});

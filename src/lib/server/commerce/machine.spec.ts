import { describe, expect, it } from 'vitest';
import { accessState, grantsAccess, nextOrderStatus, vatRateFor, withinRefundWindow } from './machine';

describe('order state machine', () => {
	it('one-off payment goes straight to paid', () => {
		expect(nextOrderStatus('pending', { type: 'payment.paid', paidCount: 1, instalments: 1 })).toBe('paid');
	});

	it('instalments: active until the last one is paid', () => {
		expect(nextOrderStatus('pending', { type: 'payment.paid', paidCount: 1, instalments: 3 })).toBe('active');
		expect(nextOrderStatus('active', { type: 'payment.paid', paidCount: 2, instalments: 3 })).toBe('active');
		expect(nextOrderStatus('active', { type: 'payment.paid', paidCount: 3, instalments: 3 })).toBe('paid');
	});

	it('a failed first payment never grants access', () => {
		const s = nextOrderStatus('pending', { type: 'payment.failed' });
		expect(s).toBe('pending');
		expect(grantsAccess(s!)).toBe(false);
	});

	it('a failed instalment makes the order past_due, a retry recovers it', () => {
		expect(nextOrderStatus('active', { type: 'payment.failed' })).toBe('past_due');
		expect(nextOrderStatus('past_due', { type: 'payment.paid', paidCount: 2, instalments: 3 })).toBe('active');
		expect(nextOrderStatus('past_due', { type: 'payment.paid', paidCount: 2, instalments: 2 })).toBe('paid');
	});

	it('refund mid-plan is allowed, but not twice', () => {
		expect(nextOrderStatus('active', { type: 'refund' })).toBe('refunded');
		expect(nextOrderStatus('refunded', { type: 'refund' })).toBeNull();
	});

	it('rejects payments on refunded or cancelled orders', () => {
		expect(nextOrderStatus('refunded', { type: 'payment.paid', paidCount: 1, instalments: 1 })).toBeNull();
		expect(nextOrderStatus('cancelled', { type: 'payment.paid', paidCount: 1, instalments: 1 })).toBeNull();
	});
});

describe('access', () => {
	const now = new Date('2026-10-14T12:00:00Z');
	it('keeps access during the grace period, pauses after', () => {
		expect(accessState('past_due', 'active', '2026-10-20T00:00:00Z', now)).toBe('active');
		expect(accessState('past_due', 'active', '2026-10-10T00:00:00Z', now)).toBe('paused');
	});
	it('refunded orders revoke access', () => {
		expect(accessState('refunded', 'active', null, now)).toBe('revoked');
	});
});

describe('vat & refunds', () => {
	it('reverse charge only for non-Belgian businesses', () => {
		expect(vatRateFor('BE', null)).toBe(0.21);
		expect(vatRateFor('BE', 'BE0123456789')).toBe(0.21);
		expect(vatRateFor('NL', 'NL123456789B01')).toBe(0);
		expect(vatRateFor('NL', null)).toBe(0.21);
	});
	it('48-hour refund window', () => {
		const now = new Date('2026-10-14T12:00:00Z');
		expect(withinRefundWindow('2026-10-13T13:00:00Z', 48, now)).toBe(true);
		expect(withinRefundWindow('2026-10-11T12:00:00Z', 48, now)).toBe(false);
	});
});

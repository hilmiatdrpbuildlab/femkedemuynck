/**
 * Order state machine (execution plan, Phase 3). Pure functions only, so every
 * instalment edge case can be unit-tested without a database or provider.
 *
 *   pending ──paid (1/1)──▶ paid
 *   pending ──paid (1/n)──▶ active ──paid (n/n)──▶ paid
 *   active  ──failed──────▶ past_due ──paid──▶ active | paid
 *   past_due ──cancel─────▶ cancelled
 *   active | paid | past_due ──refund──▶ refunded
 */
import type { EnrolmentStatus, OrderStatus } from '$lib/types';

export type OrderEvent =
	| { type: 'payment.paid'; paidCount: number; instalments: number }
	| { type: 'payment.failed' }
	| { type: 'refund' }
	| { type: 'cancel' };

export function nextOrderStatus(status: OrderStatus, event: OrderEvent): OrderStatus | null {
	switch (event.type) {
		case 'payment.paid': {
			if (!['pending', 'active', 'past_due'].includes(status)) return null;
			return event.paidCount >= event.instalments ? 'paid' : 'active';
		}
		case 'payment.failed': {
			if (status === 'pending') return 'pending'; // first payment failed: no access, checkout can be retried
			if (status === 'active' || status === 'past_due') return 'past_due';
			return null;
		}
		case 'refund':
			return ['active', 'paid', 'past_due'].includes(status) ? 'refunded' : null;
		case 'cancel':
			return ['pending', 'past_due'].includes(status) ? 'cancelled' : null;
	}
}

/** Does this order grant course access? The signed webhook (not the browser return) is what creates access. */
export function grantsAccess(status: OrderStatus): boolean {
	return status === 'active' || status === 'paid' || status === 'past_due';
}

/**
 * Effective access for a learner, given the order and enrolment state.
 * past_due keeps access during the grace period, then pauses.
 */
export function accessState(
	orderStatus: OrderStatus,
	enrolmentStatus: EnrolmentStatus,
	graceUntil: string | null,
	now: Date = new Date()
): EnrolmentStatus {
	if (enrolmentStatus === 'revoked' || orderStatus === 'refunded' || orderStatus === 'cancelled') return 'revoked';
	if (enrolmentStatus === 'paused') return 'paused';
	if (orderStatus === 'past_due' && graceUntil && new Date(graceUntil) < now) return 'paused';
	return 'active';
}

/** VAT rule for the demo: reverse charge for EU businesses outside Belgium with a VAT number. (Accountant to confirm.) */
export function vatRateFor(billingCountry: string, vatNumber: string | null, baseRate = 0.21): number {
	if (vatNumber && billingCountry !== 'BE') return 0;
	return baseRate;
}

export function vatCents(amountCents: number, rate: number): number {
	return Math.round(amountCents * rate);
}

/** Refund policy: 48 hours after the first successful payment. */
export function withinRefundWindow(firstPaidAt: string | null, hours: number, now: Date = new Date()): boolean {
	if (!firstPaidAt) return false;
	return now.getTime() - new Date(firstPaidAt).getTime() <= hours * 3600_000;
}

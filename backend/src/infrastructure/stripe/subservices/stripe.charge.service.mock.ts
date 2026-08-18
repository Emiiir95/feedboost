import { type Mocked, vi } from 'vitest';

import { StripeChargeServiceInterface } from './stripe.charge.service';

import type Stripe from 'stripe';

// ============================================================================
// Charge Service Mock Options
// ============================================================================

export interface StripeChargeServiceMockOptionsInterface {
  getAll?: Partial<Stripe.Charge>[];
  retrieve?: Partial<Stripe.Charge>;
}

// ============================================================================
// Default Mock Values
// ============================================================================

const DEFAULT_CHARGE: Stripe.Charge = {
  id: 'ch_mock_123',
  object: 'charge',
  amount: 10000,
  currency: 'eur',
  status: 'succeeded',
  captured: true,
  amount_captured: 10000,
  amount_refunded: 0,
  created: Math.floor(Date.now() / 1000),
  livemode: false,
} as Stripe.Charge;

// ============================================================================
// Charge Service Mock
// ============================================================================

/**
 * Get a mocked StripeChargeService
 *
 * @example
 * ```typescript
 * const chargeMock = getStripeChargeServiceMock({
 *   retrieve: { id: 'ch_test', amount: 5000 } as Stripe.Charge,
 * });
 *
 * expect(chargeMock.retrieve).toHaveBeenCalledWith('ch_test');
 * ```
 */
export const getStripeChargeServiceMock = (
  options?: StripeChargeServiceMockOptionsInterface,
): Mocked<StripeChargeServiceInterface> => ({
  getAll: vi.fn().mockResolvedValue(options?.getAll ?? []),
  retrieve: vi.fn().mockResolvedValue(options?.retrieve ?? DEFAULT_CHARGE),
});

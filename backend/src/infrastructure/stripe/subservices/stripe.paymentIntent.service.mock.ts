import { type Mocked, vi } from 'vitest';

import { StripePaymentIntentServiceInterface } from './stripe.paymentIntent.service';

import type Stripe from 'stripe';

// ============================================================================
// PaymentIntent Service Mock Options
// ============================================================================

export interface StripePaymentIntentServiceMockOptionsInterface {
  create?: Partial<Stripe.PaymentIntent>;
  update?: Partial<Stripe.PaymentIntent>;
  retrieve?: Partial<Stripe.PaymentIntent>;
  capture?: Partial<Stripe.PaymentIntent>;
  cancel?: Partial<Stripe.PaymentIntent>;
  refund?: Partial<Stripe.Refund>;
}

// ============================================================================
// Default Mock Values
// ============================================================================

const DEFAULT_PAYMENT_INTENT: Stripe.PaymentIntent = {
  id: 'pi_mock_123',
  object: 'payment_intent',
  amount: 10000,
  currency: 'eur',
  status: 'requires_capture',
  client_secret: 'pi_mock_123_secret_xxx',
  created: Math.floor(Date.now() / 1000),
  livemode: false,
  metadata: {},
} as Stripe.PaymentIntent;

const DEFAULT_REFUND: Stripe.Refund = {
  id: 're_mock_123',
  object: 'refund',
  amount: 10000,
  currency: 'eur',
  status: 'succeeded',
  created: Math.floor(Date.now() / 1000),
} as Stripe.Refund;

// ============================================================================
// PaymentIntent Service Mock
// ============================================================================

/**
 * Get a mocked StripePaymentIntentService
 *
 * @example
 * ```typescript
 * const paymentIntentMock = getStripePaymentIntentServiceMock({
 *   create: { id: 'pi_test', clientSecret: 'secret', amount: 5000, currency: 'eur' },
 * });
 *
 * // Assert on mock calls
 * expect(paymentIntentMock.capture).toHaveBeenCalledWith('pi_test', 5000);
 * ```
 */
export const getStripePaymentIntentServiceMock = (
  options?: StripePaymentIntentServiceMockOptionsInterface,
): Mocked<StripePaymentIntentServiceInterface> => ({
  create: vi.fn().mockResolvedValue(options?.create ?? DEFAULT_PAYMENT_INTENT),
  update: vi.fn().mockResolvedValue(options?.update ?? DEFAULT_PAYMENT_INTENT),
  retrieve: vi.fn().mockResolvedValue(options?.retrieve ?? DEFAULT_PAYMENT_INTENT),
  capture: vi.fn().mockResolvedValue(options?.capture ?? DEFAULT_PAYMENT_INTENT),
  cancel: vi.fn().mockResolvedValue(options?.cancel ?? DEFAULT_PAYMENT_INTENT),
  refund: vi.fn().mockResolvedValue(options?.refund ?? DEFAULT_REFUND),
});

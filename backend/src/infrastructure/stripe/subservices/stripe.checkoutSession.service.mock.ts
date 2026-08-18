import { type Mocked, vi } from 'vitest';

import { StripeCheckoutSessionServiceInterface } from './stripe.checkoutSession.service';

import type Stripe from 'stripe';

// ============================================================================
// CheckoutSession Service Mock Options
// ============================================================================

export interface StripeCheckoutSessionServiceMockOptionsInterface {
  create?: Partial<Stripe.Checkout.Session>;
  getAll?: Partial<Stripe.Checkout.Session>[];
  retrieveCheckoutSessionByPaymentIntentId?: Partial<Stripe.Checkout.Session>;
}

// ============================================================================
// Default Mock Values
// ============================================================================

const DEFAULT_CHECKOUT_SESSION_RESULT: Stripe.Checkout.Session = {
  id: 'cs_mock_123',
  url: 'https://checkout.stripe.com/mock',
  payment_intent: 'pi_mock_123',
  customer: 'cus_mock_123',
  line_items: {
    data: [
      {
        price: 'price_mock_123',
        quantity: 1,
      },
    ],
  },
  metadata: {
    reservationId: 'res_mock_123',
    travelId: 'travel_mock_123',
    travelTitle: 'Travel Mock',
  },
  payment_status: 'paid',
  currency: 'eur',
  amount_total: 1000,
  amount_subtotal: 1000,
  amount_tax: 0,
  amount_discount: 0,
  amount_shipping: 0,
} as unknown as Stripe.Checkout.Session;

// ============================================================================
// CheckoutSession Service Mock
// ============================================================================

/**
 * Get a mocked StripeCheckoutSessionService
 *
 * @example
 * ```typescript
 * const checkoutMock = getStripeCheckoutSessionServiceMock({
 *   create: { id: 'cs_test', url: 'https://checkout.stripe.com/test' },
 * });
 *
 * expect(checkoutMock.create).toHaveBeenCalledWith(expect.objectContaining({
 *   mode: 'payment',
 * }));
 * ```
 */
export const getStripeCheckoutSessionServiceMock = (
  options?: StripeCheckoutSessionServiceMockOptionsInterface,
): Mocked<StripeCheckoutSessionServiceInterface> => ({
  create: vi.fn().mockResolvedValue(options?.create ?? DEFAULT_CHECKOUT_SESSION_RESULT),
  getAll: vi.fn().mockResolvedValue(options?.getAll ?? []),
  retrieveCheckoutSessionByPaymentIntentId: vi
    .fn()
    .mockResolvedValue(options?.retrieveCheckoutSessionByPaymentIntentId ?? null),
});

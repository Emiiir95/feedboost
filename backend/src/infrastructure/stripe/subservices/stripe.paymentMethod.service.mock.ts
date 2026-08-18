import { vi, type Mocked } from 'vitest';

import { StripePaymentMethodServiceInterface } from './stripe.paymentMethod.service';

import type Stripe from 'stripe';

// ============================================================================
// Mock Options Interface
// ============================================================================

export interface StripePaymentMethodServiceMockOptionsInterface {
  /** Mock return value for retrieve method */
  retrieve?: Stripe.PaymentMethod;
}

// ============================================================================
// Mock Factory
// ============================================================================

/**
 * Get a mocked StripePaymentMethodService
 */
export const getStripePaymentMethodServiceMock = (
  options?: StripePaymentMethodServiceMockOptionsInterface,
): Mocked<StripePaymentMethodServiceInterface> => ({
  retrieve: vi.fn().mockResolvedValue(
    options?.retrieve ?? {
      id: 'pm_test',
      object: 'payment_method',
      type: 'card',
      billing_details: {
        name: null,
        email: null,
        phone: null,
        address: null,
      },
    },
  ),
});

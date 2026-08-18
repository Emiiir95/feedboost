import { type Mocked, vi } from 'vitest';

import { StripeCustomerServiceInterface } from './stripe.customer.service';

import type Stripe from 'stripe';

// ============================================================================
// Customer Service Mock Options
// ============================================================================

export interface StripeCustomerServiceMockOptionsInterface {
  findByEmail?: Partial<Stripe.Customer> | null;
  get?: Partial<Stripe.Customer>;
  create?: Partial<Stripe.Customer>;
  update?: Partial<Stripe.Customer>;
}

// ============================================================================
// Default Mock Values
// ============================================================================

const DEFAULT_CUSTOMER: Stripe.Customer = {
  id: 'cus_mock_123',
  object: 'customer',
  email: 'mock@example.com',
  name: 'Mock Customer',
  created: Math.floor(Date.now() / 1000),
  livemode: false,
} as Stripe.Customer;

// ============================================================================
// Customer Service Mock
// ============================================================================

/**
 * Get a mocked StripeCustomerService
 *
 * @example
 * ```typescript
 * const customerMock = getStripeCustomerServiceMock({
 *   findByEmail: { id: 'cus_123', email: 'test@example.com' } as Stripe.Customer,
 * });
 *
 * customerMock.findByEmail.mockResolvedValue(null); // Override for specific test
 * ```
 */
export const getStripeCustomerServiceMock = (
  options?: StripeCustomerServiceMockOptionsInterface,
): Mocked<StripeCustomerServiceInterface> => ({
  findByEmail: vi.fn().mockResolvedValue(options?.findByEmail ?? null),
  get: vi.fn().mockResolvedValue(options?.get ?? DEFAULT_CUSTOMER),
  create: vi.fn().mockResolvedValue(options?.create ?? DEFAULT_CUSTOMER),
  update: vi.fn().mockResolvedValue(options?.update ?? DEFAULT_CUSTOMER),
});

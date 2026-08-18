import { type Mocked, vi } from 'vitest';

import { StripeProductServiceInterface } from './stripe.product.service';

import type Stripe from 'stripe';

// ============================================================================
// Product Service Mock Options
// ============================================================================

export interface StripeProductServiceMockOptionsInterface {
  getAll?: Partial<Stripe.Product>[];
  getPricesFromProductIds?: Partial<Stripe.Price>[];
}

// ============================================================================
// Product Service Mock
// ============================================================================

/**
 * Get a mocked StripeProductService
 *
 * @example
 * ```typescript
 * const productMock = getStripeProductServiceMock({
 *   getAll: [{ id: 'prod_123', name: 'Test Product' }] as Stripe.Product[],
 * });
 * ```
 */
export const getStripeProductServiceMock = (
  options?: StripeProductServiceMockOptionsInterface,
): Mocked<StripeProductServiceInterface> => ({
  getAll: vi.fn().mockResolvedValue(options?.getAll ?? []),
  getPricesFromProductIds: vi.fn().mockResolvedValue(options?.getPricesFromProductIds ?? []),
});

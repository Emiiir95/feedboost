import { type Mocked, vi } from 'vitest';

import { StripeWebhookServiceInterface } from './stripe.webhook.service';

import type Stripe from 'stripe';

// ============================================================================
// Webhook Service Mock Options
// ============================================================================

export interface StripeWebhookServiceMockOptionsInterface {
  verifySignature?: Partial<Stripe.Event>;
}

// ============================================================================
// Default Mock Values
// ============================================================================

const DEFAULT_STRIPE_EVENT: Stripe.Event = {
  id: 'evt_mock_123',
  object: 'event',
  api_version: '2025-05-28.basil',
  created: Math.floor(Date.now() / 1000),
  data: { object: {} },
  livemode: false,
  pending_webhooks: 0,
  request: null,
  type: 'payment_intent.succeeded',
} as Stripe.Event;

// ============================================================================
// Webhook Service Mock
// ============================================================================

/**
 * Get a mocked StripeWebhookService
 *
 * @example
 * ```typescript
 * const webhookMock = getStripeWebhookServiceMock({
 *   verifySignature: {
 *     id: 'evt_test',
 *     type: 'charge.succeeded',
 *     data: { object: { id: 'ch_123' } },
 *   } as Stripe.Event,
 * });
 *
 * // Or throw for signature verification failure
 * webhookMock.verifySignature.mockImplementation(() => {
 *   throw new Error('Invalid signature');
 * });
 * ```
 */
export const getStripeWebhookServiceMock = (
  options?: StripeWebhookServiceMockOptionsInterface,
): Mocked<StripeWebhookServiceInterface> => ({
  verifySignature: vi.fn().mockReturnValue(options?.verifySignature ?? DEFAULT_STRIPE_EVENT),
});

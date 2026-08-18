import type Stripe from 'stripe';

// ============================================================================
// Webhook Interfaces
// ============================================================================

export interface StripeWebhookServiceInterface {
  verifySignature(payload: string | Buffer, signature: string, webhookSecret: string): Stripe.Event;
}

/**
 * Stripe Webhook Service
 * Handles webhook signature verification
 */
export class StripeWebhookService implements StripeWebhookServiceInterface {
  constructor(private readonly stripe: Stripe) {}

  /**
   * Verify a Stripe webhook signature and construct the event
   * @throws Stripe.errors.StripeSignatureVerificationError if signature is invalid
   */
  verifySignature(payload: string | Buffer, signature: string, webhookSecret: string): Stripe.Event {
    return this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  }
}

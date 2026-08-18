import type Stripe from 'stripe';

// ============================================================================
// PaymentMethod Interfaces
// ============================================================================

export interface StripePaymentMethodServiceInterface {
  retrieve(paymentMethodId: string): Promise<Stripe.Response<Stripe.PaymentMethod>>;
}

/**
 * Stripe PaymentMethod Service
 * Handles payment method operations including retrieve
 */
export class StripePaymentMethodService implements StripePaymentMethodServiceInterface {
  constructor(private readonly stripe: Stripe) {}

  /**
   * Retrieve a PaymentMethod by ID
   */
  async retrieve(paymentMethodId: string): Promise<Stripe.Response<Stripe.PaymentMethod>> {
    return this.stripe.paymentMethods.retrieve(paymentMethodId);
  }
}

import type Stripe from 'stripe';

// ============================================================================
// PaymentIntent Interfaces
// ============================================================================

export interface StripePaymentIntentServiceInterface {
  create(params: Stripe.PaymentIntentCreateParams): Promise<Stripe.PaymentIntent>;
  update(paymentIntentId: string, params: Stripe.PaymentIntentUpdateParams): Promise<Stripe.PaymentIntent>;
  retrieve(paymentIntentId: string): Promise<Stripe.Response<Stripe.PaymentIntent>>;
  capture(paymentIntentId: string, amountToCapture: number): Promise<Stripe.Response<Stripe.PaymentIntent>>;
  cancel(paymentIntentId: string): Promise<Stripe.Response<Stripe.PaymentIntent>>;
  refund(
    paymentIntentId: string,
    amount?: number,
    reason?: 'requested_by_customer' | 'duplicate' | 'fraudulent',
  ): Promise<Stripe.Response<Stripe.Refund>>;
}

/**
 * Stripe PaymentIntent Service
 * Handles all payment intent operations including create, update, capture, cancel, and refund
 */
export class StripePaymentIntentService implements StripePaymentIntentServiceInterface {
  constructor(private readonly stripe: Stripe) {}

  /**
   * Create a new Stripe PaymentIntent
   */
  async create(params: Stripe.PaymentIntentCreateParams): Promise<Stripe.PaymentIntent> {
    return await this.stripe.paymentIntents.create(params);
  }

  /**
   * Update an existing Stripe PaymentIntent
   */
  async update(paymentIntentId: string, params: Stripe.PaymentIntentUpdateParams): Promise<Stripe.PaymentIntent> {
    return await this.stripe.paymentIntents.update(paymentIntentId, params);
  }

  /**
   * Retrieve a PaymentIntent by ID
   */
  async retrieve(paymentIntentId: string): Promise<Stripe.Response<Stripe.PaymentIntent>> {
    return this.stripe.paymentIntents.retrieve(paymentIntentId);
  }

  /**
   * Capture a PaymentIntent (authorize-then-capture flow)
   */
  async capture(paymentIntentId: string, amountToCapture: number): Promise<Stripe.Response<Stripe.PaymentIntent>> {
    return this.stripe.paymentIntents.capture(paymentIntentId, {
      amount_to_capture: amountToCapture,
    });
  }

  /**
   * Cancel a PaymentIntent
   */
  async cancel(paymentIntentId: string): Promise<Stripe.Response<Stripe.PaymentIntent>> {
    return this.stripe.paymentIntents.cancel(paymentIntentId);
  }

  /**
   * Refund a PaymentIntent (creates a refund)
   */
  async refund(
    paymentIntentId: string,
    amount?: number,
    reason?: 'requested_by_customer' | 'duplicate' | 'fraudulent',
  ): Promise<Stripe.Response<Stripe.Refund>> {
    const params: Stripe.RefundCreateParams = {
      payment_intent: paymentIntentId,
    };

    if (amount !== undefined) {
      params.amount = amount;
    }

    if (reason) {
      params.reason = reason;
    }

    return this.stripe.refunds.create(params);
  }
}

import Stripe from 'stripe';

import { StripeChargeService, StripeChargeServiceInterface } from './subservices/stripe.charge.service';
import {
  StripeCheckoutSessionService,
  StripeCheckoutSessionServiceInterface,
} from './subservices/stripe.checkoutSession.service';
import { StripeCustomerService, StripeCustomerServiceInterface } from './subservices/stripe.customer.service';
import {
  StripePaymentIntentService,
  StripePaymentIntentServiceInterface,
} from './subservices/stripe.paymentIntent.service';
import {
  StripePaymentMethodService,
  StripePaymentMethodServiceInterface,
} from './subservices/stripe.paymentMethod.service';
import { StripeProductService, StripeProductServiceInterface } from './subservices/stripe.product.service';
import { StripeWebhookService, StripeWebhookServiceInterface } from './subservices/stripe.webhook.service';

/**
 * Configuration options for StripeService
 */
export interface StripeConfigOptionsInterface {
  secretKey: string;
  apiVersion?: string;
}

export interface StripeEnhancedSDKInterface {
  readonly customer: StripeCustomerServiceInterface;
  readonly paymentIntent: StripePaymentIntentServiceInterface;
  readonly paymentMethod: StripePaymentMethodServiceInterface;
  readonly checkoutSession: StripeCheckoutSessionServiceInterface;
  readonly charge: StripeChargeServiceInterface;
  readonly product: StripeProductServiceInterface;
  readonly webhook: StripeWebhookServiceInterface;
}

/**
 * StripeEnhancedSDK - Enhanced Stripe SDK with domain-specific sub-services
 *
 * @example
 * ```typescript
 * const stripe = new StripeEnhancedSDK({ secretKey: 'sk_...' });
 *
 * // Customer operations
 * const customer = await stripe.customer.findByEmail('test@example.com');
 * const newCustomer = await stripe.customer.create({ email: 'new@example.com' });
 *
 * // PaymentIntent operations
 * const paymentIntent = await stripe.paymentIntent.create({ amount: 1000, currency: 'eur', customerId: 'cus_...' });
 * await stripe.paymentIntent.capture(paymentIntent.id, 1000);
 *
 * // Webhook verification
 * const event = stripe.webhook.verifySignature(payload, signature, secret);
 * ```
 */
export class StripeEnhancedSDK implements StripeEnhancedSDKInterface {
  private readonly stripe: Stripe;

  public readonly customer: StripeCustomerServiceInterface;
  public readonly paymentIntent: StripePaymentIntentServiceInterface;
  public readonly paymentMethod: StripePaymentMethodServiceInterface;
  public readonly checkoutSession: StripeCheckoutSessionServiceInterface;
  public readonly charge: StripeChargeServiceInterface;
  public readonly product: StripeProductServiceInterface;
  public readonly webhook: StripeWebhookServiceInterface;

  constructor(config: StripeConfigOptionsInterface) {
    this.stripe = new Stripe(config.secretKey, {
      apiVersion: (config.apiVersion || '2025-05-28.basil') as Stripe.LatestApiVersion,
    });

    // Initialize sub-services
    this.customer = new StripeCustomerService(this.stripe);
    this.paymentIntent = new StripePaymentIntentService(this.stripe);
    this.paymentMethod = new StripePaymentMethodService(this.stripe);
    this.checkoutSession = new StripeCheckoutSessionService(this.stripe);
    this.charge = new StripeChargeService(this.stripe);
    this.product = new StripeProductService(this.stripe);
    this.webhook = new StripeWebhookService(this.stripe);
  }
}

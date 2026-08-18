import { type Mocked } from 'vitest';

import { StripeEnhancedSDKInterface } from './stripe';
import {
  getStripeChargeServiceMock,
  StripeChargeServiceMockOptionsInterface,
} from './subservices/stripe.charge.service.mock';
import {
  getStripeCheckoutSessionServiceMock,
  StripeCheckoutSessionServiceMockOptionsInterface,
} from './subservices/stripe.checkoutSession.service.mock';
import {
  getStripeCustomerServiceMock,
  StripeCustomerServiceMockOptionsInterface,
} from './subservices/stripe.customer.service.mock';
import {
  getStripePaymentIntentServiceMock,
  StripePaymentIntentServiceMockOptionsInterface,
} from './subservices/stripe.paymentIntent.service.mock';
import {
  getStripePaymentMethodServiceMock,
  StripePaymentMethodServiceMockOptionsInterface,
} from './subservices/stripe.paymentMethod.service.mock';
import {
  getStripeProductServiceMock,
  StripeProductServiceMockOptionsInterface,
} from './subservices/stripe.product.service.mock';
import {
  getStripeWebhookServiceMock,
  StripeWebhookServiceMockOptionsInterface,
} from './subservices/stripe.webhook.service.mock';

// ============================================================================
// Re-export Sub-Service Mocks (for direct usage in tests)
// ============================================================================

export {
  getStripeChargeServiceMock,
  StripeChargeServiceMockOptionsInterface,
} from './subservices/stripe.charge.service.mock';
export {
  getStripeCheckoutSessionServiceMock,
  StripeCheckoutSessionServiceMockOptionsInterface,
} from './subservices/stripe.checkoutSession.service.mock';
export {
  getStripeCustomerServiceMock,
  StripeCustomerServiceMockOptionsInterface,
} from './subservices/stripe.customer.service.mock';
export {
  getStripePaymentIntentServiceMock,
  StripePaymentIntentServiceMockOptionsInterface,
} from './subservices/stripe.paymentIntent.service.mock';
export {
  getStripePaymentMethodServiceMock,
  StripePaymentMethodServiceMockOptionsInterface,
} from './subservices/stripe.paymentMethod.service.mock';
export {
  getStripeProductServiceMock,
  StripeProductServiceMockOptionsInterface,
} from './subservices/stripe.product.service.mock';
export {
  getStripeWebhookServiceMock,
  StripeWebhookServiceMockOptionsInterface,
} from './subservices/stripe.webhook.service.mock';

// ============================================================================
// Mock Options Interface (Sub-service based)
// ============================================================================

/**
 * Options for configuring mock return values
 *
 * Each sub-service is accessible by its name, making it easier to configure
 * specific mock values without having to remember flat property names.
 *
 * @example
 * ```typescript
 * const stripeMock = getStripeEnhancedSDKMock({
 *   customer: {
 *     findByEmail: { id: 'cus_123' } as Stripe.Customer,
 *   },
 *   paymentIntent: {
 *     capture: { id: 'pi_123', status: 'succeeded' } as Stripe.PaymentIntent,
 *   },
 * });
 * ```
 */
export interface StripeEnhancedSDKMockOptionsInterface {
  /** Customer service mock options */
  customer?: StripeCustomerServiceMockOptionsInterface;

  /** PaymentIntent service mock options */
  paymentIntent?: StripePaymentIntentServiceMockOptionsInterface;

  /** PaymentMethod service mock options */
  paymentMethod?: StripePaymentMethodServiceMockOptionsInterface;

  /** CheckoutSession service mock options */
  checkoutSession?: StripeCheckoutSessionServiceMockOptionsInterface;

  /** Charge service mock options */
  charge?: StripeChargeServiceMockOptionsInterface;

  /** Product service mock options */
  product?: StripeProductServiceMockOptionsInterface;

  /** Webhook service mock options */
  webhook?: StripeWebhookServiceMockOptionsInterface;
}

// ============================================================================
// Main Service Mock
// ============================================================================

/**
 * Get a mocked StripeEnhancedSDK with sub-services
 *
 * @example
 * ```typescript
 * // Simple usage with default values
 * const stripeMock = getStripeEnhancedSDKMock();
 *
 * // With specific mock values
 * const stripeMock = getStripeEnhancedSDKMock({
 *   customer: {
 *     findByEmail: { id: 'cus_123', email: 'test@example.com' } as Stripe.Customer,
 *   },
 *   paymentIntent: {
 *     capture: { id: 'pi_123', status: 'succeeded' } as Stripe.PaymentIntent,
 *     refund: { id: 're_123', status: 'succeeded' } as Stripe.Refund,
 *   },
 * });
 *
 * // Access via sub-services
 * stripeMock.customer.findByEmail('test@example.com');
 * stripeMock.paymentIntent.capture('pi_123', 10000);
 * ```
 */
export const getStripeEnhancedSDKMock = (
  options?: StripeEnhancedSDKMockOptionsInterface,
): Mocked<StripeEnhancedSDKInterface> => {
  const customerMock = getStripeCustomerServiceMock({
    findByEmail: options?.customer?.findByEmail,
    get: options?.customer?.get,
    create: options?.customer?.create,
    update: options?.customer?.update,
  });

  const paymentIntentMock = getStripePaymentIntentServiceMock({
    create: options?.paymentIntent?.create,
    update: options?.paymentIntent?.update,
    retrieve: options?.paymentIntent?.retrieve,
    capture: options?.paymentIntent?.capture,
    cancel: options?.paymentIntent?.cancel,
    refund: options?.paymentIntent?.refund,
  });

  const paymentMethodMock = getStripePaymentMethodServiceMock({
    retrieve: options?.paymentMethod?.retrieve,
  });

  const checkoutSessionMock = getStripeCheckoutSessionServiceMock({
    create: options?.checkoutSession?.create,
    getAll: options?.checkoutSession?.getAll,
  });

  const chargeMock = getStripeChargeServiceMock({
    getAll: options?.charge?.getAll,
    retrieve: options?.charge?.retrieve,
  });

  const productMock = getStripeProductServiceMock({
    getAll: options?.product?.getAll,
    getPricesFromProductIds: options?.product?.getPricesFromProductIds,
  });

  const webhookMock = getStripeWebhookServiceMock({
    verifySignature: options?.webhook?.verifySignature,
  });

  return {
    customer: customerMock,
    paymentIntent: paymentIntentMock,
    paymentMethod: paymentMethodMock,
    checkoutSession: checkoutSessionMock,
    charge: chargeMock,
    product: productMock,
    webhook: webhookMock,
  };
};

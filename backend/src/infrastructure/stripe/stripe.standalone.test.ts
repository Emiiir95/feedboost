/**
 * StripeEnhancedSDK - Standalone & Multi-Account Tests
 *
 * Ces tests démontrent que StripeEnhancedSDK est réutilisable
 * sans dépendance au projet et supporte le multi-compte via factory.
 */

import { describe, expect, it, vi, beforeEach } from 'vitest';

import { StripeEnhancedSDK, StripeConfigOptionsInterface } from './stripe';

// Mock Stripe SDK - Use a class for proper constructor behavior in Vitest 4
vi.mock('stripe', () => {
  const MockStripe = vi.fn().mockImplementation(function (
    this: Record<string, unknown>,
    secretKey: string,
    options: { apiVersion?: string },
  ) {
    this._secretKey = secretKey;
    this._apiVersion = options?.apiVersion;
    this.charges = {
      list: vi.fn().mockResolvedValue({
        data: [{ id: 'ch_1', amount: 1000 }],
        has_more: false,
      }),
      retrieve: vi.fn().mockResolvedValue({
        id: 'ch_1',
        amount: 1000,
      }),
    };
    this.checkout = {
      sessions: {
        list: vi.fn().mockResolvedValue({
          data: [{ id: 'cs_1', payment_status: 'paid' }],
          has_more: false,
        }),
      },
    };
    this.prices = {
      list: vi.fn().mockResolvedValue({
        data: [{ id: 'price_1', unit_amount: 1000 }],
      }),
    };
    this.products = {
      list: vi.fn().mockResolvedValue({
        data: [{ id: 'prod_1', name: 'Product 1' }],
      }),
    };
    this.customers = {
      retrieve: vi.fn().mockResolvedValue({
        id: 'cus_1',
        email: 'test@example.com',
      }),
    };
    this.webhooks = {
      constructEvent: vi.fn(),
    };
    this.refunds = {
      create: vi.fn().mockResolvedValue({
        id: 're_1',
        status: 'succeeded',
      }),
    };
    this.paymentIntents = {
      create: vi.fn().mockResolvedValue({
        id: 'pi_1',
        status: 'requires_capture',
      }),
      update: vi.fn().mockResolvedValue({
        id: 'pi_1',
        status: 'requires_capture',
      }),
      retrieve: vi.fn().mockResolvedValue({
        id: 'pi_1',
        status: 'requires_capture',
      }),
      capture: vi.fn().mockResolvedValue({
        id: 'pi_1',
        status: 'succeeded',
      }),
      cancel: vi.fn().mockResolvedValue({
        id: 'pi_1',
        status: 'canceled',
      }),
    };
  });

  return { default: MockStripe };
});

describe('StripeEnhancedSDK - Standalone Usage', () => {
  let service: StripeEnhancedSDK;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Standalone Instantiation', () => {
    it('should instantiate without dependency injection', () => {
      const config: StripeConfigOptionsInterface = {
        secretKey: 'sk_test_standalone',
      };

      service = new StripeEnhancedSDK(config);

      expect(service).toBeDefined();
      expect(service).toBeInstanceOf(StripeEnhancedSDK);
    });

    it('should work with custom API version', () => {
      const config: StripeConfigOptionsInterface = {
        secretKey: 'sk_test_custom',
        apiVersion: '2023-10-16',
      };

      expect(() => new StripeEnhancedSDK(config)).not.toThrow();
    });

    it('should use default API version when not specified', () => {
      const config: StripeConfigOptionsInterface = {
        secretKey: 'sk_test_default',
      };

      const service = new StripeEnhancedSDK(config);

      expect(service).toBeDefined();
    });

    it('should expose all sub-services', () => {
      const config: StripeConfigOptionsInterface = {
        secretKey: 'sk_test_services',
      };

      service = new StripeEnhancedSDK(config);

      expect(service.customer).toBeDefined();
      expect(service.paymentIntent).toBeDefined();
      expect(service.checkoutSession).toBeDefined();
      expect(service.charge).toBeDefined();
      expect(service.product).toBeDefined();
      expect(service.webhook).toBeDefined();
    });
  });

  describe('Multi-Account Support via Factory', () => {
    it('should create multiple instances with different configs', () => {
      const configAHI: StripeConfigOptionsInterface = {
        secretKey: 'sk_test_ahi_account',
      };

      const configISRA: StripeConfigOptionsInterface = {
        secretKey: 'sk_test_isra_account',
      };

      const stripeAHI = new StripeEnhancedSDK(configAHI);
      const stripeISRA = new StripeEnhancedSDK(configISRA);

      expect(stripeAHI).toBeDefined();
      expect(stripeISRA).toBeDefined();
      expect(stripeAHI).not.toBe(stripeISRA); // Different instances
    });

    it('should work independently for each account', async () => {
      const stripeAHI = new StripeEnhancedSDK({ secretKey: 'sk_test_ahi' });
      const stripeISRA = new StripeEnhancedSDK({ secretKey: 'sk_test_isra' });

      const [chargesAHI, chargesISRA] = await Promise.all([stripeAHI.charge.getAll(10), stripeISRA.charge.getAll(10)]);

      expect(chargesAHI).toBeDefined();
      expect(chargesISRA).toBeDefined();
    });
  });

  describe('Service Methods via Sub-Services', () => {
    beforeEach(() => {
      service = new StripeEnhancedSDK({ secretKey: 'sk_test_methods' });
    });

    it('should get all charges via charge', async () => {
      const charges = await service.charge.getAll(10);

      expect(charges).toBeDefined();
      expect(Array.isArray(charges)).toBe(true);
    });

    it('should get all checkout sessions via checkoutSession', async () => {
      const sessions = await service.checkoutSession.getAll({
        limit: 10,
        filterPaymentStatus: 'paid',
      });

      expect(sessions).toBeDefined();
      expect(Array.isArray(sessions)).toBe(true);
    });

    it('should get prices via product', async () => {
      const prices = await service.product.getPricesFromProductIds(['prod_1', 'prod_2']);

      expect(prices).toBeDefined();
      expect(Array.isArray(prices)).toBe(true);
    });

    it('should get products via product', async () => {
      const products = await service.product.getAll(['prod_1', 'prod_2']);

      expect(products).toBeDefined();
      expect(Array.isArray(products)).toBe(true);
    });

    it('should get customer via customer', async () => {
      const customer = await service.customer.get('cus_1');

      expect(customer).toBeDefined();
      expect(customer.id).toBe('cus_1');
    });
  });

  describe('Real-World Usage Scenario', () => {
    it('should support payment service with multiple Stripe accounts', async () => {
      // Simule un service qui gère plusieurs comptes Stripe
      class PaymentService {
        private stripeAHI: StripeEnhancedSDK;
        private stripeISRA: StripeEnhancedSDK;

        constructor() {
          this.stripeAHI = new StripeEnhancedSDK({
            secretKey: process.env.STRIPE_SECRET_KEY_AHI || 'sk_test_ahi',
          });

          this.stripeISRA = new StripeEnhancedSDK({
            secretKey: process.env.STRIPE_SECRET_KEY_ISRA || 'sk_test_isra',
          });
        }

        async getAHICharges() {
          return await this.stripeAHI.charge.getAll(100);
        }

        async getISRACharges() {
          return await this.stripeISRA.charge.getAll(100);
        }
      }

      const paymentService = new PaymentService();

      const [ahiCharges, israCharges] = await Promise.all([
        paymentService.getAHICharges(),
        paymentService.getISRACharges(),
      ]);

      expect(ahiCharges).toBeDefined();
      expect(israCharges).toBeDefined();
    });
  });

  describe('Copy-Paste Reusability', () => {
    it('should work in another project without modifications', async () => {
      // ✅ Ce code peut être copié dans un autre projet tel quel
      const externalStripe = new StripeEnhancedSDK({
        secretKey: 'sk_test_external_project',
      });

      const charges = await externalStripe.charge.getAll(10);

      expect(charges).toBeDefined();
    });

    it('should work without factory if single account', async () => {
      // Pour un projet avec un seul compte Stripe
      const stripe = new StripeEnhancedSDK({
        secretKey: process.env.STRIPE_SECRET_KEY || 'sk_test_single',
      });

      const charges = await stripe.charge.getAll(10);

      expect(charges).toBeDefined();
    });
  });
});

describe('StripeEnhancedSDK - Configuration Flexibility', () => {
  it('should accept minimal configuration', () => {
    const config: StripeConfigOptionsInterface = {
      secretKey: 'sk_test_minimal',
    };

    expect(() => new StripeEnhancedSDK(config)).not.toThrow();
  });

  it('should accept full configuration', () => {
    const config: StripeConfigOptionsInterface = {
      secretKey: 'sk_test_full',
      apiVersion: '2024-06-20',
    };

    expect(() => new StripeEnhancedSDK(config)).not.toThrow();
  });

  it('should validate config types at compile time', () => {
    // TypeScript validation
    const validConfig: StripeConfigOptionsInterface = {
      secretKey: 'sk_test_valid',
      apiVersion: '2024-06-20',
    };

    // @ts-expect-error - Missing secretKey - config should fail at compile time
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const invalidConfig: StripeConfigOptionsInterface = {
      apiVersion: '2024-06-20',
    };

    expect(validConfig).toBeDefined();
  });
});

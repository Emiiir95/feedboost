# StripeEnhancedSDK - Infrastructure Module

Module d'infrastructure pour interagir avec l'API Stripe, organisé en sous-services spécialisés.

## ✅ Caractéristiques

- **Architecture modulaire** : Sous-services spécialisés (customer, paymentIntent, checkoutSession, charge, product, webhook)
- **Multi-compte** : Support de plusieurs comptes Stripe via Factory Pattern
- **Type-safe** : SDK Stripe officiel avec types TypeScript
- **Testable** : Mocks prêts à l'emploi pour chaque sous-service

## 📁 Structure

```
infrastructure/stripe/
├── stripe.ts                    # StripeEnhancedSDK (classe principale)
├── stripe.interface.ts          # Interfaces et types
├── stripe.mock.ts               # Mock principal + factory mocks
├── stripe.spy.mock.ts           # Spy helpers pour tests
├── README.md
└── subservices/                 # Sous-services spécialisés
    ├── index.ts
    ├── stripe.customer.service.ts
    ├── stripe.customer.service.mock.ts
    ├── stripe.paymentIntent.service.ts
    ├── stripe.paymentIntent.service.mock.ts
    ├── stripe.checkoutSession.service.ts
    ├── stripe.checkoutSession.service.mock.ts
    ├── stripe.charge.service.ts
    ├── stripe.charge.service.mock.ts
    ├── stripe.product.service.ts
    ├── stripe.product.service.mock.ts
    ├── stripe.webhook.service.ts
    └── stripe.webhook.service.mock.ts
```

## 🚀 Usage

### Instanciation via Factory

```typescript
import { StripeServiceFactory } from '@/modules/shared/adapters/payment/stripeServiceFactory';

@injectable()
export class PaymentUseCase {
  constructor(
    @inject(TYPES.StripeServiceFactory) private stripeFactory: StripeServiceFactory,
    @inject(TYPES.EnvConfig) private envConfig: EnvConfigInterface,
  ) {}

  async execute() {
    const stripe = this.stripeFactory.create({
      secretKey: this.envConfig.stripeSecretKeyISRA,
    });

    // Sous-services accessibles via propriétés
    const customer = await stripe.customer.findByEmail('user@example.com');
    const paymentIntent = await stripe.paymentIntent.create({ ... });
    const charges = await stripe.charge.getAll(100);
  }
}
```

### Sous-Services Disponibles

```typescript
const stripe = factory.create({ secretKey: 'sk_test_xxx' });

// Customer
await stripe.customer.findByEmail('email@example.com');
await stripe.customer.get('cus_xxx');
await stripe.customer.create({ email, name, metadata });
await stripe.customer.update('cus_xxx', { name });

// PaymentIntent
await stripe.paymentIntent.create({ amount, currency, customerId, ... });
await stripe.paymentIntent.update('pi_xxx', { amount });
await stripe.paymentIntent.retrieve('pi_xxx');
await stripe.paymentIntent.capture('pi_xxx', amount);
await stripe.paymentIntent.cancel('pi_xxx');
await stripe.paymentIntent.refund('pi_xxx', amount);

// CheckoutSession
await stripe.checkoutSession.create({ ... });
await stripe.checkoutSession.getAll({ limit, filterPaymentStatus, filterPriceIds });

// Charge
await stripe.charge.getAll(limit);
await stripe.charge.retrieve('ch_xxx');

// Product
await stripe.product.getAll(productIds);
await stripe.product.getPricesFromProductIds(productIds);

// Webhook
stripe.webhook.verifySignature(payload, signature, webhookSecret);
```

## 🧪 Testing

### Mock avec ou sans Assertions Stripe

```typescript
import { createStripeServiceFactoryMock } from '@/modules/shared/adapters/payment/stripeServiceFactory.mock';

it('should capture payment', async () => {
  const { stripeServiceFactoryMock, stripeServiceMockable } = createStripeServiceFactoryMock({
    paymentIntent: {
      capture: { id: 'pi_123', status: 'succeeded' } as Stripe.PaymentIntent,
    },
  });

  const useCase = new MyUseCase(repo, stripeServiceFactoryMock, envConfig, logger);
  await useCase.execute({ paymentIntentId: 'pi_123', amount: 10000 });

  // Assertions sur les appels
  expect(stripeServiceMockable.paymentIntent.capture).toHaveBeenCalledWith('pi_123', 10000);
});
```

### Mock avec Erreur (Rejection)

```typescript
import { createStripeServiceFactoryMock } from '@/modules/shared/adapters/payment/stripeServiceFactory.mock';

it('should handle Stripe error', async () => {
  const { stripeServiceFactoryMock, stripeServiceMockable } = createStripeServiceFactoryMock();

  // Override la méthode pour simuler une erreur
  stripeServiceMockable.paymentIntent.refund = vi.fn().mockRejectedValue(new Error('Stripe error'));

  const useCase = new MyUseCase(repo, stripeServiceFactoryMock, envConfig, logger);

  await expect(useCase.execute({ ... })).rejects.toThrow('Stripe error');
});
```

### Mocks par Sous-Service

```typescript
import { getStripePaymentIntentServiceMock } from '@/infrastructure/stripe/subservices/stripe.paymentIntent.service.mock';
import { getStripeCustomerServiceMock } from '@/infrastructure/stripe/subservices/stripe.customer.service.mock';

// Mock PaymentIntent avec valeurs custom
const paymentIntentMock = getStripePaymentIntentServiceMock({
  create: { id: 'pi_test', clientSecret: 'secret', amount: 5000, currency: 'eur' },
  capture: { id: 'pi_test', status: 'succeeded' } as Stripe.PaymentIntent,
});

// Mock Customer
const customerMock = getStripeCustomerServiceMock({
  findByEmail: { id: 'cus_123', email: 'test@example.com' } as Stripe.Customer,
});
```

## 🔧 Configuration Multi-Compte

```typescript
// AHI
const stripeAHI = factory.create({
  secretKey: envConfig.stripeSecretKeyAHI,
});

// ISRA
const stripeISRA = factory.create({
  secretKey: envConfig.stripeSecretKeyISRA,
});
```

## 📋 Interfaces

### StripeEnhancedSDKInterface

```typescript
export interface StripeEnhancedSDKInterface {
  customer: StripeCustomerServiceInterface;
  paymentIntent: StripePaymentIntentServiceInterface;
  checkoutSession: StripeCheckoutSessionServiceInterface;
  charge: StripeChargeServiceInterface;
  product: StripeProductServiceInterface;
  webhook: StripeWebhookServiceInterface;
}
```

### StripeConfig

```typescript
export interface StripeConfig {
  secretKey: string;      // Clé secrète Stripe (obligatoire)
  apiVersion?: string;    // Version API (défaut: '2025-05-28.basil')
}
```

## 🔐 Sécurité

- Ne jamais commit les clés dans Git
- Utiliser variables d'environnement
- Clés de test (`sk_test_`) en développement
- Clés de production (`sk_live_`) uniquement en production

## 🔗 Références

- [Stripe Node.js SDK](https://github.com/stripe/stripe-node)
- [Stripe API Documentation](https://stripe.com/docs/api)

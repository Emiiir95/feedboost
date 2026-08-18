# Guide de Formation - Système de Paiement ISRA

Documentation complète pour les équipes sur le système de paiement du module ISRA (voyages et réservations).

---

## Table des matières

1. [Vue d'ensemble](#1-vue-densemble)
2. [Configuration Frontend (Stripe.js)](#2-configuration-frontend-stripejs)
3. [Variables d'environnement](#3-variables-denvironnement)
4. [Endpoints API](#4-endpoints-api)
5. [Stripe Checkout vs Stripe Elements](#5-stripe-checkout-vs-stripe-elements)
6. [Création et mise à jour de paiement (Idempotence)](#6-création-et-mise-à-jour-de-paiement-idempotence)
7. [Authorized vs Payé (Capture)](#7-authorized-vs-payé-capture)
8. [Les deux systèmes de statuts](#8-les-deux-systèmes-de-statuts)
9. [Gestion des Webhooks](#9-gestion-des-webhooks)
10. [Remboursement (Refund)](#10-remboursement-refund)
11. [Litige (Dispute)](#11-litige-dispute)
12. [Annulation et Balance](#12-annulation-et-balance)
13. [Lien de paiement (Checkout Session)](#13-lien-de-paiement-checkout-session)
14. [Montants : amount, paidAmount, refundedAmount, balance](#14-montants--amount-paidamount-refundedamount-balance)
15. [Prix réservation : total, subtotal, discount, extra](#15-prix-réservation--total-subtotal-discount-extra)
16. [Résumé des flux](#16-résumé-des-flux)

---

## 1. Vue d'ensemble

Le système de paiement ISRA gère le cycle de vie complet des paiements pour les réservations de voyage.

### Mode capture automatique (défaut)

```
┌─────────────────────────────────────────────────────────────────┐
│                FLUX PAIEMENT ISRA (capture automatique)         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Client          Frontend           Backend           Stripe    │
│    │                │                  │                 │      │
│    │─── Réserve ───▶│                  │                 │      │
│    │                │── PaymentIntent ▶│── Create ──────▶│      │
│    │                │◀─ clientSecret ──│◀────────────────│      │
│    │◀── Formulaire ─│                  │                 │      │
│    │─── Carte ─────▶│── Confirm ──────────────────────────▶│    │
│    │                │                  │◀── Webhook ─────│      │
│    │                │                  │   (succeeded)   │      │
│    │                │                  │                 │      │
│    │                │                  │── Calcul ───────│      │
│    │                │                  │   situation     │      │
│    │                │                  │   financière    │      │
│    │                │                  │                 │      │
│  Admin              │                  │                 │      │
│    │─── Valide ───────────────────────▶│                 │      │
│    │                │                  │ TO_VALIDATE →   │      │
│    │                │                  │ VALIDATED       │      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Mode capture manuelle (optionnel)

En mode capture manuelle, une étape de capture admin est requise après l'autorisation :

```
┌─────────────────────────────────────────────────────────────────┐
│              FLUX PAIEMENT ISRA (capture manuelle)              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Client ─── Carte ───▶ Stripe                                   │
│                          │                                      │
│                          │◀── Webhook: authorized ──────────    │
│                          │                                      │
│  Admin ─── Capture ─────▶│◀── Webhook: succeeded ───────────    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Convention importante** : Tous les montants sont en **centimes** (ex: 10000 = 100€).

---

## 2. Configuration Frontend (Stripe.js)

### 2.1 Installation

```bash
pnpm add @stripe/stripe-js @stripe/react-stripe-js
```

### 2.2 StripeProvider

Le provider Stripe doit englober les composants qui utilisent le paiement :

```typescript
// providers/StripeProvider.tsx
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export const StripeProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <Elements stripe={stripePromise}>
      {children}
    </Elements>
  );
};
```

### 2.3 Utilisation dans _app.tsx

```typescript
// pages/_app.tsx
import { StripeProvider } from '@/providers/StripeProvider';

function MyApp({ Component, pageProps }) {
  return (
    <StripeProvider>
      <Component {...pageProps} />
    </StripeProvider>
  );
}
```

### 2.4 Widget de paiement

```typescript
// components/PaymentWidget.tsx
import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';

export const PaymentWidget = ({ clientSecret, onSuccess, onError }) => {
  const stripe = useStripe();
  const elements = useElements();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/reservation/confirmation`,
      },
      redirect: 'if_required',  // Évite la redirection si possible
    });

    if (error) {
      onError(error.message);
    } else if (paymentIntent?.status === 'requires_capture') {
      // Paiement autorisé (authorize-then-capture)
      onSuccess(paymentIntent);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      <button type="submit" disabled={!stripe}>
        Payer
      </button>
    </form>
  );
};
```

---

## 3. Variables d'environnement

### 3.1 Frontend (webapp-isra)

```env
# .env.local
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...  # Clé publique Stripe
NEXT_PUBLIC_API_URL=http://localhost:8080       # URL du backend
```

### 3.2 Backend

```env
# .env
STRIPE_SECRET_KEY_ISRA=sk_test_...              # Clé secrète Stripe ISRA
STRIPE_WEBHOOK_SECRET_ISRA=whsec_...            # Secret webhook Stripe
```

**Important** :
- `pk_test_` = clé publique de test
- `sk_test_` = clé secrète de test
- En production : `pk_live_` et `sk_live_`

### 3.3 Deux configurations Stripe distinctes

Le projet utilise deux comptes Stripe séparés :
- **StripeConfigAhi** : pour le module AHI (donations)
- **StripeConfigIsra** : pour le module ISRA (voyages)

```typescript
// ❌ MAUVAIS - Utiliser la mauvaise config
@inject(TYPES.StripeConfigAhi) // Dans un use case ISRA

// ✅ CORRECT - Config ISRA pour module ISRA
@inject(TYPES.StripeConfigIsra)
```

---

## 4. Endpoints API

### 4.1 Endpoints Publics

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `POST` | `/api/isra/public/payment-intent/{reservationId}` | Créer/MAJ PaymentIntent |
| `POST` | `/api/isra/public/stripe-webhook` | Réception webhooks Stripe |

### 4.2 Endpoints Admin

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `POST` | `/api/isra/admin/travel-reservation/{id}/payment` | Paiement manuel |
| `POST` | `/api/isra/admin/travel-reservation/{id}/capture-payments` | Capturer autorisés |
| `POST` | `/api/isra/admin/travel-reservation/{id}/cancellation` | Annuler réservation |
| `POST` | `/api/isra/admin/travel-reservation/{id}/checkout-session` | Créer lien paiement |

### 4.3 Exemple d'appel : Créer un PaymentIntent

```typescript
// Frontend
const response = await fetch(`/api/isra/public/payment-intent/${reservationId}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
});

const { clientSecret } = await response.json();

// Utiliser clientSecret avec Stripe Elements
const { error } = await stripe.confirmPayment({
  elements,
  clientSecret,
  // ...
});
```

---

## 5. Stripe Checkout vs Stripe Elements

### 5.1 Stripe Checkout (Page hébergée par Stripe)

**Quand l'utiliser** : Lien de paiement envoyé par email/SMS par l'admin.

```
┌──────────┐      ┌──────────┐      ┌──────────┐
│  Admin   │──────│ Backend  │──────│  Stripe  │
│          │      │          │      │ Checkout │
└──────────┘      └──────────┘      └──────────┘
     │                 │                  │
     │─ Créer lien ───▶│                  │
     │                 │─ checkout.create▶│
     │◀─  URL ─────────│◀─────────────────│
     │                 │                  │
     │    (email)      │                  │
     ▼                 │                  │
┌──────────┐           │                  │
│  Client  │─────────────────────────────▶│
│          │◀───── Page paiement ─────────│
└──────────┘                              │
```

**Création côté backend** :

```typescript
const session = await stripe.checkout.sessions.create({
  mode: 'payment',
  payment_method_types: ['card', 'sepa_debit'],
  line_items: [{
    price_data: {
      currency: 'eur',
      product_data: { name: travel.title },
      unit_amount: reservation.total,  // En centimes
    },
    quantity: 1,
  }],
  success_url: `${frontendUrl}/reservation/${reservationId}/success`,
  cancel_url: `${frontendUrl}/reservation/${reservationId}/cancel`,
  metadata: {
    reservationId,
    travelId,
    // ...
  },
});

return session.url;  // URL à envoyer au client
```

### 5.2 Stripe Elements (Formulaire intégré)

**Quand l'utiliser** : Paiement direct sur le site.

```
┌──────────┐      ┌──────────┐      ┌──────────┐
│  Client  │      │ Frontend │      │ Backend  │
│          │      │ (React)  │      │          │
└──────────┘      └──────────┘      └──────────┘
     │                 │                  │
     │─ Réserver ─────▶│                  │
     │                 │── PaymentIntent ▶│
     │                 │◀─ clientSecret ──│
     │◀── Formulaire ──│                  │
     │─── Carte ──────▶│                  │
     │                 │── confirmPayment ───────▶ Stripe
     │◀── Résultat ────│◀────────────────────────────
```

**Backend : Créer PaymentIntent**

```typescript
// Use Case: CreateOrUpdateStripePaymentIntentUseCase
const paymentIntent = await stripe.paymentIntents.create({
  amount: reservation.total,  // Centimes
  currency: 'eur',
  capture_method: 'manual',   // ⭐ Authorize-then-capture
  automatic_payment_methods: { enabled: true },
  customer: stripeCustomerId,
  metadata: {
    reservationId: reservation.id,
    travelId: travel.id,
    travelTitle: travel.title,
  },
});

return { clientSecret: paymentIntent.client_secret };
```

**Frontend : Confirmer le paiement**

```typescript
const { error, paymentIntent } = await stripe.confirmPayment({
  elements,
  confirmParams: {
    return_url: `${origin}/confirmation`,
  },
  redirect: 'if_required',
});
```

### 5.3 Comparaison

| Critère | Stripe Checkout | Stripe Elements |
|---------|-----------------|-----------------|
| **Hébergement** | Page Stripe | Votre site |
| **Personnalisation** | Limitée | Totale |
| **Intégration** | Simple (URL) | Plus complexe |
| **UX** | Redirection | Fluide |
| **Use case** | Lien par email | Paiement direct |

---

## 6. Création et mise à jour de paiement (Idempotence)

### 6.1 Le problème

Un client peut :
- Rafraîchir la page pendant le paiement
- Revenir sur la page de paiement
- Avoir une erreur réseau et réessayer

Sans idempotence, cela créerait plusieurs PaymentIntents.

### 6.2 La solution : createOrUpdateTravelReservationPaymentUseCase

```typescript
// createOrUpdateTravelReservationPayment.useCase.ts
async execute(input: CreateOrUpdatePaymentInput): Promise<void> {
  // Chercher un paiement existant avec ce paymentSourceId
  const existingPayment = await this.paymentRepo.findByPaymentSourceId(
    input.paymentSourceId
  );

  if (existingPayment) {
    // MISE À JOUR
    await this.paymentRepo.updateOne(existingPayment.id, {
      paymentStatus: input.paymentStatus,
      amount: input.amount,
      paidAmount: input.paidAmount ?? existingPayment.paidAmount,
      // ...
    });
  } else {
    // CRÉATION
    await this.paymentRepo.create({
      id: uuidv4(),
      travelReservationId: input.reservationId,
      paymentSourceId: input.paymentSourceId,
      paymentStatus: input.paymentStatus,
      amount: input.amount,
      // ...
    });
  }
}
```

### 6.3 Clé d'idempotence

La clé d'idempotence est le `paymentSourceId` (= PaymentIntent ID Stripe).

```
Webhook: payment_intent.created  (pi_xxx) → CREATE payment WAITING_FOR_PAYMENT
Webhook: payment_intent.succeeded (pi_xxx) → UPDATE payment → AUTHORIZED
Webhook: charge.captured          (pi_xxx) → UPDATE payment → SUCCEEDED
```

Même si Stripe envoie plusieurs fois le même webhook, le paiement est créé une seule fois.

---

## 7. Authorized vs Payé (Capture) - Mode optionnel

> **Note** : Le mode capture automatique est maintenant le mode par défaut. Cette section décrit le mode capture manuelle, qui reste disponible pour des cas spécifiques.

### 7.1 Le flux Authorize-then-Capture (optionnel)

```
┌─────────────────────────────────────────────────────────────────┐
│                   AUTHORIZE-THEN-CAPTURE                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. AUTORISATION                                                │
│     ┌─────────┐                                                 │
│     │ Client  │─── Carte ───▶ Stripe                           │
│     └─────────┘                  │                              │
│                                  ▼                              │
│                        ┌─────────────────┐                      │
│                        │   AUTHORIZED    │                      │
│                        │ Argent BLOQUÉ   │                      │
│                        │ sur la carte    │                      │
│                        └────────┬────────┘                      │
│                                 │                               │
│  2. CAPTURE (jusqu'à 7 jours)   │                               │
│     ┌─────────┐                 ▼                               │
│     │  Admin  │─── Capture ───▶ Stripe                         │
│     └─────────┘                  │                              │
│                                  ▼                              │
│                        ┌─────────────────┐                      │
│                        │   SUCCEEDED     │                      │
│                        │ Argent DÉBITÉ   │                      │
│                        └─────────────────┘                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 7.2 Pourquoi ce flux ?

| Situation | Sans capture manuelle | Avec capture manuelle |
|-----------|----------------------|----------------------|
| Client annule | Remboursement nécessaire | Simple annulation |
| Erreur réservation | Remboursement complexe | Pas de capture |
| Vérification admin | Argent déjà débité | Validation avant débit |

### 7.3 Configuration

```typescript
// Création du PaymentIntent
const paymentIntent = await stripe.paymentIntents.create({
  amount: 100000,  // 1000€
  currency: 'eur',
  capture_method: 'manual',  // ⭐ La clé !
  // ...
});
```

### 7.4 Capture par l'admin

```typescript
// Use Case: TravelReservationCapturePaymentsUseCase
async execute(reservationId: string): Promise<CaptureResult> {
  const payments = await this.paymentRepo.findAllByReservationId(reservationId);

  // Filtrer les paiements Stripe autorisés
  const authorizedStripePayments = payments.filter(p =>
    p.paymentStatus === 'AUTHORIZED' &&
    p.paymentSource === 'STRIPE' &&
    p.paymentSourceId
  );

  for (const payment of authorizedStripePayments) {
    // Capture sur Stripe
    await stripe.paymentIntents.capture(payment.paymentSourceId);

    // Mise à jour locale
    await this.paymentRepo.updateOne(payment.id, {
      paymentStatus: 'SUCCEEDED',
      paidAmount: payment.amount,
    });
  }

  return { capturedCount: authorizedStripePayments.length };
}
```

### 7.5 Délai de capture

**Attention** : Stripe annule automatiquement les autorisations après **7 jours**.

Si vous avez besoin de plus de temps, capturez partiellement ou utilisez un autre flux.

---

## 8. Les deux systèmes de statuts

### 8.1 Statuts PAIEMENT (TravelReservationPayment)

Représente l'état d'un **paiement individuel**.

```typescript
enum StatusTravelReservationPaymentType {
  WAITING_FOR_PAYMENT = 'WAITING_FOR_PAYMENT',  // Non initié
  AUTHORIZED = 'AUTHORIZED',                     // Carte autorisée, non capturée
  PROCESSING = 'PROCESSING',                     // En cours (SEPA)
  SUCCEEDED = 'SUCCEEDED',                       // Reçu avec succès
  FAILED = 'FAILED',                             // Échoué
  REFUNDED = 'REFUNDED',                         // Remboursé
  DISPUTING = 'DISPUTING',                       // Litige en cours
  NEED_TO_REFUND = 'NEED_TO_REFUND',             // Remboursement dû
}
```

**Diagramme de transition** :

```
                    ┌──────────────────────┐
                    │ WAITING_FOR_PAYMENT  │
                    └──────────┬───────────┘
                               │
              ┌────────────────┼────────────────┐
              ▼                ▼                ▼
        ┌──────────┐    ┌────────────┐    ┌─────────┐
        │AUTHORIZED│    │ PROCESSING │    │ FAILED  │
        └────┬─────┘    └─────┬──────┘    └─────────┘
             │                │
             ▼                ▼
        ┌──────────┐    ┌──────────┐
        │SUCCEEDED │◀───│SUCCEEDED │
        └────┬─────┘    └──────────┘
             │
    ┌────────┼────────┐
    ▼        ▼        ▼
┌────────┐ ┌─────────┐ ┌──────────────┐
│REFUNDED│ │DISPUTING│ │NEED_TO_REFUND│
└────────┘ └────┬────┘ └──────────────┘
                │
         ┌──────┴──────┐
         ▼             ▼
    ┌────────┐    ┌──────────┐
    │REFUNDED│    │SUCCEEDED │
    │(perdu) │    │ (gagné)  │
    └────────┘    └──────────┘
```

### 8.2 Statuts MÉTIER (TravelReservation)

Représente l'état **business** de la réservation.

```typescript
enum ReservationStatusType {
  DRAFT = 'DRAFT',                               // Brouillon
  PENDING_PAYMENT_METHOD = 'PENDING_PAYMENT_METHOD',  // Attente mode paiement
  PENDING_PAYMENT = 'PENDING_PAYMENT',           // Paiement partiel
  TO_VALIDATE = 'TO_VALIDATE',                   // Paiement complet, attente validation admin
  VALIDATED = 'VALIDATED',                       // Validée par l'admin
  CANCELED = 'CANCELED',                         // Annulée
}
```

**Diagramme de transition** :

```
┌─────────┐
│  DRAFT  │
└────┬────┘
     │ Création réservation
     ▼
┌────────────────────────┐
│ PENDING_PAYMENT_METHOD │
└───────────┬────────────┘
            │ Premier paiement SUCCEEDED
            ▼
     ┌──────────────────┐
     │ PENDING_PAYMENT  │◀────┐
     └────────┬─────────┘     │ Paiement partiel
              │               │
              │ total payé >= │
              │ réservation   │
              ▼               │
       ┌─────────────┐        │
       │ TO_VALIDATE │────────┘
       └──────┬──────┘
              │ Admin valide
              ▼
        ┌───────────┐
        │ VALIDATED │
        └─────┬─────┘
              │ Annulation (depuis TO_VALIDATE ou VALIDATED)
              ▼
        ┌───────────┐
        │ CANCELED  │
        └───────────┘
```

**Transitions automatiques** (lors d'un paiement SUCCEEDED) :
- Si `total payé >= total réservation` → `TO_VALIDATE`
- Si `total payé > 0 mais < total` → `PENDING_PAYMENT`
- Si réservation déjà `VALIDATED` ou `CANCELED` → aucun changement

### 8.3 Relation entre les deux

```typescript
// Mise à jour automatique du statut métier basée sur les paiements
// Appelé lors d'un paiement SUCCEEDED (via webhook ou paiement manuel)
async updateReservationStatus(reservationId: string): Promise<void> {
  const reservation = await this.reservationRepo.findById(reservationId);

  // Ne pas modifier les statuts terminaux
  if (reservation.status === 'VALIDATED' || reservation.status === 'CANCELED') {
    return;
  }

  const payments = await this.paymentRepo.findAllByReservationId(reservationId);

  // Calculer le total payé (paiements SUCCEEDED uniquement, avec balance)
  const totalPaid = payments
    .filter(p => p.paymentStatus === 'SUCCEEDED')
    .reduce((sum, p) => sum + (p.balance ?? p.paidAmount - p.refundedAmount), 0);

  let newStatus: ReservationStatusType | null = null;

  if (totalPaid >= reservation.total) {
    newStatus = 'TO_VALIDATE';  // Prêt pour validation admin
  } else if (totalPaid > 0) {
    newStatus = 'PENDING_PAYMENT';  // Paiement partiel
  }

  if (newStatus) {
    await this.reservationRepo.updateOne(reservationId, { status: newStatus });
  }
}
```

> **Note** : Le passage de `TO_VALIDATE` à `VALIDATED` est effectué manuellement par l'admin via l'interface back-office.

---

## 9. Gestion des Webhooks

### 9.1 Qu'est-ce qu'un webhook ?

Stripe envoie des **notifications HTTP** à votre serveur quand un événement se produit.

```
┌──────────┐         ┌──────────┐         ┌──────────┐
│  Client  │         │  Stripe  │         │ Backend  │
└────┬─────┘         └────┬─────┘         └────┬─────┘
     │                    │                    │
     │─── Paiement ──────▶│                    │
     │                    │                    │
     │                    │── POST /webhook ──▶│
     │                    │   {event: ...}     │
     │                    │◀── 200 OK ─────────│
     │                    │                    │
     │◀── Confirmation ───│                    │
```

### 9.2 Événements gérés

| Événement | Description | Action |
|-----------|-------------|--------|
| `payment_intent.created` | PaymentIntent créé | Créer paiement WAITING_FOR_PAYMENT |
| `payment_intent.succeeded` | Carte autorisée | Paiement → AUTHORIZED |
| `payment_intent.payment_failed` | Échec paiement | Paiement → FAILED |
| `payment_intent.canceled` | Annulé | Paiement → FAILED |
| `payment_intent.processing` | SEPA en cours | Paiement → PROCESSING |
| `charge.succeeded` | Charge réussie | Paiement → SUCCEEDED |
| `charge.captured` | Capture effectuée | Paiement → SUCCEEDED |
| `charge.refunded` | Remboursement | Paiement → REFUNDED |
| `charge.dispute.created` | Litige ouvert | Paiement → DISPUTING |
| `charge.dispute.closed` | Litige fermé | SUCCEEDED ou REFUNDED |
| `checkout.session.completed` | Checkout terminé | Créer/MAJ paiement |
| `checkout.session.expired` | Checkout expiré | Paiement → FAILED |

### 9.3 Diagramme des flux webhook

Référence complète : `/docs/isra/isra_payment_stripe_webhook_flow.txt`

**FLUX 1 - Paiement carte (authorize-then-capture)** :

```
Client ─── Carte ───▶ Stripe
                        │
                        ├─── payment_intent.created ───▶ WAITING_FOR_PAYMENT
                        ├─── payment_intent.succeeded ──▶ AUTHORIZED
                        │
Admin ─── Capture ───▶ Stripe
                        │
                        └─── charge.captured ───────────▶ SUCCEEDED
```

**FLUX 2 - SEPA (asynchrone)** :

```
Client ─── IBAN ────▶ Stripe
                        │
                        ├─── payment_intent.created ───▶ WAITING_FOR_PAYMENT
                        ├─── payment_intent.processing ▶ PROCESSING
                        │
      (virement)        │
                        └─── charge.succeeded ──────────▶ SUCCEEDED
```

**FLUX 3 - Checkout Session** :

```
Admin ─── Créer lien ─▶ Backend ─── checkout.create ───▶ Stripe
                                                          │
Client ─── Ouvre lien ────────────────────────────────────┤
                                                          │
                        ├─── payment_intent.created ───▶ WAITING_FOR_PAYMENT
                        ├─── payment_intent.succeeded ──▶ AUTHORIZED
                        └─── charge.succeeded ──────────▶ SUCCEEDED
```

### 9.4 Vérification de signature

**OBLIGATOIRE** : Toujours vérifier la signature du webhook.

```typescript
// stripeWebhook route
const signature = c.req.header('stripe-signature');
const rawBody = await c.req.text();

try {
  const event = stripe.webhooks.constructEvent(
    rawBody,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET_ISRA
  );
  // Traiter l'événement
} catch (err) {
  return c.json({ error: 'Invalid signature' }, 400);
}
```

### 9.5 Idempotence des webhooks

Stripe peut envoyer le même webhook plusieurs fois. Votre code doit être **idempotent**.

```typescript
// Bon : Utilise createOrUpdate basé sur paymentSourceId
await createOrUpdateTravelReservationPaymentUseCase.execute({
  paymentSourceId: paymentIntent.id,  // Clé d'idempotence
  paymentStatus: 'AUTHORIZED',
  // ...
});
```

---

## 10. Remboursement (Refund)

### 10.1 Remboursement complet

```typescript
const refund = await stripe.refunds.create({
  payment_intent: 'pi_xxx',
});
```

### 10.2 Remboursement partiel

```typescript
const refund = await stripe.refunds.create({
  payment_intent: 'pi_xxx',
  amount: 5000,  // 50€ en centimes
});
```

### 10.3 Webhook de remboursement

```typescript
case 'charge.refunded': {
  const charge = event.data.object;
  const paymentIntentId = charge.payment_intent;
  const amountRefunded = charge.amount_refunded;

  await markTravelReservationPaymentAsRefundedUseCase.execute({
    paymentSourceId: paymentIntentId,
    refundedAmount: amountRefunded,
  });
  break;
}
```

### 10.4 Mise à jour du paiement

```typescript
// markTravelReservationPaymentAsRefunded.useCase.ts
async execute(input: { paymentSourceId: string; refundedAmount: number }) {
  const payment = await this.paymentRepo.findByPaymentSourceId(input.paymentSourceId);

  const newRefundedAmount = payment.refundedAmount + input.refundedAmount;
  const isFullyRefunded = newRefundedAmount >= payment.paidAmount;

  await this.paymentRepo.updateOne(payment.id, {
    refundedAmount: newRefundedAmount,
    paymentStatus: isFullyRefunded ? 'REFUNDED' : 'SUCCEEDED',
  });
}
```

---

## 11. Litige (Dispute)

### 11.1 Qu'est-ce qu'un litige ?

Un litige survient quand un client conteste un paiement auprès de sa banque (chargeback).

```
Client ─── Conteste ───▶ Banque
                           │
                           ▼
                        Stripe
                           │
                           └─── charge.dispute.created ───▶ Backend
                                                              │
                                               Paiement ──▶ DISPUTING
```

### 11.2 Cycle de vie du litige

```
┌───────────────────┐
│ charge.dispute    │
│    .created       │
└─────────┬─────────┘
          │
          ▼
    ┌───────────┐
    │ DISPUTING │
    └─────┬─────┘
          │
    ┌─────┴─────┐
    ▼           ▼
┌─────────┐ ┌─────────┐
│  WON    │ │  LOST   │
│(marchand│ │(client  │
│ gagne)  │ │ gagne)  │
└────┬────┘ └────┬────┘
     │           │
     ▼           ▼
┌─────────┐ ┌─────────┐
│SUCCEEDED│ │REFUNDED │
└─────────┘ └─────────┘
```

### 11.3 Gestion dans le webhook

```typescript
case 'charge.dispute.created': {
  const dispute = event.data.object;
  await disputeStartTravelReservationPaymentUseCase.execute({
    paymentSourceId: dispute.payment_intent,
  });
  break;
}

case 'charge.dispute.closed': {
  const dispute = event.data.object;
  const won = dispute.status === 'won';

  await disputeEndTravelReservationPaymentUseCase.execute({
    paymentSourceId: dispute.payment_intent,
    won,
  });
  break;
}
```

### 11.4 Tester les litiges

Stripe fournit des cartes de test pour simuler des litiges :

| Numéro de carte | Comportement |
|-----------------|--------------|
| `4000000000000259` | Litige "fraudulent" |
| `4000000000005423` | Litige "product_not_received" |
| `4000000000002685` | Litige gagné par le marchand |
| `4000000000001976` | Litige perdu par le marchand |

**Documentation** : [Stripe Testing Disputes](https://stripe.com/docs/testing#disputes)

---

## 12. Annulation et Balance

### 12.1 Règles d'annulation ISRA

| Règle | Délai avant départ | % Remboursé | Montant conservé |
|-------|-------------------|-------------|------------------|
| RG01 | ≥ 30 jours | 100% - frais fixes | Frais fixes (max 200€) |
| RG02 | 21-29 jours | 70% | 30% |
| RG03 | 8-20 jours | 40% | 60% |
| RG04 | ≤ 7 jours | 0% | 100% |

### 12.2 Calcul de la balance

```typescript
// Analyse financière
interface FinancialSummary {
  totalPrice: number;          // Prix total réservation
  totalPaidSucceeded: number;  // Total des paiements SUCCEEDED
  totalAuthorized: number;     // Total des paiements AUTHORIZED
  amountToKeep: number;        // Montant à conserver
  amountToRefund: number;      // Montant à rembourser
  balance: number;             // totalPaid - amountToKeep
  balanceType: 'debt_from_client' | 'refund_to_client' | 'no_action';
}
```

### 12.3 Scénarios de balance

**Scénario 1 : Client doit de l'argent (balance < 0)**

```
Prix total: 1000€
Montant payé: 300€ (SUCCEEDED)
Montant à garder: 600€ (RG03 - 60%)

Balance = 300 - 600 = -300€

→ Le client doit 300€
→ Créer paiement WAITING_FOR_PAYMENT de 300€
```

**Scénario 2 : On doit rembourser (balance > 0)**

```
Prix total: 1000€
Montant payé: 800€ (SUCCEEDED)
Montant à garder: 200€ (RG01 - frais fixes)

Balance = 800 - 200 = 600€

→ On doit 600€ au client
→ Rembourser via Stripe
→ Si impossible: créer paiement NEED_TO_REFUND
```

**Scénario 3 : Pas d'action (balance = 0)**

```
Prix total: 1000€
Montant payé: 600€ (SUCCEEDED)
Montant à garder: 600€ (RG03 - 60%)

Balance = 600 - 600 = 0€

→ Parfaitement équilibré
→ Aucune action financière
```

### 12.4 Flux d'annulation complet

```
┌─────────────────────────────────────────────────────────────────┐
│                    FLUX ANNULATION                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. Calcul règle d'annulation (jours avant départ)              │
│     └─▶ amountToKeep, amountToRefund                            │
│                                                                 │
│  2. Analyse financière                                          │
│     └─▶ Catégoriser paiements (SUCCEEDED, AUTHORIZED, etc.)    │
│     └─▶ Calculer balance                                        │
│                                                                 │
│  3. Opérations Stripe                                           │
│     ├─ AUTHORIZED → capture partielle → SUCCEEDED               │
│     ├─ SUCCEEDED  → refund → REFUNDED                           │
│     └─ AUTHORIZED → cancel → FAILED                             │
│                                                                 │
│  4. Créer paiements dus                                         │
│     ├─ balance < 0 → WAITING_FOR_PAYMENT (client doit)          │
│     └─ balance > 0 → NEED_TO_REFUND (on doit)                   │
│                                                                 │
│  5. Mise à jour réservation                                     │
│     └─▶ status = CANCELED, cancellationKeptPrice = montant      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 13. Lien de paiement (Checkout Session)

### 13.1 Cas d'usage

L'admin génère un lien de paiement à envoyer au client par email/SMS.

### 13.2 Création du lien

```typescript
// createCheckoutSession.useCase.ts
async execute(input: { reservationId: string }): Promise<{ url: string }> {
  const reservation = await this.reservationRepo.findById(input.reservationId);

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card', 'sepa_debit'],
    line_items: [{
      price_data: {
        currency: 'eur',
        product_data: {
          name: reservation.travel.title,
          description: `Réservation #${reservation.id.slice(0, 8)}`,
        },
        unit_amount: reservation.total,
      },
      quantity: 1,
    }],
    success_url: `${this.frontendUrl}/reservation/${reservation.id}/success`,
    cancel_url: `${this.frontendUrl}/reservation/${reservation.id}`,
    expires_at: Math.floor(Date.now() / 1000) + 86400,  // 24h
    metadata: {
      reservationId: reservation.id,
      travelId: reservation.travel.id,
    },
  });

  // Sauvegarder l'URL pour suivi
  await this.paymentRepo.create({
    travelReservationId: reservation.id,
    paymentStatus: 'WAITING_FOR_PAYMENT',
    paymentSource: 'STRIPE',
    paymentUrl: session.url,
    amount: reservation.total,
  });

  return { url: session.url };
}
```

### 13.3 Webhooks associés

| Événement | Action |
|-----------|--------|
| `checkout.session.completed` | Client a payé → Créer/MAJ paiement |
| `checkout.session.expired` | Lien expiré → Paiement FAILED |

### 13.4 Gestion de l'expiration

```typescript
case 'checkout.session.expired': {
  const session = event.data.object;
  const reservationId = session.metadata?.reservationId;

  if (reservationId) {
    await markTravelReservationPaymentAsFailedUseCase.execute({
      paymentSourceId: session.id,
      reason: 'Checkout session expired',
    });
  }
  break;
}
```

---

## 14. Montants : amount, paidAmount, refundedAmount, balance

### 14.1 Définitions

| Champ | Description | Exemple |
|-------|-------------|---------|
| `amount` | Montant demandé | 100000 (1000€) |
| `paidAmount` | Montant effectivement reçu | 100000 |
| `refundedAmount` | Montant remboursé | 20000 (200€) |
| `balance` | Montant net (généré) | 80000 (800€) |

### 14.2 Formule

```
balance = paidAmount - refundedAmount
```

### 14.3 Exemples

**Paiement complet sans remboursement** :
```
amount: 100000        (1000€ demandés)
paidAmount: 100000    (1000€ reçus)
refundedAmount: 0     (0€ remboursés)
balance: 100000       (1000€ nets)
```

**Paiement avec remboursement partiel** :
```
amount: 100000        (1000€ demandés)
paidAmount: 100000    (1000€ reçus)
refundedAmount: 30000 (300€ remboursés)
balance: 70000        (700€ nets)
```

**Paiement échoué** :
```
amount: 100000        (1000€ demandés)
paidAmount: 0         (0€ reçus)
refundedAmount: 0     (0€ remboursés)
balance: 0            (0€ nets)
```

### 14.4 Colonne générée en base

```sql
balance INT GENERATED ALWAYS AS (paid_amount - COALESCE(refunded_amount, 0)) STORED
```

---

## 15. Prix réservation : total, subtotal, discount, extra

### 15.1 Définitions

| Champ | Description | Exemple |
|-------|-------------|---------|
| `subtotal` | Prix de base (chambres + passagers) | 80000 (800€) |
| `discount` | Réduction appliquée | 5000 (50€) |
| `extra` | Frais supplémentaires | 10000 (100€) |
| `total` | Prix final (généré) | 85000 (850€) |

### 15.2 Formule

```
total = subtotal + extra - discount
```

### 15.3 Calcul du subtotal

Le subtotal est calculé lors de la création de la réservation :

```typescript
function calculateSubtotal(rooms: Room[], packages: TravelPackage): number {
  let subtotal = 0;

  for (const room of rooms) {
    // Prix par adulte
    subtotal += room.adults * packages.pricePerAdult;

    // Prix par enfant (généralement réduit)
    subtotal += room.children * packages.pricePerChild;

    // Bébés généralement gratuits
    // subtotal += room.babies * 0;

    // Supplément chambre individuelle si applicable
    if (room.type === 'SINGLE') {
      subtotal += packages.singleRoomSupplement;
    }
  }

  return subtotal;
}
```

### 15.4 Application de discount/extra

```typescript
// Admin peut ajuster après création
await reservationRepo.updateOne(reservationId, {
  discount: 5000,   // -50€ fidélité
  extra: 10000,     // +100€ assurance
});

// Le total est recalculé automatiquement
```

### 15.5 Colonne générée en base

```sql
total INT GENERATED ALWAYS AS (subtotal + extra - discount) STORED
```

---

## 16. Résumé des flux

### 16.1 Flux standard carte - capture automatique (défaut)

```
1. Client réserve
   └─▶ Réservation créée (PENDING_PAYMENT_METHOD)

2. Client initie paiement
   └─▶ PaymentIntent créé
   └─▶ Webhook: payment_intent.created → Paiement WAITING_FOR_PAYMENT

3. Client confirme carte
   └─▶ Webhook: charge.succeeded (captured=true) → Paiement SUCCEEDED
   └─▶ Calcul situation financière automatique
   └─▶ Réservation → TO_VALIDATE (si paiement complet)
              ou → PENDING_PAYMENT (si paiement partiel)

4. Admin valide
   └─▶ Réservation → VALIDATED
```

### 16.1-BIS Flux carte - capture manuelle (optionnel)

```
1. Client réserve
   └─▶ Réservation créée (PENDING_PAYMENT_METHOD)

2. Client initie paiement
   └─▶ PaymentIntent créé (capture_method: manual)
   └─▶ Webhook: payment_intent.created → Paiement WAITING_FOR_PAYMENT

3. Client confirme carte
   └─▶ Webhook: charge.succeeded (captured=false) → Paiement AUTHORIZED

4. Admin capture
   └─▶ Stripe: paymentIntent.capture()
   └─▶ Webhook: charge.captured → Paiement SUCCEEDED
   └─▶ Calcul situation financière automatique
   └─▶ Réservation → TO_VALIDATE ou PENDING_PAYMENT

5. Admin valide
   └─▶ Réservation → VALIDATED
```

### 16.2 Flux SEPA

```
1. Client réserve
   └─▶ Réservation créée (PENDING_PAYMENT_METHOD)

2. Client donne IBAN
   └─▶ PaymentIntent créé
   └─▶ Webhook: payment_intent.created → Paiement WAITING_FOR_PAYMENT
   └─▶ Webhook: payment_intent.processing → Paiement PROCESSING

3. Virement effectué (2-14 jours)
   └─▶ Webhook: charge.succeeded → Paiement SUCCEEDED
   └─▶ Calcul situation financière automatique
   └─▶ Réservation → TO_VALIDATE ou PENDING_PAYMENT

4. Admin valide
   └─▶ Réservation → VALIDATED
```

### 16.3 Flux checkout session

```
1. Admin génère lien
   └─▶ checkout.sessions.create()
   └─▶ Paiement créé WAITING_FOR_PAYMENT avec URL

2. Client ouvre lien et paie
   └─▶ Webhook: payment_intent.created
   └─▶ Webhook: charge.succeeded (captured=true) → SUCCEEDED
   └─▶ Webhook: checkout.session.completed
   └─▶ Calcul situation financière automatique
   └─▶ Réservation → TO_VALIDATE ou PENDING_PAYMENT

3. Admin valide
   └─▶ Réservation → VALIDATED

OU

2. Client n'ouvre pas le lien (24h)
   └─▶ Webhook: checkout.session.expired → Paiement FAILED
```

### 16.4 Flux annulation

```
1. Admin lance annulation
   └─▶ Calcul règle (jours avant départ)
   └─▶ Analyse financière

2. Opérations Stripe
   ├─ AUTHORIZED non nécessaires → cancel → FAILED
   ├─ AUTHORIZED à capturer → capture partielle → SUCCEEDED
   └─ SUCCEEDED à rembourser → refund → REFUNDED

3. Balance
   ├─ Client doit → Créer WAITING_FOR_PAYMENT
   └─ On doit → Créer NEED_TO_REFUND (si refund Stripe échoue)

4. Finalisation
   └─▶ Réservation → CANCELED
   └─▶ cancellationKeptPrice = montant conservé
```

---

## Annexes

### A. Cartes de test Stripe

| Numéro | Comportement |
|--------|--------------|
| `4242424242424242` | Succès |
| `4000000000000002` | Refusée |
| `4000000000009995` | Fonds insuffisants |
| `4000000000000259` | Dispute frauduleux |
| `4000002500003155` | Requires authentication (3DS) |

### B. Documentation Stripe

- [Stripe Elements](https://stripe.com/docs/payments/elements)
- [PaymentIntents](https://stripe.com/docs/payments/payment-intents)
- [Checkout Sessions](https://stripe.com/docs/payments/checkout)
- [Webhooks](https://stripe.com/docs/webhooks)
- [Testing](https://stripe.com/docs/testing)

### C. Fichiers de référence

- **Webhook** : `backend/src/entrypoints/api/routes/isra/public/stripeWebhook/index.ts`
- **Diagramme flux** : `docs/isra/isra_payment_stripe_webhook_flow.txt`
- **Entités** : `backend/src/modules/isra/domain/entities/travelReservation/`
- **Use Cases** : `backend/src/modules/isra/application/useCases/travelReservation/`

---

**Version** : 1.1.0
**Dernière mise à jour** : 2025-12-03

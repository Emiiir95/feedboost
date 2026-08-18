# Système de Paiement ISRA

Documentation complète du système de paiement pour le module ISRA (voyages et réservations).

---

## Vue d'ensemble

Le système de paiement ISRA gère le cycle de vie complet des paiements pour les réservations de voyage :
- Création de réservation avec calcul du prix
- Initialisation des paiements Stripe (capture automatique)
- Paiements manuels (espèces, chèque, virement)
- Mise à jour automatique du statut de réservation selon les paiements reçus
- Annulation avec calcul des remboursements selon les règles métier

**Convention importante** : Tous les montants sont stockés en **centimes** (ex: 10000 = 100€).

### Mode de capture Stripe

Le système utilise le **mode capture automatique** : l'argent est débité immédiatement lors du paiement.

| Événement | Comportement |
|-----------|--------------|
| `charge.succeeded` | Payment → SUCCEEDED → Statut réservation mis à jour |
| `checkout.session.expired` | Payment → EXPIRED (session expirée sans paiement) |
| `payment_intent.payment_failed` | Payment → FAILED |

---

## Entités

### TravelReservation (Réservation)

**Schema** : `isravoyage.travel_reservation`

#### Statuts (`ReservationStatusType`)

| Statut | Description |
|--------|-------------|
| `DRAFT` | Brouillon initial |
| `PENDING_PAYMENT_METHOD` | En attente de sélection du mode de paiement |
| `PENDING_PAYMENT` | Paiement partiel reçu, en attente du solde |
| `TO_VALIDATE` | Paiement complet reçu, en attente de validation admin |
| `VALIDATED` | Réservation validée par l'admin |
| `CANCELED` | Annulée (remboursement traité) |

**Transitions automatiques** (lors d'un paiement SUCCEEDED) :
- Si `total payé >= total réservation` → `TO_VALIDATE`
- Si `total payé > 0 mais < total` → `PENDING_PAYMENT`
- Si réservation déjà `VALIDATED` ou `CANCELED` → aucun changement

#### Champs principaux

```typescript
interface TravelReservationInterface {
  id: string;

  // Montants (en centimes)
  subtotal: number;              // Prix de base avant ajustements
  discount: number;              // Réduction appliquée
  extra: number;                 // Frais supplémentaires
  total: number;                 // GÉNÉRÉ: subtotal + extra - discount
  cancellationKeptPrice: number | null;  // Montant conservé après annulation

  // Statut et dates
  status: ReservationStatusType;
  createdAt: Date;
  updatedAt: Date;
  canceledAt: Date | null;
  validatedAt: Date | null;

  // Historique (audit trail JSON)
  history: string;

  // Relations
  travel: Travel;
  travelPackage: TravelPackage;
  airportDeparture: Airport;
  user: User;
  payments: TravelReservationPayment[];
  passengers: TravelReservationPassenger[];
}
```

---

### TravelReservationPayment (Paiement)

**Schema** : `isravoyage.travel_reservation_payment`

#### Statuts (`StatusTravelReservationPaymentType`)

| Statut | Description | Transition vers |
|--------|-------------|-----------------|
| `WAITING_FOR_PAYMENT` | Paiement non initié | `PROCESSING`, `SUCCEEDED`, `FAILED`, `EXPIRED` |
| `PROCESSING` | Paiement en cours | `SUCCEEDED`, `FAILED` |
| `SUCCEEDED` | Paiement reçu avec succès | `REFUNDED` |
| `FAILED` | Paiement échoué | - |
| `EXPIRED` | Session de paiement expirée | - |
| `REFUNDED` | Remboursement effectué | - |
| `DISPUTING` | Litige client en cours | `SUCCEEDED`, `REFUNDED` |
| `NEED_TO_REFUND` | Remboursement dû au client | `REFUNDED` |

#### Sources de paiement (`TravelPaymentSource`)

| Source | Description |
|--------|-------------|
| `STRIPE` | Paiement carte en ligne |
| `CASH` | Espèces |
| `BANK_CHECK` | Chèque bancaire |
| `BANK_TRANSFER` | Virement bancaire |
| `CARD` | Carte (hors Stripe) |
| `PAYPAL` | PayPal |
| `OTHER` | Autre / Manuel |

#### Champs principaux

```typescript
interface TravelReservationPaymentInterface {
  id: string;
  travelReservationId: string;

  // Montants (en centimes)
  amount: number;           // Montant demandé
  paidAmount: number;       // Montant effectivement payé
  refundedAmount: number;   // Montant remboursé (défaut: 0)
  balance: number;          // GÉNÉRÉ: paidAmount - refundedAmount

  // Statut et source
  paymentStatus: StatusTravelReservationPaymentType;
  paymentSource: TravelPaymentSource;
  paymentSourceId: string | null;  // ID Stripe PaymentIntent
  paymentUrl: string | null;       // URL checkout Stripe

  // Métadonnées
  travelTitle: string;      // Titre du voyage (pour facturation)
  description: string | null;

  // Dates
  createdAt: Date;
  updatedAt: Date;
}
```

---

## Flux de paiement

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. CRÉATION RÉSERVATION                                         │
│    Status: PENDING_PAYMENT_METHOD                               │
│    → Calcul subtotal basé sur chambres + passagers              │
└─────────────────────────┬───────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│ 2. INITIALISATION PAIEMENT STRIPE                               │
│    → Création/MAJ customer Stripe                               │
│    → Création CheckoutSession (capture automatique)             │
│    → Retourne URL checkout pour le frontend                     │
│    → Payment record créé: WAITING_FOR_PAYMENT                   │
└─────────────────────────┬───────────────────────────────────────┘
                          ↓
            ┌─────────────┴─────────────┐
            ↓                           ↓
     STRIPE (Frontend)          PAIEMENT MANUEL (Admin)
     Carte débitée              Cash/Chèque/Virement
            ↓                           ↓
     Status: SUCCEEDED          Status: SUCCEEDED
     (ou EXPIRED/FAILED)
            │                           │
            └─────────────┬─────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│ 3. CALCUL SITUATION FINANCIÈRE (automatique)                    │
│    Sum(SUCCEEDED payments.balance) >= reservation.total ?       │
└──────────┬──────────────────────────────────────────────────────┘
           ↓ OUI                              ↓ NON
    ┌──────────────┐                 ┌─────────────────┐
    │ TO_VALIDATE  │                 │ PENDING_PAYMENT │
    │ (Prêt admin) │                 │ (Partiel)       │
    └──────┬───────┘                 └─────────────────┘
           ↓
┌─────────────────────────────────────────────────────────────────┐
│ 4. VALIDATION ADMIN                                             │
│    Admin valide manuellement la réservation                     │
│    Status: TO_VALIDATE → VALIDATED                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## Endpoints API

### Public

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `POST` | `/api/isra/public/payment-intent/{reservationId}` | Créer/MAJ PaymentIntent Stripe |

### Admin

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `POST` | `/api/isra/admin/{resId}/payment` | Créer un paiement manuel |
| `POST` | `/api/isra/admin/{resId}/cancellation` | Annuler la réservation |

---

## Intégration Stripe

### Configuration

```typescript
// Clé secrète depuis env
stripeSecretKeyISRA: string

// Version API
apiVersion: '2025-05-28.basil'
```

### Création CheckoutSession

```typescript
const session = await stripe.checkout.sessions.create({
  mode: 'payment',
  customer: stripeCustomerId,
  line_items: [{
    price_data: {
      currency: 'eur',
      unit_amount: reservation.total,  // En centimes
      product_data: {
        name: travelTitle,
      },
    },
    quantity: 1,
  }],
  success_url: `${frontendUrl}/reservation/${reservationId}/success`,
  cancel_url: `${frontendUrl}/reservation/${reservationId}/cancel`,
  metadata: {
    reservationId,
    travelId,
    paymentId,
  },
  expires_at: Math.floor(Date.now() / 1000) + (30 * 60), // 30 minutes
});
```

### Remboursement

```typescript
await stripe.refunds.create({
  payment_intent: paymentIntentId,
  amount: refundAmountInCents
});
```

---

## Système d'annulation

### Règles de remboursement

| Règle | Délai avant départ | % Remboursé | Montant conservé |
|-------|-------------------|-------------|------------------|
| RG 01 | ≥ 30 jours | 100% - frais fixes | Frais fixes (max 200€) |
| RG 02 | 21-29 jours | 70% | 30% |
| RG 03 | 8-20 jours | 40% | 60% |
| RG 04 | ≤ 7 jours ou voyage commencé | 0% | 100% |

**Note** : Les frais fixes RG01 sont plafonnés au prix total (si total < 200€, on garde tout).

### Processus d'annulation (9 étapes)

```
1. VALIDATION
   └─ Vérifier réservation et voyage existent
   └─ Empêcher double annulation

2. CALCUL REMBOURSEMENT
   └─ Appliquer règles selon jours avant départ
   └─ Support override admin (montant personnalisé)

3. ANALYSE FINANCIÈRE
   └─ Catégoriser paiements: SUCCEEDED, autres
   └─ Séparer: Stripe vs manuel
   └─ Calculer balance: totalPayé - montantÀGarder
   └─ Déterminer: dette_client | remboursement_client | rien

4. MODE SIMULATION (si simulate: true)
   └─ Retourner calculs + résumé financier
   └─ Sortir sans exécution

5. VALIDATION PRÉ-EXÉCUTION
   └─ Vérifier canProceed
   └─ Erreur si voyage déjà commencé

6. OPÉRATIONS STRIPE
   └─ Rembourser paiements SUCCEEDED Stripe
   └─ Tracker échecs et créer dettes

7. CRÉER PAIEMENTS DUS
   └─ Si balance < 0: Créer WAITING_FOR_PAYMENT (client doit)
   └─ Si balance > 0: Créer NEED_TO_REFUND (on doit)

8. METTRE À JOUR RÉSERVATION
   └─ Status → CANCELED
   └─ cancellationKeptPrice → montant conservé
   └─ canceledAt → now

9. ENREGISTRER HISTORIQUE
   └─ Détails calcul et opérations
   └─ Override si utilisé
   └─ Échecs si présents
```

### Réponse d'annulation

```typescript
interface CancellationResult {
  // Calcul des règles
  cancellationCalculation: {
    totalPrice: number;
    daysUntilDeparture: number;
    appliedRule: 'DAYS_30_OR_MORE' | 'DAYS_21_TO_29' | 'DAYS_8_TO_20' | 'DAYS_7_OR_LESS';
    refundPercentage: number;
    fixedFees: number;
    amountToKeep: number;
    amountToRefund: number;
    canProceed: boolean;
    warningMessage?: string;
  };

  // Résumé financier
  financialSummary: {
    totalPrice: number;
    totalPaidSucceeded: number;
    totalPaidManual: number;
    totalPaidStripe: number;
    amountToKeep: number;
    amountToRefund: number;
    balance: number;
    balanceType: 'debt_from_client' | 'refund_to_client' | 'no_action';
  };

  // Résultat opérations (undefined si simulate: true)
  operationResult?: {
    refundedAmount: number;
    failedRefundAmount: number;
    duePayments: TravelReservationPayment[];
    failedOperations: FailedOperation[];
    hasUnresolvedDebt: boolean;
    allOperationsSucceeded: boolean;
  };
}
```

---

## Schéma base de données

```sql
-- Réservation
CREATE TABLE isravoyage.travel_reservation (
  id UUID PRIMARY KEY,
  travel_id UUID REFERENCES isravoyage.travel(id),
  travel_package_id UUID REFERENCES isravoyage.travel_package(id),
  airport_departure_id UUID REFERENCES isravoyage.airport(id),
  user_id UUID REFERENCES public.user(id),

  -- Montants (centimes)
  subtotal INT NOT NULL,
  extra INT NOT NULL DEFAULT 0,
  discount INT NOT NULL DEFAULT 0,
  total INT GENERATED ALWAYS AS (subtotal + extra - discount) STORED,
  cancellation_kept_price INT NULL,

  -- Statut
  status VARCHAR NOT NULL DEFAULT 'DRAFT',
  history TEXT,

  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  canceled_at TIMESTAMP NULL,
  validated_at TIMESTAMP NULL
);

-- Paiements
CREATE TABLE isravoyage.travel_reservation_payment (
  id UUID PRIMARY KEY,
  travel_reservation_id UUID REFERENCES isravoyage.travel_reservation(id) ON DELETE CASCADE,
  travel_title VARCHAR NOT NULL,

  -- Montants (centimes)
  amount INT NOT NULL DEFAULT 0,
  paid_amount INT NOT NULL DEFAULT 0,
  refunded_amount INT NOT NULL DEFAULT 0,
  balance INT GENERATED ALWAYS AS (paid_amount - COALESCE(refunded_amount, 0)) STORED,

  -- Statut et source
  payment_status VARCHAR NOT NULL DEFAULT 'WAITING_FOR_PAYMENT',
  payment_source VARCHAR NOT NULL,
  payment_source_id TEXT NULL,
  payment_url TEXT NULL,
  description TEXT NULL,

  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enums
CREATE TYPE isravoyage.travel_reservation_status_enum AS ENUM (
  'DRAFT', 'PENDING_PAYMENT_METHOD', 'PENDING_PAYMENT', 'TO_VALIDATE', 'VALIDATED', 'CANCELED'
);

CREATE TYPE isravoyage.travel_reservation_payment_payment_status_enum AS ENUM (
  'WAITING_FOR_PAYMENT', 'PROCESSING', 'SUCCEEDED',
  'FAILED', 'EXPIRED', 'REFUNDED', 'DISPUTING', 'NEED_TO_REFUND'
);

CREATE TYPE isravoyage.travel_reservation_payment_payment_source_enum AS ENUM (
  'stripe', 'cash', 'bank_check', 'bank_transfer', 'card', 'paypal', 'other'
);
```

---

## Use Cases

### CreateReservationUseCase

Crée une réservation avec calcul automatique du prix.

**Input** :
- `travelId`, `travelPackageId`, `airportDepartureId`
- `userId`
- `rooms[]` avec composition (adultes, enfants, bébés)

**Process** :
1. Valide l'existence du voyage, package, aéroport, utilisateur
2. Calcule le subtotal selon la grille tarifaire
3. Crée la réservation en `PENDING_PAYMENT_METHOD`
4. Crée les passagers associés

---

### CancelTravelReservationUseCase

Annule une réservation avec gestion complète des remboursements.

Voir section [Système d'annulation](#système-dannulation).

---

## Patterns architecturaux

### Clean Architecture

```
domain/           → Entités, enums, interfaces (pur, sans dépendances)
application/      → Use cases (orchestration, règles métier)
adapters/         → Implémentations repositories, serializers
infrastructure/   → Services externes (Stripe)
entrypoints/      → Routes API, handlers HTTP
```

### Patterns utilisés

- **Repository Pattern** : Abstraction accès données
- **Factory Pattern** : `StripeServiceFactory` pour instances Stripe
- **Serializer Pattern** : Transformation données pour HTTP
- **Helper Functions** : Logique métier extraite (calcul, analyse, traitement)

---

## Notes d'implémentation

### Idempotence

- Création PaymentIntent supporte `updateId` pour MAJ idempotente
- Annulation one-shot (empêche ré-exécution)
- Capture par paiement (retry individuel possible)

### Gestion d'erreurs

- `AppError` avec codes pour erreurs métier
- Handlers `onError()` dans les routes
- Échecs Stripe trackés mais ne bloquent pas l'annulation

### Sécurité des transactions

- Mode simulation pour preview avant exécution
- Calculs financiers séparés des opérations de paiement
- Records de dette créés en fallback pour montants non résolus

---

## Références

- **Entités** : `backend/src/modules/isra/domain/entities/travelReservation/`
- **Use Cases** : `backend/src/modules/isra/application/useCases/`
- **Routes** : `backend/src/entrypoints/api/routes/isra/`
- **Migration** : `backend/src/infrastructure/database/migrations/1764352777454-IsraPaymentUpdateEnrich.ts`

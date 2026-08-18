# Backend

## Architecture Overview

This folder contains the backend code for our application. The architecture is organized to separate concerns and follow the principles of clean architecture.

![Snowpact architecture](clean-architecture-schema.jpg)

### Directory Structure

```bash
src/
├── application                    # Core business logic
│   ├── errors                  # Domain-specific error definitions
│   ├── services                # Business services (reusable logic)
│   └── useCases                # Use cases (specific application logic)
├── domain                    # Core business logic
│   ├── entities                # Domain entities and value objects
│   └── interfaces             # Interfaces and adapters
├── entrypoints             # Application entry points
│   ├── api                     # API and routes
│   └── ...                     # ... can be jobs, queues consumer, cli...
├── adapters                # Adapters interface adapter to interact with external services
│   ├── repositories            # Repositories for data persistence
│   ├── logger                  # Logging service
│   ├── cache                   # Cache database
│   ├── pdfSender               # PDF generation service
│   └── helpers                 # Helpers for adapters and entrypoints
│      ├── database                 # Helpers for adapters and entrypoints
│      ├── mailer                  # Email sending service
│      └── ...                     # Can be other services
├── infrastructure           # External service implementations
│   ├── database                # Database connections and migrations
│   ├── googleCloudStorage      # Google Cloud Storage integration
│   ├── googlePlaces            # Google Places API integration
│   ├── reactPdf                # PDF generation with @react-pdf/renderer
│   ├── stripe                  # Stripe payment integration
│   └── queue                   # Queue management
├── configuration          # Everything that wires the application, configuration
│   ├── di                      # Dependency injection setup
│   ├── tests                   # Test helpers and configuration
│   └── utils                   # Configuration utilities
└── utils                   # Utility tools and functions
```

## Installation et Développement

### Prérequis
- Node.js >= 20
- pnpm (gestionnaire de paquets utilisé)
- PostgreSQL

### Installation
```bash
# Installer les dépendances
pnpm install

```

### Scripts de développement
```bash
# Développement
pnpm dev                    # Démarrer le serveur de développement
pnpm dev:queue             # Démarrer le consumer de queue

# Build et production
pnpm build                 # Build de production
pnpm start                 # Démarrer en production
pnpm start:queue           # Démarrer le consumer en production

# Tests
pnpm test                  # Tous les tests
pnpm test:unit             # Tests unitaires
pnpm test:integration      # Tests d'intégration
pnpm test:unit:coverage    # Tests unitaires avec couverture

# Base de données
pnpm migration:generate    # Générer une migration
pnpm migration:run         # Exécuter les migrations
pnpm migration:revert      # Annuler la dernière migration
pnpm fixtures:load         # Charger les fixtures
```

## Fonctionnalités Récentes

### Génération de PDFs
Le backend inclut maintenant un système complet de génération de PDFs :

- **Infrastructure** : `reactPdf` utilisant @react-pdf/renderer
- **Adaptateur** : `PdfSender` avec composants React PDF
- **Use Case** : `GenerateTaxReceiptUseCase` pour les reçus fiscaux
- **API Endpoint** : `POST /api/admin/donation/generate-tax-receipt`

#### Exemple d'utilisation
```typescript
// Via l'API
POST /api/admin/donation/generate-tax-receipt
{
  "donorName": "John Doe",
  "donorEmail": "john@example.com",
  "amount": 100.50,
  "currency": "EUR",
  "donationDate": "2024-01-15T10:00:00Z",
  "receiptNumber": "REC-2024-001",
  "organizationName": "Feedboost",
  "organizationAddress": "123 Rue de la Paix, 75001 Paris",
  "organizationTaxId": "12345678901234"
}
```

## Règles de l'architecture

Voire [ARCHITECTURE.md](./ARCHITECTURE.md).

## API Naming Convention

### Route and URL naming

For API routes and URLs, we use the following conventions:

| Description            | Route Name                 | URL Path                       |
| ---------------------- | -------------------------- | ------------------------------ |
| Login request          | `authLogin`                | `/auth/login`                  |
| Signup request         | `authSignup`               | `/auth/signup`                 |
| Password reset request | `authPasswordResetRequest` | `/auth/password-reset-request` |
| Update profile         | `userUpdateProfile`        | `/user/update-profile`         |
| Delete product         | `productDelete`            | `/product/delete`              |
| Get user profile       | `userGetProfile`           | `/user/profile`                |
| Create product         | `productCreate`            | `/product/create`              |
| List orders            | `orderList`                | `/order/list`                  |
| Update settings        | `settingsUpdate`           | `/settings/update`             |
| Get user by id         | `userGetById`              | `/user/{id}`                   |
| Get all users          | `userGetAll`               | `/user/`                       |

Route naming convention: `<business><actions (2-3 words)>`, in **camelCase**
URL path convention: `/<business>/<action>` in **kebab-case**

### Route authorization groups

Routes are prefixed with one of the following authorization levels:

- `admin`: Only accessible by administrators
- `internal`: For internal system use only (auth withapi key, webhooks, ...)
- `protected`: Requires user authentication
- `public`: Accessible without authentication

## Dépendances Principales

- **Hono** : Framework web léger et rapide
- **InversifyJS** : Injection de dépendances
- **TypeORM** : ORM pour PostgreSQL
- **@react-pdf/renderer** : Génération de PDFs
- **Stripe** : Intégration paiements
- **Google Cloud Storage** : Stockage de fichiers
- **Google Places** : API de géolocalisation

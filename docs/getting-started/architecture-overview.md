# Architecture Overview - Feedboost

Vue d'ensemble de l'architecture du projet Feedboost - Plateforme de dons et gestion de voyages.

## Structure du Projet

Feedboost est un **monorepo pnpm** contenant plusieurs applications :

```
feedboost/
├── backend/                 # API Node.js (Hono + Clean Architecture)
├── webapp-ahi/              # Frontend Next.js - Donations AHI
├── webapp-isra/      # Frontend Next.js - Voyages religieux
├── back-office/             # Admin React (Vite + TanStack)
├── packages/sdk/            # SDK TypeScript auto-généré (OpenAPI)
└── generator/               # [DEPRECATED] Générateur CRUD
```

## Stack Technique

### Backend
- **Framework** : Hono (fast web framework)
- **Architecture** : Clean Architecture avec modules isolés
- **Injection de dépendances** : InversifyJS
- **Base de données** : PostgreSQL + TypeORM
- **Validation** : Zod schemas
- **Queue** : pg-boss (job queue)
- **PDF** : @react-pdf/renderer
- **Tests** : Vitest + Testcontainers

### Frontend (webapp-ahi, webapp-isra)
- **Framework** : Next.js 15 (Pages Router)
- **Data fetching** : TanStack Query (React Query)
- **I18n** : next-i18next (FR/TR)
- **Styling** : Tailwind CSS
- **Validation** : Zod + SDK auto-généré
- **Paiements** : Stripe

### Back-office
- **Framework** : React 19 + Vite
- **Data** : TanStack Table + TanStack Query
- **Router** : React Router
- **Composants** : shadcn/ui
- **Éditeur** : Tiptap (rich text)

## Architecture Backend - Clean Architecture

Le backend suit une **architecture modulaire** basée sur Clean Architecture :

```
backend/src/
├── modules/                 # Code métier modulaire
│   ├── ahi/                # Module AHI (campagnes & donations)
│   ├── isra/               # Module ISRA (voyages & réservations)
│   └── shared/             # Module Shared (auth, blog, médias)
│
├── infrastructure/          # Services techniques partagés
│   ├── database/           # TypeORM, migrations, schemas
│   ├── stripe/             # Intégration Stripe
│   ├── queue/              # pg-boss queue
│   └── reactPdf/           # PDF generation (@react-pdf/renderer)
│
├── entrypoints/            # Points d'entrée
│   ├── api/               # Routes HTTP (Hono)
│   ├── queueConsumer/     # Workers queue
│   └── scripts/           # Scripts admin
│
└── configuration/          # Configuration & DI
    └── di/                # Conteneurs InversifyJS
```

### Clean Architecture par Module

Chaque module (ahi, isra, shared) suit la même structure :

```
module/
├── domain/                 # Couche la plus interne
│   ├── entities/          # Entités métier
│   └── interfaces/        # Contrats (repositories, services)
│
├── application/           # Orchestration métier
│   └── useCases/         # Cas d'usage
│
└── adapters/             # Implémentation des interfaces
    ├── repositories/     # Accès données
    └── services/         # Services métier
```

**Règles de dépendances** :
- Domain ne dépend de rien
- Application dépend uniquement de Domain
- Adapters implémente les interfaces de Domain
- Infrastructure et Entrypoints dépendent de tout

👉 Détails complets : [docs/backend/architecture.md](../backend/architecture.md)

## Architecture Modulaire

### Modules Métier

**Module AHI** (Donations)
- Entités : Campaign, Donation, CampaignExtraInputs
- Features : Campagnes de dons, paiements Stripe, reçus fiscaux PDF

**Module ISRA** (Voyages)
- Entités : Travel, TravelPackage, TravelReservation, Passenger
- Features : Voyages religieux, réservations, gestion passagers

**Module Shared** (Commun)
- Entités : User, Blogpost, Media, Contact, Editorial
- Features : Authentification JWT, blog, gestion médias

### Isolation et Sécurité

- **Schémas PostgreSQL séparés** : `ahi`, `isravoyages`, `public`
- **Permissions granulaires** : Contrôle d'accès par module via middleware
- **Zéro dépendance circulaire** : AHI et ISRA complètement isolés

👉 Détails : [docs/backend/modules.md](../backend/modules.md)

## Workflow d'Intégration API

```
┌─────────────┐
│   Backend   │  1. Développeur crée route Hono + schema Zod
│   (Hono)    │
└──────┬──────┘
       │
       │ 2. pnpm generate-sdk
       │
       ▼
┌──────────────┐
│ openapi.json │  3. Génération automatique via Hono + Zod
└──────┬───────┘
       │
       │ 4. Orval lit openapi.json
       │
       ▼
┌──────────────┐
│ packages/sdk │  5. SDK TypeScript généré avec types + hooks
└──────┬───────┘
       │
       │ 6. Import dans frontends
       │
       ▼
┌──────────────┐
│  Frontends   │  7. Utilisation avec React Query + types
│ (Next.js)    │
└──────────────┘
```

👉 Détails : [docs/guides/api-integration.md](../guides/api-integration.md)

## Environnements

### Développement Local
- **Backend** : http://localhost:8080
- **Webapp AHI** : http://localhost:3000
- **Back-office** : http://localhost:3001
- **Adminer** : http://localhost:8089

### Staging (Auto-deploy sur `develop`)
- **GCP Project** : `feedboost-staging` (691132300747)
- **Cloud Run** : `feedboost`
- **Cloud SQL** : `feedboost-staging`
- **URL** : https://feedboost-[hash]-ew.a.run.app

### Production (Manuel via tag)
- **GCP Project** : `feedboost`
- **Cloud Run** : `feedboost`
- **Cloud SQL** : `feedboost`
- **URL** : Production URL (à configurer)

👉 CI/CD : [docs/deployment/cicd-usage.md](../deployment/cicd-usage.md)

## Git Workflow

```
main            # Production
  └─ develop    # Staging (auto-deploy)
       ├─ feature/user-auth
       ├─ feature/travel-booking
       └─ hotfix/critical-bug
```

**Stratégie** :
- Feature branches → PR vers `develop`
- Merge dans `develop` → Auto-deploy staging
- Tag sur `main` → Deploy production manuel

## Système de Permissions

**Deux niveaux de contrôle** :
1. **Admin** : `user.admin = true` (accès routes `/admin`)
2. **Module** : `user.permissions[]` contient `'ahi'` ou `'isra'`

**Exemple** :
```typescript
// Admin avec permission AHI uniquement
{
  admin: true,
  permissions: ['ahi']
}
// ✅ Accès routes /api/ahi/admin/*
// ❌ Refus routes /api/isra/admin/*
```

## Prochaines Étapes

Pour approfondir :

1. **Backend** → [docs/backend/architecture.md](../backend/architecture.md)
2. **Frontend** → [docs/frontend/architecture.md](../frontend/architecture.md)
3. **Développement** → [docs/getting-started/development-workflow.md](./development-workflow.md)
4. **Tests** → [docs/guides/testing.md](../guides/testing.md)
5. **Déploiement** → [docs/deployment/](../deployment/)

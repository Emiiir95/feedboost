# Feedboost - Documentation

Documentation complète du projet Feedboost - Plateforme de dons et gestion de voyages religieux.

## 📚 Navigation par Section

### 🚀 Getting Started (Démarrage)

**Pour les nouveaux développeurs** - Commencez ici :

- **[Quick Start](./getting-started/quick-start.md)** - Installation et setup en 10 minutes
- **[Architecture Overview](./getting-started/architecture-overview.md)** - Vue d'ensemble du projet
- **[Development Workflow](./getting-started/development-workflow.md)** - Workflow de développement quotidien

### 🏗️ Backend

**Architecture Clean & Modules** :

- **[Clean Architecture Principles](./backend/architecture.md)** - Principes fondamentaux et couches
- **[Modular Architecture](./backend/modules.md)** - Système modulaire (AHI, ISRA, Shared)
- **[Development Guide](./backend/development-guide.md)** - Guide complet pour développer des features
- **[Refactoring History](./backend/refactoring-history.md)** - Historique de la migration modulaire

### 🎨 Frontend

**Applications Next.js & React** :

- **[Frontend Architecture](./frontend/architecture.md)** - Structure Atomic Design, i18n, styling
- **[API Integration](./frontend/api-integration.md)** - SDK auto-généré, React Query, SSR

### 🚀 Deployment & CI/CD

**Infrastructure GCP & GitHub Actions** :

- **[Quick Start CI/CD](./deployment/quick-start.md)** - Démarrage rapide CI/CD
- **[CI/CD Setup](./deployment/cicd-setup.md)** - Configuration complète GitHub Actions + GCP
- **[CI/CD Usage](./deployment/cicd-usage.md)** - Utilisation quotidienne des workflows
- **[GitHub Secrets](./deployment/github-secrets.md)** - Configuration des secrets
- **[Deployment Guide](./deployment/deployment-guide.md)** - Guide de déploiement complet

### 📖 Guides

**Guides pratiques spécifiques** :

- **[Testing Guide](./guides/testing.md)** - Stratégie de tests (unit, intégration, E2E)
- **[API Reference](./guides/api-reference.md)** - Documentation des endpoints API

---

## 🎯 Navigation par Cas d'Usage

### Je débute sur le projet

1. ✅ **Setup environnement** → [Quick Start](./getting-started/quick-start.md)
2. 📖 **Comprendre l'architecture** → [Architecture Overview](./getting-started/architecture-overview.md)
3. 💻 **Workflow quotidien** → [Development Workflow](./getting-started/development-workflow.md)

### Je veux développer une feature backend

1. 📚 **Principes Clean Architecture** → [Backend Architecture](./backend/architecture.md)
2. 🏗️ **Comprendre les modules** → [Modular Architecture](./backend/modules.md)
3. 💡 **Guide pratique** → [Development Guide](./backend/development-guide.md)
4. 🔌 **Tester l'API** → [API Reference](./guides/api-reference.md)

### Je veux développer une feature frontend

1. 🎨 **Architecture frontend** → [Frontend Architecture](./frontend/architecture.md)
2. 🔌 **Intégration API** → [API Integration](./frontend/api-integration.md)
3. 🧪 **Tester** → [Testing Guide](./guides/testing.md)

### Je veux déployer

1. 🚀 **Quick start** → [CI/CD Quick Start](./deployment/quick-start.md)
2. ⚙️ **Configuration** → [CI/CD Setup](./deployment/cicd-setup.md)
3. 📋 **Usage quotidien** → [CI/CD Usage](./deployment/cicd-usage.md)

### Je veux comprendre les tests

1. 🧪 **Stratégie de tests** → [Testing Guide](./guides/testing.md)
2. 🏗️ **Tests backend** → [Backend Development Guide](./backend/development-guide.md)

---

## 🛠️ Commandes Rapides

```bash
# Setup initial
pnpm install
pnpm start:database
pnpm migration:run
pnpm generate-sdk

# Development
pnpm dev:be                # Backend API
pnpm dev:wa-ahi            # Frontend AHI
pnpm dev:bo                # Back-office

# Testing
pnpm test:be               # All backend tests
pnpm test:be:unit          # Unit tests
pnpm test:be:integration   # Integration tests

# Build & Deploy
pnpm build:be              # Build backend
pnpm generate-sdk          # Regenerate SDK
git push origin develop    # Auto-deploy staging
```

---

## 🏗️ Architecture Résumée

### Monorepo pnpm Workspace

```
feedboost/
├── backend/                 # API Hono + Clean Architecture
│   ├── modules/
│   │   ├── ahi/            # Donations & Campaigns
│   │   ├── isra/           # Voyages & Reservations
│   │   └── shared/         # Auth, Blog, Media
│   ├── infrastructure/      # DB, Stripe, Queue, PDF
│   └── entrypoints/        # API routes, workers
│
├── webapp-ahi/             # Next.js 15 - Frontend donations
├── webapp-isra/     # Next.js 15 - Frontend voyages
├── back-office/            # React 19 + Vite - Admin
└── packages/sdk/           # SDK auto-généré (OpenAPI)
```

### Stack Technique

**Backend**:
- Hono, InversifyJS, TypeORM, PostgreSQL
- @react-pdf/renderer (PDF), pg-boss (Queue), Stripe
- Vitest + Testcontainers

**Frontend**:
- Next.js 15, TanStack Query, Tailwind CSS
- next-i18next (FR/TR), Zod validation

**Infrastructure**:
- GCP Cloud Run + Cloud SQL
- GitHub Actions (CI/CD)
- Secret Manager (GCP)

---

## 📋 Documentation Externe

- **CLAUDE.md** - Instructions optimisées pour Claude Code AI (racine projet)
- **README.md** - Introduction générale du projet (racine projet)
- **Bruno Collection** - Tests API manuels (`backend/apiDoc/`)
- **OpenAPI Spec** - Auto-généré (`backend/src/entrypoints/api/openApi/openapi.json`)

---

## 🔄 Mise à Jour

Cette documentation est maintenue activement. Dernière révision : **Octobre 2025**

**Contribution** :
- Pour modifier la documentation, créer une PR avec les changements
- Maintenir les références croisées à jour
- Vérifier que les exemples de code fonctionnent

---

**Pour toute question, consultez d'abord cette documentation. Pour des détails spécifiques, suivez les liens vers les guides appropriés.**

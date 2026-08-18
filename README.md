# PROJECT - PROJECT

// TODO Description de votre projet

## 🚀 Quick Start

### Prérequis

- Docker (pour PostgreSQL)
- Node.js ≥24.0.0
- pnpm 10.X.X : `npm install -g pnpm`

### Installation Rapide

```bash
# 1. Installer les dépendances
pnpm install

# 2. Lancer l'infrastructure
pnpm start:database          # PostgreSQL + Adminer (http://localhost:8089)

# 3. Initialiser la base de données
pnpm migration:run           # Migrations
pnpm fixtures:load           # Données de test (optionnel) Mot de passe : admin@mail.com / Passwpord0123!

# 4. Générer le SDK
pnpm generate-sdk            # OpenAPI → SDK TypeScript
pnpm script:bruno            # (Optionnel) Pour régénérer le bruno si besoin

# 5. Démarrer les serveurs
pnpm dev:be                  # Backend API (http://localhost:8080)
pnpm dev:wa                  # Frontend (http://localhost:3000)
pnpm dev:bo                  # Back-office (http://localhost:3001)

# Optional - Synchroniser lefthook pour avoir la sécurité
npx lefthook install
```

### Vérification

```bash
# Tester le backend
curl http://localhost:8080/health

# Lancer les tests
pnpm test:be
```

## 📁 Structure du Projet

```
feedboost/
├── backend/                 # API Hono + Clean Architecture
├── webapp/                  # (Optionnel) Next.js 15 - Frontend
├── back-office/             # React 19 + Vite - Admin
├── packages/sdk/            # SDK TypeScript auto-généré
└── docs/                    # 📚 Documentation complète
```

## 📚 Documentation

**Documentation complète** : [docs/README.md](./docs/README.md)

**Guides rapides** :
- 🚀 [Quick Start](./docs/getting-started/quick-start.md) - Setup détaillé
- 🏗️ [Architecture Overview](./docs/getting-started/architecture-overview.md) - Vue d'ensemble
- 💻 [Development Workflow](./docs/getting-started/development-workflow.md) - Workflow quotidien

**Documentation technique** :
- 🏗️ [Backend Architecture](./docs/backend/architecture.md) - Clean Architecture
- 🏗️ [Modular System](./docs/backend/modules.md) - Modules (OPTIONAL)
- 💡 [Development Guide](./docs/backend/development-guide.md) - Guide développement
- 🎨 [Frontend Architecture](./docs/frontend/architecture.md) - Next.js & React
- 🔌 [API Integration](./docs/frontend/api-integration.md) - SDK & React Query

**Guides pratiques** :
- 🧪 [Testing Guide](./docs/guides/testing.md) - Tests unitaires & intégration
- 📖 [API Reference](./docs/guides/api-reference.md) - Documentation API
- 🚀 [CI/CD Usage](./docs/deployment/cicd-usage.md) - Déploiement

## 🛠️ Stack Technique

**Backend** : Hono, InversifyJS, TypeORM, PostgreSQL, @react-pdf/renderer (PDF), pg-boss (Queue), Stripe

**Frontend** : Next.js 15, TanStack Query, Tailwind CSS, next-i18next (FR/TR), Zod

**Infrastructure** : GCP Cloud Run + Cloud SQL, GitHub Actions (CI/CD)

## 🌿 Git Workflow

- **main** → Production
- **develop** → Staging (auto-deploy)
- **feature/*** → Feature branches

```bash
git checkout develop
git pull origin develop
git checkout -b feature/ma-fonctionnalite
# ... développement ...
git push origin feature/ma-fonctionnalite
# Créer une Pull Request vers develop
```

## 🧪 Tests

```bash
pnpm test                    # Tous les tests
pnpm test:be                 # Tests backend
pnpm test:be:unit            # Tests unitaires
pnpm test:be:integration     # Tests d'intégration
```

## 🔧 Outils de Développement

- **Adminer** (DB UI) : http://localhost:8089
- **Bruno** (API testing) : Collection dans `backend/apiDoc/`

## 📋 Commandes Principales

```bash
# Database
pnpm migration:generate src/infrastructure/database/migrations/NAME
pnpm migration:revert        # Annuler dernière migration

# SDK
pnpm generate-sdk            # Regénérer après modification API

# Build
pnpm build:be                # Build backend
pnpm build:wa-ahi            # Build frontend
```

### Création d'un Endpoint API

Le backend suit **Clean Architecture**.

**Ajouter un endpoint** :
1. Interface + test use case dans `modules/{module}/application/useCases/{action}/`
2. Use case qui utilise les repositories (logique métier pure, pas d'auth)
3. Schema Zod dans `entrypoints/api/routes/{module}/{scope}/{action}/schema.ts`
4. Route + handler dans `entrypoints/api/routes/{module}/{scope}/{action}/index.ts`
5. Enregistrer dans le router avec `authorizationMiddleware` + `moduleAccessMiddleware`
6. DI container (types + binding)
7. `pnpm generate-sdk`

**Scopes** : `admin` (auth + module), `protected` (auth), `public` (aucun)

Détails : `.claude/backend/endpoints.md`

### Emails (Postmark)

Le backend envoie des emails via **Postmark** avec templates HTML (layouts + contenus).

**Ajouter un nouvel email** :
1. Template HTML dans `email-templates/templates/{marque}-{nom}-content.html`
2. Interface dans `modules/{module}/domain/interfaces/mailSender.interface.ts`
3. Méthode dans `modules/{module}/adapters/mailSender/mailSender.ts`
4. Use case qui appelle `mailSender.sendXxxEmail()`

**Structure** :
```
Use Case → MailSender → TemplateMailer → Postmark API
```

**Marques** : `ahi` (bleu), `isravoyages` (vert), `feedboost` (rouge) - chacune a son layout.

Variables : `{{ variable }}` (texte) ou `{{{ variable }}}` (HTML).

### Génération de PDF (@react-pdf/renderer)

Le backend génère des PDF (factures, reçus fiscaux) via **@react-pdf/renderer** avec des composants React.

**Ajouter un nouveau PDF** :
1. Composant React PDF dans `infrastructure/reactPdf/components/`
2. Interface dans `modules/{module}/domain/interfaces/pdfSender.interface.ts`
3. Méthode dans `modules/{module}/adapters/pdfGenerator/pdfSender.ts`
4. Use case qui appelle `pdfGenerator.generateX()` → `reactPdfRenderer.renderToBuffer()`

**Structure** :
```
Use Case → PdfSender → ReactPdfRenderer (composants React) → Buffer
```

### 🗂️ Développement avec les Queues

Le backend utilise **PgBoss** (PostgreSQL-based job queue) pour les tâches asynchrones (génération PDF, emails...).

```bash
pnpm dev:be-queue-consumer           # Consumer (traite les jobs)
```

**Dashboard** : http://localhost:8080/api/super-admin/pgboss/dashboard (intégré au backend)

**Tester une queue** : Pour tester une queue vous pouvez appeler l'endpoint http://localhost:8080/api/super-admin/queue/spawn
Spawn un job TEST_QUEUE (local) :
```bash
  curl -X POST http://localhost:8080/api/super-admin/queue/spawn/test-queue \
    -H "Authorization: Basic $(echo -n 'admin:test-password' | base64)" \
    -H "Content-Type: application/json" \
    -d '{"data": {"message": "Hello from curl"}}'
```

**Ajouter une queue** :
1. Enum dans `shared/domain/enums/queues.enum.ts`
2. Interface dans `shared/domain/interfaces/queueSender.interface.ts`
3. Méthode dans `shared/adapters/queueSender/queueSender.ts`
4. Worker dans `entrypoints/queueConsumer/workers/{name}/`
5. Enregistrer dans `workers/index.ts`

Détails : `.claude/backend/queues.md`

## Support

- **Documentation complète** : [docs/README.md](./docs/README.md)
- **CLAUDE.md** : Instructions pour Claude Code AI
- **Issues GitHub** : Pour rapporter des bugs ou demandes de features

---

**Pour plus de détails, consultez la [documentation complète](./docs/README.md).**

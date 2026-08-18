# Guide de Workflow de Développement - Feedboost

Ce guide documente les workflows quotidiens, les outils et les bonnes pratiques pour le développement du projet Feedboost.

## 🚀 Setup Initial du Projet

### Prérequis Système
- **Node.js** ≥20.0.0
- **pnpm** v8.10.2+ (`npm install -g pnpm`)
- **Docker** et Docker Compose
- **Bruno** pour les tests API ([usebruno.com](https://usebruno.com))
- **Git** avec configuration SSH

### Installation Complète

```bash
# Clone du projet
git clone git@github.com:org/feedboost.git
cd feedboost

# Installation des dépendances
pnpm install

# Setup de l'infrastructure locale
pnpm start:database          # PostgreSQL + Adminer + Redis
pnpm migration:run           # Migrations initiales
pnpm fixtures:load           # Données de test (optionnel)

# Génération du SDK
pnpm generate-sdk            # OpenAPI → SDK TypeScript

# Vérification du setup
pnpm test:be                 # Tests backend
pnpm typecheck               # Vérification types
pnpm lint                    # Code quality
```

## 📅 Workflow Quotidien

### 1. Démarrage de Journée

```bash
# Pull des dernières modifications
git pull origin main

# Update dépendances si nécessaire
pnpm install

# Start infrastructure locale
pnpm start:database

# Start services de développement
pnpm dev:be                  # Terminal 1: Backend API
pnpm dev:bo                  # Terminal 2: Back-office
pnpm dev:wa-ahi             # Terminal 3: WebApp AHI
```

### 2. Développement Feature

```bash
# Création branche feature
git checkout -b feature/user-authentication

# Développement avec hot-reload actif
# Les serveurs de dev redémarrent automatiquement

# Tests en continu
pnpm test:be -- --watch      # Tests unitaires en mode watch
pnpm test:be:integration     # Tests d'intégration

# Vérification qualité
pnpm lint                    # ESLint
pnpm typecheck              # TypeScript
```

### 3. Intégration et Tests

```bash
# Génération SDK après modification API
pnpm generate-sdk

# Tests complets
pnpm test                    # Tous les tests
pnpm test:be:unit           # Tests unitaires uniquement
pnpm test:be:integration    # Tests d'intégration uniquement

# Build de vérification
pnpm build:be
pnpm build:bo
pnpm build:wa-ahi
```

### 4. Commit et Push

```bash
# Commit avec message descriptif
git add .
git commit -m "feat(auth): implement JWT authentication with refresh tokens"

# Push branche
git push origin feature/user-authentication

# Création Pull Request (via GitHub CLI ou interface)
gh pr create --title "Implement JWT Authentication" --body "..."
```

## 🛠️ Outils de Développement

### 1. Bruno - Tests API

**Location**: `apiDoc/` (collection Bruno)

```bash
# Lancement Bruno
bruno apiDoc/

# Ou via interface graphique Bruno
# File > Open Collection > apiDoc/
```

**Organisation des Tests**:
- `Public APIs` : APIs publiques (campagnes, donations, etc.)
- `Admin APIs` : APIs d'administration (auth requise)
- `Webhooks` : Tests de webhooks (Stripe, etc.)

**Variables d'Environnement Bruno**:
```javascript
// Environnement Local
{
  "baseUrl": "http://localhost:8080/api",
  "adminToken": "eyJ0eXAiOiJKV1Q..."
}

// Environnement Staging
{
  "baseUrl": "https://staging-api.feedboost.com/api",
  "adminToken": "{{process.env.STAGING_TOKEN}}"
}
```

### 2. Adminer - Administration Base de Données

**Accès**: http://localhost:8089
- **Server**: postgres
- **Username**: postgres
- **Password**: pass
- **Database**: postgres

**Utilisation**:
- Visualisation des tables et relations
- Exécution de requêtes SQL personnalisées
- Monitoring des migrations
- Debug des données de test

### 3. Metabase - Analytics (Optionnel)

**Accès**: http://localhost:8088
- Interface d'analyse des données
- Tableaux de bord personnalisés
- Requêtes SQL avancées

## 🏗️ Patterns de Développement

### 1. Backend - Clean Architecture

**Workflow pour nouvelle fonctionnalité** :
```bash
# 1. Interface Domain
touch backend/src/domain/interfaces/user.interface.ts

# 2. Use Case
mkdir -p backend/src/application/useCases/user/createUser
touch backend/src/application/useCases/user/createUser/createUser.useCase.ts

# 3. Infrastructure (si externe)
mkdir -p backend/src/infrastructure/email
touch backend/src/infrastructure/email/mailjet.infrastructure.ts

# 4. Adapter
mkdir -p backend/src/adapters/email
touch backend/src/adapters/email/email.adapter.ts

# 5. DI Configuration
# Ajouter dans backend/src/configuration/di/

# 6. Entrypoint API
mkdir -p backend/src/entrypoints/api/routes/admin/userCreate
touch backend/src/entrypoints/api/routes/admin/userCreate/index.ts
touch backend/src/entrypoints/api/routes/admin/userCreate/schema.ts
```

### 2. Frontend - Feature-First

**Structure recommandée** :
```bash
# Feature complète
webapp-ahi/src/
├── components/
│   └── organisms/UserProfile/     # Composant principal
├── pages/
│   └── profile/                   # Pages liées
├── api/
│   └── hooks/useUserApi.ts       # Hooks spécifiques
└── utils/
    └── userHelpers.ts            # Utilitaires métier
```

### 3. Tests - Pyramid Testing

```bash
# Tests unitaires (nombreux, rapides)
backend/src/domain/entities/user/tests/user.test.ts
backend/src/application/useCases/user/createUser/createUser.test.ts

# Tests d'intégration (moins nombreux, plus lents)
backend/src/adapters/repositories/userRepository/user.repository.test.ts
backend/src/entrypoints/api/routes/admin/userCreate/userCreate.integration.test.ts

# Tests E2E (peu nombreux, lents)
# À venir avec Playwright
```

## 🔄 Git Workflow

### Stratégie de Branches

```
main
├── develop                    # Integration branch
├── feature/user-auth         # Feature branches
├── hotfix/critical-bug       # Hotfixes production
└── release/v1.2.0           # Release branches
```

### Convention de Commits

```bash
# Types
feat:     nouvelle fonctionnalité
fix:      correction de bug
docs:     documentation
style:    formatage, lint
refactor: refactoring sans changement fonctionnel
test:     ajout/modification tests
chore:    tâches de maintenance

# Exemples
feat(auth): add JWT refresh token mechanism
fix(campaign): resolve donation amount validation
docs(api): update authentication endpoints documentation
```

### Code Review Process

```bash
# Avant création PR
pnpm test
pnpm lint
pnpm typecheck
pnpm build:be

# Checklist PR
- [ ] Tests passent
- [ ] Documentation mise à jour
- [ ] Schema API généré (si modification backend)
- [ ] Migration créée (si modification DB)
- [ ] Variables d'environnement documentées
```

## 📊 Monitoring et Debug

### 1. Logs de Développement

```bash
# Logs backend avec Pino
tail -f backend/logs/app.log | pnpm dlx pino-pretty

# Debug spécifique
DEBUG=app:* pnpm dev:be

# Logs Docker Compose
docker-compose logs -f postgres
```

### 2. Debugging Backend

```typescript
// Configuration VS Code - launch.json
{
  "name": "Debug Backend",
  "type": "node",
  "request": "launch",
  "program": "backend/src/entrypoints/api/index.ts",
  "runtimeArgs": ["-r", "ts-node/register"],
  "env": {
    "NODE_ENV": "development"
  }
}
```

### 3. Performance Monitoring

```bash
# Build analysis
ANALYZE=true pnpm build:be

# Memory usage
node --inspect backend/dist/entrypoints/api/index.js

# Database query debugging
# Set LOG_QUERIES=true dans .env
```

## 🧪 Stratégies de Test

### 1. Tests Unitaires Rapides

```bash
# Mode watch pour développement
pnpm test:be:unit -- --watch

# Tests spécifiques
pnpm test:be:unit -- user.test.ts

# Coverage
pnpm test:be:unit:coverage
open coverage/index.html
```

### 2. Tests d'Intégration

```bash
# Avec containers PostgreSQL
pnpm test:be:integration

# Debug tests d'intégration
pnpm test:be:integration -- --reporter=verbose
```

### 3. Tests API avec Bruno

```bash
# Collection complète
bruno run apiDoc/ --env local

# Tests spécifiques
bruno run apiDoc/Public\ APIs/ --env local
```

## 🏃‍♂️ Scripts Utilitaires

### 1. Scripts de Productivité

```bash
# Reset complet environnement
pnpm clean && pnpm install && pnpm start:database && pnpm migration:run

# Setup nouveau développeur
pnpm install && pnpm start:database && pnpm migration:run && pnpm fixtures:load

# Backup données de développement
pnpm be-local run fixtures:load  # Rechargement des fixtures
```

### 2. Makefile Commands

```bash
# Commandes Makefile disponibles
make init                     # Installation complète (pull images)
make start-containers        # Démarre les containers de base
make start-back             # Démarre backend + containers
make start-front            # Démarre frontend (webapp-ahi)
make build-back             # Build backend
make build-front            # Build frontend
make migration-generate     # Génère migration (+ nom)
make help                   # Affiche l'aide complète
```

## 🎯 Bonnes Pratiques Équipe

### 1. **Communication**
- Daily standup à 9h00
- Code review obligatoire pour toute PR
- Documentation des décisions techniques

### 2. **Qualité Code**
- Pas de commit sans tests
- Lint fixing avant commit
- TypeScript strict mode
- Couverture ≥80% pour nouveau code

### 3. **Performance**
- Profiling des APIs critiques
- Monitoring des temps de réponse
- Optimisation des requêtes DB

### 4. **Sécurité**
- Review sécurité pour code sensible
- Secrets jamais en dur dans le code
- Validation systématique des inputs

### 5. **Documentation**
- README à jour pour chaque feature
- Documentation API automatique
- Changelog maintenu

Ce workflow assure une productivité optimale et une qualité constante du code Feedboost.
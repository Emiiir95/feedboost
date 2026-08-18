# Quick Start Guide - Feedboost

Guide rapide pour démarrer avec le projet Feedboost en moins de 10 minutes.

## Prérequis

- **Docker** et Docker Compose
- **pnpm** version 8.10.2+ (`npm install -g pnpm`)
- **Node.js** ≥20.0.0
- **Bruno** pour les tests API (optionnel) - [usebruno.com](https://www.usebruno.com/)

## Installation en 5 Étapes

### 1. Installer les dépendances

```bash
pnpm install
```

### 2. Démarrer l'infrastructure locale

```bash
pnpm start:database        # Lance PostgreSQL + Adminer
```

**Accès** :
- Adminer : http://localhost:8089 (serveur: postgres, user: postgres, pass: pass)

### 3. Initialiser la base de données

```bash
pnpm migration:run         # Migre la base de données
```

**Optionnel** - Charger des données de test :
```bash
pnpm fixtures:load         # Charge des données de développement
```

### 4. Générer le SDK

```bash
pnpm generate-sdk          # Génère OpenAPI spec + SDK TypeScript
```

### 5. Lancer les serveurs de développement

```bash
# Terminal 1 - Backend API
pnpm dev:be                # http://localhost:8080

# Terminal 2 - Frontend AHI (optionnel)
pnpm dev:wa-ahi            # http://localhost:3000

# Terminal 3 - Back-office (optionnel)
pnpm dev:bo                # http://localhost:3001
```

## Vérification de l'installation

### Tester le Backend

**Option 1 - avec curl :**
```bash
curl http://localhost:8080/health
# Devrait retourner: {"status":"ok"}
```

**Option 2 - avec Bruno :**
1. Télécharger [Bruno](https://www.usebruno.com/)
2. Ouvrir la collection `backend/apiDoc/`
3. Exécuter la requête "Health Check"

### Lancer les Tests

```bash
pnpm test:be               # Tests backend (unitaires + intégration)
```

## Prochaines Étapes

Une fois l'installation terminée :

1. **Comprendre l'architecture** → Lire [docs/backend/architecture.md](../backend/architecture.md)
2. **Développer une feature** → Suivre [docs/getting-started/development-workflow.md](./development-workflow.md)
3. **Explorer l'API** → Consulter [docs/guides/api-reference.md](../guides/api-reference.md)
4. **Tester** → Voir [docs/guides/testing.md](../guides/testing.md)

## Commandes Essentielles

```bash
# Database
pnpm migration:generate src/infrastructure/database/migrations/NOM_MIGRATION
pnpm migration:revert      # Annuler la dernière migration
pnpm migration:drop        # Supprimer toutes les tables (attention!)

# Tests
pnpm test                  # Tous les tests
pnpm test:be:unit          # Tests unitaires uniquement
pnpm test:be:integration   # Tests d'intégration uniquement

# Build
pnpm build:be              # Build backend pour production
pnpm build:wa-ahi          # Build webapp AHI
pnpm build:bo              # Build back-office

# SDK
pnpm generate-sdk          # Regénérer après modification API
```

## Dépannage

### Docker ne démarre pas

```bash
# Vérifier que Docker est lancé
docker ps

# Redémarrer les containers
pnpm start:database
```

### Erreur lors des migrations

```bash
# Vérifier la connexion à PostgreSQL
docker ps | grep postgres

# Vérifier les logs PostgreSQL
docker logs feedboost-postgres
```

### Port déjà utilisé

```bash
# Backend (8080)
lsof -ti:8080 | xargs kill -9

# Frontend (3000)
lsof -ti:3000 | xargs kill -9
```

## Support

- **Documentation complète** : [docs/README.md](../README.md)
- **Problèmes CI/CD** : [docs/deployment/](../deployment/)
- **Questions backend** : [docs/backend/](../backend/)

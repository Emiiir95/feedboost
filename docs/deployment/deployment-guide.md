# Guide de Déploiement - Feedboost Project

Ce guide documente les stratégies et processus de déploiement pour le projet Feedboost multi-services.

## 📊 Architecture de Déploiement

### Vue d'Ensemble

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   Database      │
│   (Next.js)     │    │   (Hono/Node)   │    │   (PostgreSQL)  │
│                 │    │                 │    │                 │
│ • webapp-ahi    │────│ • REST API      │────│ • Cloud SQL     │
│ • webapp-isra   │    │ • Queue Worker  │    │ • Redis Cache   │
│ • back-office   │    │ • Cron Jobs     │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Composants de Déploiement
- **Frontend** : Applications Next.js statiques ou SSR
- **Backend API** : Service Node.js avec Hono framework
- **Queue Consumer** : Worker pour tâches asynchrones (pg-boss)
- **Cron Jobs** : Tâches planifiées
- **Database** : PostgreSQL avec Cloud SQL
- **Cache** : Redis pour sessions et cache
- **File Storage** : Google Cloud Storage
- **Email** : Postmark

## 🐳 Containerisation Docker

### Dockerfile Multi-Stage

```dockerfile
# Construction des applications
FROM node:24 AS app-build
WORKDIR /app

# Installation pnpm et PM2
RUN npm install -g pnpm pm2

# Build de toutes les applications
COPY ./ ./
RUN pnpm install
RUN pnpm build:be        # Backend
RUN pnpm build:bo        # Back-office
RUN pnpm build:wa-ahi    # WebApp AHI

# Dépendances production uniquement
RUN pnpm install --only=production

# Installation services supplémentaires
RUN apt-get update && apt-get install -y \
    php8.2-fpm nginx chromium \
    && rm -rf /var/lib/apt/lists/*

# Configuration Nginx pour Cloud Run
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 8080
CMD ["bash", "./start.sh"]
```

### Configuration PM2

```javascript
// pm2Config/api-p2m.config.js
module.exports = {
  apps: [{
    name: 'api',
    script: './backend/dist/entrypoints/api/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: process.env.PORT || 8080
    },
    error_file: '/tmp/api-error.log',
    out_file: '/tmp/api-out.log',
    log_file: '/tmp/api-combined.log'
  }]
};
```

## 🚀 Environnements de Déploiement

### Développement Local

```bash
# Setup infrastructure locale
pnpm start:database      # PostgreSQL + Adminer

# Développement avec hot reload
pnpm dev:be             # Backend API
pnpm dev:bo             # Back-office
pnpm dev:wa-ahi         # WebApp AHI
```

**Services Docker Compose :**
- **postgres** : Base de données (port 5432)
- **adminer** : Interface DB (port 8089)
- **redis** : Cache (port 9003)
- **metabase** : Analytics (port 8088)

### Staging/Production

**Configuration Cloud Run :**
```yaml
apiVersion: serving.knative.dev/v1
kind: Service
metadata:
  name: feedboost-backend
spec:
  template:
    spec:
      containers:
      - image: gcr.io/PROJECT/feedboost-backend
        ports:
        - containerPort: 8080
        env:
        - name: NODE_ENV
          value: "production"
        - name: DB_SOCKET_PATH
          value: "/cloudsql/PROJECT:REGION:INSTANCE"
        resources:
          limits:
            memory: "2Gi"
            cpu: "1000m"
```

## 🗄️ Base de Données

### Migrations TypeORM

```bash
# Création migration
pnpm migration:generate src/infrastructure/database/migrations/AddUserTable

# Application migrations
pnpm migration:run       # Développement
pnpm be-prod run migration:run  # Production

# Rollback si nécessaire
pnpm migration:revert
```

### Stratégie de Migration Production

1. **Backup automatique** avant migration
2. **Migration en mode maintenance** si changements majeurs
3. **Rollback plan** documenté
4. **Tests de migration** sur staging identique

```typescript
// Configuration TypeORM production
export default {
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  // Configuration Cloud SQL
  extra: process.env.NODE_ENV === 'production' ? {
    socketPath: process.env.DB_SOCKET_PATH
  } : {},
  synchronize: false,         // Jamais en production
  migrationsRun: false,       // Manuel uniquement
  logging: process.env.NODE_ENV === 'development'
};
```

## 🔐 Variables d'Environnement

### Configuration par Environnement

```bash
# .env.development
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
REDIS_URL=redis://localhost:9003
MAIL_HOST=localhost
MAIL_PORT=1025

# .env.production
NODE_ENV=production
DB_SOCKET_PATH=/cloudsql/PROJECT:REGION:INSTANCE
REDIS_URL=redis://CLOUD_REDIS_IP:6379
MAILJET_API_KEY=xxx
MAILJET_SECRET_KEY=xxx
STRIPE_SECRET_KEY=sk_live_xxx
GOOGLE_CLOUD_STORAGE_BUCKET=feedboost-production-files
```

### Gestion Sécurisée

```bash
# Google Secret Manager (production)
gcloud secrets create DB_PASSWORD --data-file=-
gcloud secrets create STRIPE_SECRET_KEY --data-file=-
gcloud secrets create JWT_SECRET --data-file=-

# Accès depuis Cloud Run
gcloud run services add-iam-policy-binding feedboost-backend \
  --member=serviceAccount=backend-sa@PROJECT.iam.gserviceaccount.com \
  --role=roles/secretmanager.secretAccessor
```

## 🏗️ Scripts de Déploiement

### Script de Build Production

```bash
#!/bin/bash
# build.sh

set -e

echo "🏗️ Building Feedboost applications..."

# Clean previous builds
pnpm clean

# Install dependencies
pnpm install --frozen-lockfile

# Generate SDK from OpenAPI
pnpm generate-sdk

# Build applications
pnpm build:be
pnpm build:bo
pnpm build:wa-ahi

# Run tests before deployment
pnpm test:be
pnpm lint
pnpm typecheck

echo "✅ Build completed successfully"
```

### Script de Déploiement

```bash
#!/bin/bash
# deploy.sh

ENVIRONMENT=${1:-staging}
IMAGE_TAG=${2:-latest}

echo "🚀 Deploying to $ENVIRONMENT..."

# Build and push Docker image
docker build -t gcr.io/PROJECT/feedboost-backend:$IMAGE_TAG .
docker push gcr.io/PROJECT/feedboost-backend:$IMAGE_TAG

# Deploy to Cloud Run
gcloud run deploy feedboost-backend-$ENVIRONMENT \
  --image gcr.io/PROJECT/feedboost-backend:$IMAGE_TAG \
  --platform managed \
  --region europe-west1 \
  --allow-unauthenticated \
  --memory 2Gi \
  --cpu 1 \
  --set-env-vars NODE_ENV=$ENVIRONMENT

# Run database migrations
gcloud run jobs execute feedboost-migration-$ENVIRONMENT \
  --region europe-west1 \
  --wait

echo "✅ Deployment to $ENVIRONMENT completed"
```

## 📊 Monitoring et Logging

### Configuration Pino Logger

```typescript
// infrastructure/logger/pino.config.ts
const logger = pino({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  formatters: {
    level: (label) => ({ level: label }),
  },
  // Cloud Logging structured format
  ...(process.env.NODE_ENV === 'production' && {
    messageKey: 'message',
    timestamp: () => `,"timestamp":"${new Date().toISOString()}"`,
  }),
});
```

### Health Checks

```typescript
// entrypoints/api/routes/healthcheck.ts
import { jsonSuccessGetResponse } from '@/entrypoints/api/helpers/hono.helper';

export const healthcheckRoute = createRoute({
  method: 'get',
  path: '/healthcheck',
  responses: {
    200: jsonSuccessGetResponse(z.object({
      status: z.literal('ok'),
      timestamp: z.string(),
      services: z.object({
        database: z.enum(['ok', 'error']),
        redis: z.enum(['ok', 'error']),
        storage: z.enum(['ok', 'error'])
      })
    }))
  }
});

routeHandler.openapi(healthcheckRoute, async (c) => {
  const checks = await Promise.allSettled([
    checkDatabaseConnection(),
    checkRedisConnection(),
    checkStorageConnection()
  ]);

  const services = {
    database: checks[0].status === 'fulfilled' ? 'ok' : 'error',
    redis: checks[1].status === 'fulfilled' ? 'ok' : 'error',
    storage: checks[2].status === 'fulfilled' ? 'ok' : 'error'
  };

  const isHealthy = Object.values(services).every(status => status === 'ok');

  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services
  }, isHealthy ? 200 : 503);
});
```

### Métriques et Alertes

```bash
# Configuration Google Cloud Monitoring
gcloud alpha monitoring policies create \
  --policy-from-file=monitoring-policy.yaml

# Alertes sur erreurs 5xx
gcloud alpha monitoring policies create \
  --policy-from-file=error-rate-policy.yaml

# Alertes sur latence élevée
gcloud alpha monitoring policies create \
  --policy-from-file=latency-policy.yaml
```

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy Feedboost

on:
  push:
    branches: [main, staging]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - uses: pnpm/action-setup@v2
      with:
        version: 8.10.2
    - uses: actions/setup-node@v3
      with:
        node-version: 20
        cache: 'pnpm'

    - run: pnpm install --frozen-lockfile
    - run: pnpm test:be
    - run: pnpm lint
    - run: pnpm typecheck

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
    - uses: actions/checkout@v3
    - uses: google-github-actions/setup-gcloud@v1
      with:
        project_id: ${{ secrets.GCP_PROJECT }}
        service_account_key: ${{ secrets.GCP_SA_KEY }}

    - run: |
        docker build -t gcr.io/${{ secrets.GCP_PROJECT }}/feedboost:${{ github.sha }} .
        docker push gcr.io/${{ secrets.GCP_PROJECT }}/feedboost:${{ github.sha }}

    - run: |
        gcloud run deploy feedboost-backend \
          --image gcr.io/${{ secrets.GCP_PROJECT }}/feedboost:${{ github.sha }} \
          --region europe-west1 \
          --platform managed
```

## 🔧 Maintenance et Backup

### Backup Automatique

```bash
#!/bin/bash
# backup.sh

BACKUP_DATE=$(date +%Y%m%d_%H%M%S)
BUCKET="gs://feedboost-backups"

# Database backup
gcloud sql export sql feedboost-production-db \
  $BUCKET/db-backup-$BACKUP_DATE.sql \
  --database=feedboost_production

# Files backup
gsutil -m cp -r gs://feedboost-production-files \
  $BUCKET/files-backup-$BACKUP_DATE/

echo "Backup completed: $BACKUP_DATE"
```

### Procédure de Rollback

```bash
#!/bin/bash
# rollback.sh

PREVIOUS_VERSION=$1

echo "🔄 Rolling back to version: $PREVIOUS_VERSION"

# Rollback service
gcloud run deploy feedboost-backend \
  --image gcr.io/PROJECT/feedboost-backend:$PREVIOUS_VERSION \
  --region europe-west1

# Database rollback si nécessaire
# pnpm migration:revert

echo "✅ Rollback completed"
```

## 📈 Performance et Scaling

### Configuration Auto-scaling

```bash
# Cloud Run auto-scaling
gcloud run services update feedboost-backend \
  --min-instances 1 \
  --max-instances 100 \
  --concurrency 80 \
  --cpu-throttling \
  --memory 2Gi
```

### Optimisations

1. **CDN** : Cloud CDN pour assets statiques
2. **Compression** : Gzip/Brotli via Nginx
3. **Caching** : Redis pour sessions et données fréquentes
4. **Database** : Index optimisés, connection pooling
5. **Images** : Optimisation automatique via Sharp

## 🚨 Troubleshooting Déploiement

### Problèmes Fréquents

```bash
# Vérifier logs Cloud Run
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=feedboost-backend" \
  --limit 50 \
  --format 'table(timestamp,textPayload)'

# Vérifier connexion base de données
gcloud sql instances describe feedboost-production-db

# Vérifier status service
gcloud run services describe feedboost-backend --region=europe-west1

# Test health check
curl -f https://feedboost-backend-url/api/public/healthcheck
```

### Debug Container

```bash
# Accès container en debug
gcloud run services replace service.yaml --region=europe-west1

# Logs en temps réel
gcloud logging tail "resource.type=cloud_run_revision"
```

Ce guide assure un déploiement robuste et maîtrisé du projet Feedboost multi-services en production.
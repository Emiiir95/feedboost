# CI/CD Setup Guide - Feedboost Platform

Guide complet pour configurer la CI/CD GitHub Actions + Google Cloud Run.

## 📋 Table des Matières

1. [Infrastructure Google Cloud](#infrastructure-google-cloud)
2. [Secrets & Variables](#secrets--variables)
3. [GitHub Configuration](#github-configuration)
4. [Premier Déploiement](#premier-déploiement)
5. [Troubleshooting](#troubleshooting)

---

## Infrastructure Google Cloud

### 1. Créer les Projets GCP

```bash
# Projet Production
gcloud projects create feedboost-prod --name="Feedboost Festival Production"

# Projet Staging
gcloud projects create feedboost-staging --name="Feedboost Festival Staging"

# Lier les projets à un billing account
gcloud billing projects link feedboost-prod --billing-account=BILLING_ACCOUNT_ID
gcloud billing projects link feedboost-staging --billing-account=BILLING_ACCOUNT_ID
```

### 2. Activer les APIs Nécessaires

**Pour chaque projet (prod + staging):**

```bash
# Remplacer PROJECT_ID par feedboost-prod ou feedboost-staging
export PROJECT_ID=feedboost-prod

gcloud config set project $PROJECT_ID

# APIs essentielles
gcloud services enable run.googleapis.com              # Cloud Run
gcloud services enable sqladmin.googleapis.com         # Cloud SQL
gcloud services enable cloudbuild.googleapis.com       # Cloud Build
gcloud services enable secretmanager.googleapis.com    # Secret Manager
gcloud services enable cloudresourcemanager.googleapis.com
gcloud services enable iam.googleapis.com
```

### 3. Créer les Service Accounts

**Pour Production:**

```bash
export PROJECT_ID=feedboost-prod

# Créer le service account
gcloud iam service-accounts create github-actions-deployer \
    --display-name="GitHub Actions Deployer" \
    --project=$PROJECT_ID

# Donner les permissions nécessaires
gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:github-actions-deployer@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/run.admin"

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:github-actions-deployer@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/iam.serviceAccountUser"

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:github-actions-deployer@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/cloudbuild.builds.editor"

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:github-actions-deployer@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/secretmanager.secretAccessor"

# Créer la clé JSON
gcloud iam service-accounts keys create ./gcp-key-prod.json \
    --iam-account=github-actions-deployer@${PROJECT_ID}.iam.gserviceaccount.com

echo "✅ Service Account créé. Clé sauvegardée dans: ./gcp-key-prod.json"
```

**Répéter pour Staging:**

```bash
export PROJECT_ID=feedboost-staging

# Mêmes commandes que pour prod
gcloud iam service-accounts create github-actions-deployer \
    --display-name="GitHub Actions Deployer" \
    --project=$PROJECT_ID

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:github-actions-deployer@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/run.admin"

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:github-actions-deployer@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/iam.serviceAccountUser"

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:github-actions-deployer@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/cloudbuild.builds.editor"

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:github-actions-deployer@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/secretmanager.secretAccessor"

gcloud iam service-accounts keys create ./gcp-key-staging.json \
    --iam-account=github-actions-deployer@${PROJECT_ID}.iam.gserviceaccount.com

echo "✅ Service Account créé. Clé sauvegardée dans: ./gcp-key-staging.json"
```

### 4. Créer les Cloud SQL Instances

**Production:**

```bash
export PROJECT_ID=feedboost-prod

gcloud sql instances create feedboost-db-prod \
    --database-version=POSTGRES_15 \
    --tier=db-f1-micro \
    --region=europe-west1 \
    --storage-type=SSD \
    --storage-size=10GB \
    --backup-start-time=03:00 \
    --enable-bin-log \
    --maintenance-window-day=SUN \
    --maintenance-window-hour=04 \
    --project=$PROJECT_ID

# Créer la base de données
gcloud sql databases create feedboost \
    --instance=feedboost-db-prod \
    --project=$PROJECT_ID

# Créer l'utilisateur
gcloud sql users create feedboost_user \
    --instance=feedboost-db-prod \
    --password=STRONG_PASSWORD_HERE \
    --project=$PROJECT_ID

# Obtenir l'adresse de connexion
gcloud sql instances describe feedboost-db-prod \
    --project=$PROJECT_ID \
    --format="value(connectionName)"
```

**Staging:**

```bash
export PROJECT_ID=feedboost-staging

gcloud sql instances create feedboost-db-staging \
    --database-version=POSTGRES_15 \
    --tier=db-f1-micro \
    --region=europe-west1 \
    --storage-type=SSD \
    --storage-size=10GB \
    --backup-start-time=03:00 \
    --project=$PROJECT_ID

gcloud sql databases create feedboost \
    --instance=feedboost-db-staging \
    --project=$PROJECT_ID

gcloud sql users create feedboost_user \
    --instance=feedboost-db-staging \
    --password=STRONG_PASSWORD_HERE \
    --project=$PROJECT_ID

gcloud sql instances describe feedboost-db-staging \
    --project=$PROJECT_ID \
    --format="value(connectionName)"
```

---

## Secrets & Variables

### 1. Migrer les Secrets vers GCP Secret Manager

Utilisez le script fourni `scripts/migrate-secrets-to-gcp.sh`:

```bash
# Pour Production
./scripts/migrate-secrets-to-gcp.sh prod

# Pour Staging
./scripts/migrate-secrets-to-gcp.sh staging
```

**Ou manuellement:**

```bash
export PROJECT_ID=feedboost-prod

# DATABASE_URL
echo -n "postgresql://user:password@host:5432/feedboost" | \
  gcloud secrets create DATABASE_URL_PROD \
    --data-file=- \
    --project=$PROJECT_ID

# STRIPE_API_KEY
echo -n "sk_live_..." | \
  gcloud secrets create STRIPE_API_KEY_PROD \
    --data-file=- \
    --project=$PROJECT_ID

# JWT_SECRET
echo -n "your-jwt-secret" | \
  gcloud secrets create JWT_SECRET_PROD \
    --data-file=- \
    --project=$PROJECT_ID

# GOOGLE_CLOUD_STORAGE_BUCKET
echo -n "feedboost-prod-storage" | \
  gcloud secrets create GOOGLE_CLOUD_STORAGE_BUCKET_PROD \
    --data-file=- \
    --project=$PROJECT_ID

# MAILJET_API_KEY
echo -n "mailjet-api-key" | \
  gcloud secrets create MAILJET_API_KEY_PROD \
    --data-file=- \
    --project=$PROJECT_ID

# MAILJET_SECRET_KEY
echo -n "mailjet-secret-key" | \
  gcloud secrets create MAILJET_SECRET_KEY_PROD \
    --data-file=- \
    --project=$PROJECT_ID

# Répéter pour tous vos secrets...
```

**Liste complète des secrets à créer** (voir votre `.env` actuel):

- `DATABASE_URL_{PROD|STAGING}`
- `STRIPE_API_KEY_{PROD|STAGING}`
- `JWT_SECRET_{PROD|STAGING}`
- `GOOGLE_CLOUD_STORAGE_BUCKET_{PROD|STAGING}`
- `GOOGLE_PLACES_API_KEY_{PROD|STAGING}`
- `MAILJET_API_KEY_{PROD|STAGING}`
- `MAILJET_SECRET_KEY_{PROD|STAGING}`
- `FRONTEND_URL_{PROD|STAGING}`
- ... (voir backend/src/adapters/envConfig/envConfig.ts)

### 2. Vérifier les Secrets Créés

```bash
# Production
gcloud secrets list --project=feedboost-prod

# Staging
gcloud secrets list --project=feedboost-staging
```

---

## GitHub Configuration

### 1. Ajouter les Secrets GitHub

**Aller dans:** `GitHub Repository > Settings > Secrets and variables > Actions`

**Ajouter les secrets suivants:**

```
# Production
GCP_PROJECT_ID_PROD=feedboost-prod
GCP_SA_KEY_PROD=<contenu de gcp-key-prod.json>

# Staging
GCP_PROJECT_ID_STAGING=feedboost-staging
GCP_SA_KEY_STAGING=<contenu de gcp-key-staging.json>

# Optionnel (si backend URL est fixe)
BACKEND_URL_PROD=https://feedboost-backend-xxx.run.app
BACKEND_URL_STAGING=https://feedboost-backend-xxx.run.app
```

**Pour ajouter le contenu du fichier JSON:**

```bash
# Copier le contenu
cat gcp-key-prod.json | pbcopy  # macOS
cat gcp-key-prod.json | xclip   # Linux

# Puis coller dans GitHub > New secret > GCP_SA_KEY_PROD
```

### 2. Activer GitHub Actions

1. Aller dans `Settings > Actions > General`
2. **Workflow permissions:** Choisir "Read and write permissions"
3. Cocher "Allow GitHub Actions to create and approve pull requests"

---

## Premier Déploiement

### 1. Tester la CI (Quality Checks)

```bash
# Créer une branche de test
git checkout -b test/ci-setup

# Faire un changement mineur
echo "# CI Test" >> README.md

# Commit et push
git add .
git commit -m "test: CI setup"
git push origin test/ci-setup

# Créer une Pull Request vers develop
# → La CI doit se déclencher automatiquement
```

**Vérifier dans GitHub:**
- `Actions` → Workflow "Quality Checks" doit apparaître
- Tous les jobs doivent être verts ✅

### 2. Premier Déploiement Staging

```bash
# Merger la PR dans develop
# → Le workflow "Deploy Staging" se déclenche automatiquement

# Ou push direct sur develop
git checkout develop
git pull origin develop
git merge test/ci-setup
git push origin develop
```

**Vérifier dans Google Cloud:**

```bash
# Lister les services déployés
gcloud run services list --project=feedboost-staging --region=europe-west1

# Obtenir les URLs
gcloud run services describe feedboost-backend \
  --project=feedboost-staging \
  --region=europe-west1 \
  --format='value(status.url)'
```

### 3. Premier Déploiement Production

**Créer un release tag:**

```bash
# S'assurer d'être sur main
git checkout main
git pull origin main

# Merger develop dans main
git merge develop

# Créer le tag
git tag -a v1.0.0 -m "Release v1.0.0 - Initial production deployment"
git push origin v1.0.0
git push origin main
```

**Déployer via GitHub Actions:**

1. Aller dans `Actions` → `Deploy Production`
2. Cliquer sur "Run workflow"
3. Remplir le formulaire:
   - **Release tag:** `v1.0.0`
   - **Deploy Backend:** ✅
   - **Deploy Webapp AHI:** ✅
   - **Deploy Webapp Isra Voyages:** ✅
   - **Deploy Back Office:** ✅
   - **Run Migrations:** ✅ (première fois seulement)
4. Cliquer "Run workflow"

**Attendre le déploiement** (environ 10-15 minutes)

**Vérifier:**

```bash
gcloud run services list --project=feedboost-prod --region=europe-west1
```

---

## Troubleshooting

### Erreur: "Permission denied" dans GitHub Actions

**Cause:** Service Account n'a pas les bonnes permissions

**Solution:**

```bash
# Vérifier les permissions
gcloud projects get-iam-policy feedboost-prod \
  --flatten="bindings[].members" \
  --filter="bindings.members:github-actions-deployer@*"

# Ajouter les permissions manquantes (voir section 3)
```

### Erreur: "Secret not found"

**Cause:** Secret non créé dans GCP Secret Manager

**Solution:**

```bash
# Lister les secrets
gcloud secrets list --project=feedboost-prod

# Créer le secret manquant
echo -n "secret-value" | gcloud secrets create SECRET_NAME --data-file=- --project=feedboost-prod
```

### Erreur: Tests d'intégration timeout

**Cause:** Testcontainers peut être lent sur GitHub Actions

**Solution:** Augmenter le timeout dans `.github/workflows/quality-checks.yml`:

```yaml
test-backend-integration:
  timeout-minutes: 30  # Augmenter à 30 minutes
```

### Cloud Run service fails to start

**Cause:** Variables d'environnement manquantes ou incorrectes

**Solution:**

```bash
# Vérifier les logs
gcloud run services logs read feedboost-backend \
  --project=feedboost-prod \
  --region=europe-west1 \
  --limit=50

# Vérifier les variables d'env
gcloud run services describe feedboost-backend \
  --project=feedboost-prod \
  --region=europe-west1 \
  --format='yaml(spec.template.spec.containers[0].env)'
```

### Migration échoue

**Cause:** Database non accessible depuis GitHub Actions

**Solution:** Utiliser Cloud SQL Proxy dans les workflows

```yaml
- name: Setup Cloud SQL Proxy
  run: |
    wget https://dl.google.com/cloudsql/cloud_sql_proxy.linux.amd64 -O cloud_sql_proxy
    chmod +x cloud_sql_proxy
    ./cloud_sql_proxy -instances=CONNECTION_NAME=tcp:5432 &

- name: Run migrations
  env:
    DATABASE_URL: postgresql://user:pass@localhost:5432/feedboost
  run: pnpm migration:run
```

---

## Sécurité - Bonnes Pratiques

### 1. Rotation des Secrets

**Périodiquement (tous les 90 jours):**

```bash
# Créer une nouvelle version du secret
echo -n "new-secret-value" | \
  gcloud secrets versions add SECRET_NAME \
    --data-file=- \
    --project=feedboost-prod

# GCP utilisera automatiquement la dernière version
```

### 2. Audit des Déploiements

```bash
# Voir l'historique des déploiements
gcloud run revisions list \
  --service=feedboost-backend \
  --project=feedboost-prod \
  --region=europe-west1

# Voir qui a déployé
gcloud logging read "resource.type=cloud_run_revision" \
  --project=feedboost-prod \
  --limit=20
```

### 3. Rollback si Nécessaire

```bash
# Lister les révisions
gcloud run revisions list --service=feedboost-backend \
  --project=feedboost-prod \
  --region=europe-west1

# Rollback vers une révision précédente
gcloud run services update-traffic feedboost-backend \
  --to-revisions=feedboost-backend-v1-0-0=100 \
  --project=feedboost-prod \
  --region=europe-west1
```

---

## Prochaines Étapes

✅ Infrastructure configurée
✅ Secrets migrés vers GCP Secret Manager
✅ GitHub Actions configuré
✅ Premier déploiement réussi

**Phase 2 (Optionnel):**
- [ ] Setup alerting Slack (voir `docs/CICD_ALERTING.md`)
- [ ] Custom domains pour staging/prod
- [ ] Terraform pour IaC (Infrastructure as Code)
- [ ] Monitoring avancé avec Cloud Monitoring

---

## Support

**Documentation:**
- [CICD_USAGE.md](./CICD_USAGE.md) - Guide d'utilisation quotidien
- [CICD_ALERTING.md](./CICD_ALERTING.md) - Setup Slack alerting

**Ressources Google Cloud:**
- [Cloud Run Documentation](https://cloud.google.com/run/docs)
- [Secret Manager Documentation](https://cloud.google.com/secret-manager/docs)
- [GitHub Actions for GCP](https://github.com/google-github-actions)

# CI/CD Quick Start Guide

Guide rapide pour démarrer avec le CI/CD après la configuration initiale.

## 📋 État Actuel

### ✅ Terminé

- [x] Projet staging créé (`feedboost-staging`)
- [x] APIs activées (Cloud Run, Cloud SQL, Secret Manager)
- [x] Service Account créé (`github-actions-deployer@feedboost-staging.iam.gserviceaccount.com`)
- [x] Clé de service account générée (`/tmp/gcp-key-staging.json`)
- [x] Cloud SQL instance en cours de création (`feedboost-staging`)
- [x] Workflows GitHub Actions créés et adaptés au monorepo

### ⏳ En Attente

- [ ] Cloud SQL instance terminée (actuellement `PENDING_CREATE`)
- [ ] 9 secrets créés dans GCP Secret Manager staging
- [ ] GitHub Secrets configurés (`GCP_SA_KEY_STAGING`)
- [ ] Premier déploiement staging
- [ ] Validation staging

---

## 🚀 Prochaines Étapes (Dans l'Ordre)

### Étape 1: Vérifier Cloud SQL ✅ Automatique

L'instance Cloud SQL `feedboost-staging` est en cours de création. Cela prend 10-15 minutes.

**Vérifier l'état**:
```bash
gcloud sql instances list --project=feedboost-staging
```

Attendre que le statut passe de `PENDING_CREATE` à `RUNNABLE`.

---

### Étape 2: Créer les Secrets Staging 🔐

**Utiliser le script interactif**:
```bash
cd /Users/sabalot/Projects/clients/feedboost/feedboost
./scripts/create-staging-secrets.sh
```

**Secrets à créer** (9 au total):
1. `DB_PASSWORD` - Mot de passe PostgreSQL staging
2. `ACCESS_TOKEN_SECRET` - Secret JWT pour access tokens
3. `REFRESH_TOKEN_SECRET` - Secret JWT pour refresh tokens
4. `ACCOUNT_TOKEN_SECRET` - Secret JWT pour account tokens
5. `METABASE_SECRET_KEY` - Clé Metabase
6. `STRIPE_WEBHOOK_SECRET` - Secret webhook Stripe (test)
7. `STRIPE_SECRET_KEY` - Clé API Stripe (test: `sk_test_...`)
8. `MAILJET_API_KEY` - API Key Mailjet
9. `MAILJET_API_SECRET` - Secret Mailjet

**Conseils pour staging**:
- **Stripe**: Utiliser les clés de test Stripe (`sk_test_...`, `whsec_test_...`)
- **Mailjet**: Mode sandbox activé dans le workflow
- **JWT Secrets**: Générer avec `openssl rand -base64 64`
- **DB Password**: Générer avec `openssl rand -base64 32`

**Vérification**:
```bash
gcloud secrets list --project=feedboost-staging
```

---

### Étape 3: Configurer GitHub Secrets 🔑

**3.1. Ajouter `GCP_SA_KEY_STAGING`**

```bash
# 1. Copier le contenu du fichier
cat /tmp/gcp-key-staging.json

# 2. Aller sur GitHub
# https://github.com/YOUR_ORG/feedboost/settings/secrets/actions

# 3. Cliquer "New repository secret"
# Name: GCP_SA_KEY_STAGING
# Value: Coller tout le JSON

# 4. Supprimer le fichier local (sécurité)
rm /tmp/gcp-key-staging.json
```

**Ou via GitHub CLI**:
```bash
gh secret set GCP_SA_KEY_STAGING < /tmp/gcp-key-staging.json
rm /tmp/gcp-key-staging.json
```

**3.2. (Optionnel) Ajouter les clés publiques staging**

Si vous voulez externaliser ces valeurs au lieu de les hardcoder dans le workflow:
```bash
gh secret set STRIPE_PUBLISHABLE_KEY_STAGING -b "pk_test_..."
gh secret set GOOGLE_PLACES_API_KEY_STAGING -b "AIzaSy..."
```

---

### Étape 4: Initialiser la Base de Données 💾

Une fois Cloud SQL créé (`RUNNABLE`):

```bash
# Se connecter à Cloud SQL
gcloud sql connect feedboost-staging --user=postgres --project=feedboost-staging

# Créer la base de données (si nécessaire)
# CREATE DATABASE feedboost;

# Quitter
\q
```

**Note**: La première migration se fera automatiquement lors du premier déploiement grâce à `AUTO_MIGRATION=true`.

---

### Étape 5: Premier Déploiement Staging 🚀

**Option A: Via GitHub Actions (Recommandé)**

```bash
# Créer une branche de test
git checkout -b test/staging-deployment

# Faire un petit changement (pour trigger le workflow)
echo "# CI/CD Test" >> README.md
git add README.md
git commit -m "test: trigger staging deployment"

# Merger dans develop (déclenche le déploiement)
git checkout develop
git merge test/staging-deployment
git push origin develop
```

Le workflow `.github/workflows/deploy-staging.yml` se déclenche automatiquement!

**Option B: Déploiement Manuel (Pour tester)**

```bash
gcloud run deploy feedboost \
  --source ./ \
  --project feedboost-staging \
  --region europe-west1 \
  --platform managed \
  --allow-unauthenticated \
  --min-instances=0 \
  --max-instances=10 \
  --memory=1Gi \
  --cpu=1 \
  --timeout=300s \
  --set-env-vars="NODE_ENV=staging,LOG_LEVEL=debug" \
  --add-cloudsql-instances="feedboost-staging:europe-west1:feedboost-staging"
```

---

### Étape 6: Vérification Staging ✅

**Obtenir l'URL du service**:
```bash
gcloud run services describe feedboost \
  --project=feedboost-staging \
  --region=europe-west1 \
  --format='value(status.url)'
```

**Tests de santé**:
```bash
# Health check
curl https://[SERVICE_URL]/health

# Vérifier les logs
gcloud run services logs read feedboost \
  --project=feedboost-staging \
  --region=europe-west1 \
  --limit=50
```

---

## 🎯 Workflow Quotidien

Une fois le staging configuré:

### Développement Feature

```bash
# 1. Créer une branche
git checkout -b feature/ma-fonctionnalite

# 2. Développer et committer
git add .
git commit -m "feat: ma nouvelle fonctionnalité"
git push origin feature/ma-fonctionnalite

# 3. Créer une Pull Request
# → Quality checks se déclenchent automatiquement ✅

# 4. Après review et merge dans develop
# → Déploiement staging automatique 🚀
```

### Release Production

```bash
# 1. Merger develop dans main
git checkout main
git pull origin main
git merge develop
git push origin main

# 2. Créer un tag de release
git tag -a v1.0.0 -m "Release v1.0.0: Description des changements"
git push origin v1.0.0

# 3. GitHub Actions → Deploy Production → Run workflow
# Inputs:
#   - release_tag: v1.0.0
#   - run_migrations: true (si nécessaire)
```

---

## 📊 Monitoring

### Logs Cloud Run

```bash
# Staging
gcloud run services logs read feedboost \
  --project=feedboost-staging \
  --region=europe-west1

# Production
gcloud run services logs read feedboost \
  --project=feedboost \
  --region=europe-west1
```

### GitHub Actions

- Voir les workflows: https://github.com/YOUR_ORG/feedboost/actions
- Quality Checks: Déclenchés sur chaque PR
- Deploy Staging: Déclenchés sur merge dans `develop`
- Deploy Production: Manuel via workflow dispatch

---

## 🆘 Dépannage Rapide

### Erreur "Secret not found" dans Cloud Run

```bash
# Vérifier que le secret existe
gcloud secrets list --project=feedboost-staging

# Vérifier les permissions du service account Cloud Run
gcloud secrets get-iam-policy SECRET_NAME --project=feedboost-staging
```

### Erreur de déploiement GitHub Actions

```bash
# Vérifier que le secret GitHub existe
gh secret list

# Vérifier la clé de service account
cat /tmp/gcp-key-staging.json | jq .
```

### Cloud Run timeout

```bash
# Augmenter le timeout dans le workflow
--timeout=300s  # 5 minutes
```

---

## 📚 Documentation Détaillée

- **Setup complet**: [`docs/CICD_SETUP.md`](./CICD_SETUP.md)
- **Usage quotidien**: [`docs/CICD_USAGE.md`](./CICD_USAGE.md)
- **GitHub Secrets**: [`docs/GITHUB_SECRETS_SETUP.md`](./GITHUB_SECRETS_SETUP.md)
- **Workflows**: [`.github/workflows/README.md`](../.github/workflows/README.md)

---

## ✨ Résumé des Commandes

```bash
# 1. Vérifier Cloud SQL (attendre RUNNABLE)
gcloud sql instances list --project=feedboost-staging

# 2. Créer les secrets staging
./scripts/create-staging-secrets.sh

# 3. Ajouter GCP_SA_KEY_STAGING à GitHub
gh secret set GCP_SA_KEY_STAGING < /tmp/gcp-key-staging.json
rm /tmp/gcp-key-staging.json

# 4. Tester le déploiement staging
git checkout develop
git push origin develop
# → GitHub Actions déploie automatiquement

# 5. Vérifier
gcloud run services describe feedboost --project=feedboost-staging --format='value(status.url)'
```

---

**🎉 Vous êtes prêt à utiliser le CI/CD!**

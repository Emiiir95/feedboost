# CI/CD Usage Guide - Feedboost Platform

Guide d'utilisation quotidien de la CI/CD pour l'équipe de développement.

## 🎯 Workflows Disponibles

### 1. Quality Checks (Automatique)

**Trigger:** Pull Request vers `main`, `develop`, ou `isra-voyage`

**Ce qui est vérifié:**
- ✅ Lint (code quality)
- ✅ Build backend
- ✅ Build webapp-ahi
- ✅ Build webapp-isra
- ✅ Build back-office
- ✅ Tests unitaires backend
- ✅ Tests d'intégration backend

**Workflow:**
```bash
# 1. Créer une branche feature
git checkout -b feature/ma-feature

# 2. Développer
# ... code changes ...

# 3. Commit et push
git add .
git commit -m "feat: ma nouvelle feature"
git push origin feature/ma-feature

# 4. Créer une Pull Request sur GitHub
# → La CI se déclenche automatiquement
```

**Résultat:**
- ✅ Si tous les checks passent → Vous pouvez merger
- ❌ Si un check échoue → Corriger et push à nouveau

---

### 2. Deploy Staging (Automatique)

**Trigger:** Push ou merge sur la branche `develop`

**Ce qui est déployé:**
- 🚀 Backend → Cloud Run (staging)
- 🚀 Webapp AHI → Cloud Run (staging)
- 🚀 Webapp Isra Voyages → Cloud Run (staging)
- 🚀 Back Office → Cloud Run (staging)
- 🗄️ Migrations DB (automatiques)

**Workflow:**
```bash
# Merger une PR dans develop
# OU push direct sur develop

git checkout develop
git pull origin develop
git merge feature/ma-feature
git push origin develop

# → Le déploiement staging se lance automatiquement
```

**Vérifier le déploiement:**

1. Aller dans `Actions` → `Deploy Staging`
2. Voir les logs en temps réel
3. À la fin, cliquer sur "Summary" pour voir les URLs

**Ou via CLI:**

```bash
# Lister les services staging
gcloud run services list --project=feedboost-staging --region=europe-west1

# Obtenir l'URL backend
gcloud run services describe feedboost-backend \
  --project=feedboost-staging \
  --region=europe-west1 \
  --format='value(status.url)'
```

---

### 3. Deploy Production (Manuel)

**Trigger:** Workflow Dispatch (manuel) après création d'un release tag

**Workflow complet:**

#### Étape 1: Préparer la Release

```bash
# 1. S'assurer que develop est à jour et stable
git checkout develop
git pull origin develop

# 2. Tester sur staging
# → Vérifier que tout fonctionne bien

# 3. Merger develop dans main
git checkout main
git pull origin main
git merge develop

# 4. Créer le tag de release
git tag -a v1.2.0 -m "Release v1.2.0 - Description des changements"

# 5. Push main + tag
git push origin main
git push origin v1.2.0
```

#### Étape 2: Déclencher le Déploiement

1. **Aller sur GitHub** → `Actions` → `Deploy Production`
2. **Cliquer** "Run workflow"
3. **Remplir le formulaire:**

   ![Deploy Production Form](https://via.placeholder.com/600x400?text=Deploy+Production+Form)

   - **Release tag:** `v1.2.0` (le tag que vous venez de créer)
   - **Deploy Backend:** ✅ (généralement oui)
   - **Deploy Webapp AHI:** ✅ (si changements)
   - **Deploy Webapp Isra Voyages:** ✅ (si changements)
   - **Deploy Back Office:** ✅ (si changements)
   - **Run Migrations:** ⚠️ Seulement si vous avez des nouvelles migrations

4. **Cliquer** "Run workflow" ✅

#### Étape 3: Surveiller le Déploiement

**Dans GitHub Actions:**
- Suivre la progression en temps réel
- Durée estimée: ~15-20 minutes

**Après déploiement:**
- Vérifier les URLs dans le "Summary"
- Tester rapidement les fonctionnalités critiques

**En cas de problème:**
- Voir la section [Rollback](#rollback-production)

---

## 📦 Gestion des Releases

### Versioning Sémantique

Suivre le format: `vMAJOR.MINOR.PATCH`

**Exemples:**
- `v1.0.0` → Premier déploiement production
- `v1.0.1` → Bugfix mineur
- `v1.1.0` → Nouvelle feature
- `v2.0.0` → Breaking change

### Créer un Changelog

**Recommandé:** Maintenir un `CHANGELOG.md`

```markdown
# Changelog

## [1.2.0] - 2025-10-15

### Added
- Nouvelle feature de paiement récurrent
- Export CSV des donations

### Changed
- Amélioration performances backend API
- UI du back-office modernisée

### Fixed
- Correction bug calcul total campagne
- Fix erreur 500 sur /api/campaigns
```

---

## 🔧 Cas d'Usage Fréquents

### Déployer uniquement le Backend en Production

1. GitHub → `Actions` → `Deploy Production`
2. Run workflow avec:
   - **Release tag:** `v1.2.0`
   - **Deploy Backend:** ✅
   - **Deploy Webapp AHI:** ❌
   - **Deploy Webapp Isra Voyages:** ❌
   - **Deploy Back Office:** ❌
   - **Run Migrations:** ❌ (ou ✅ si nécessaire)

### Déployer avec Migrations

**⚠️ Important:** Toujours tester les migrations sur staging d'abord !

**Workflow:**

```bash
# 1. Créer la migration
pnpm migration:generate src/infrastructure/database/migrations/AddIndexToCampaigns

# 2. Commit et push sur develop
git add .
git commit -m "feat: add index to campaigns table"
git push origin develop

# 3. Vérifier le déploiement staging
# → Les migrations s'exécutent automatiquement sur staging

# 4. Si OK, créer une release et déployer en prod
# Avec "Run Migrations: ✅"
```

### Hotfix en Production

**Scénario:** Bug critique découvert en production

```bash
# 1. Créer une branche hotfix depuis main
git checkout main
git pull origin main
git checkout -b hotfix/critical-bug

# 2. Fix le bug
# ... code changes ...

# 3. Commit et push
git add .
git commit -m "fix: critical bug in payment processing"
git push origin hotfix/critical-bug

# 4. Créer une PR vers main (pas develop!)
# → Quality checks se lancent

# 5. Merger la PR

# 6. Créer un tag patch
git checkout main
git pull origin main
git tag -a v1.2.1 -m "Hotfix v1.2.1 - Payment bug"
git push origin v1.2.1

# 7. Déployer en production (voir Étape 2 ci-dessus)

# 8. Merger le hotfix dans develop aussi
git checkout develop
git merge main
git push origin develop
```

---

## 🔍 Vérifier les Déploiements

### Logs Cloud Run

**Depuis Google Cloud Console:**
1. Aller sur [Cloud Run Console](https://console.cloud.google.com/run)
2. Sélectionner le projet (prod ou staging)
3. Cliquer sur le service (ex: `feedboost-backend`)
4. Onglet "Logs"

**Depuis CLI:**

```bash
# Logs backend production
gcloud run services logs read feedboost-backend \
  --project=feedboost-prod \
  --region=europe-west1 \
  --limit=100

# Logs en temps réel (streaming)
gcloud run services logs tail feedboost-backend \
  --project=feedboost-prod \
  --region=europe-west1
```

### Vérifier les Révisions Déployées

```bash
# Lister les révisions
gcloud run revisions list \
  --service=feedboost-backend \
  --project=feedboost-prod \
  --region=europe-west1

# Voir la révision active
gcloud run services describe feedboost-backend \
  --project=feedboost-prod \
  --region=europe-west1 \
  --format='value(status.latestReadyRevisionName)'
```

### Tester les URLs

```bash
# Backend health check
curl https://feedboost-backend-xxx.run.app/api/public/healthcheck

# Frontend
curl -I https://feedboost-webapp-ahi-xxx.run.app
```

---

## ⚠️ Rollback Production

**Scénario:** Le dernier déploiement cause des problèmes

### Option 1: Rollback via Cloud Run Console

1. Aller sur [Cloud Run Console](https://console.cloud.google.com/run)
2. Sélectionner le service problématique
3. Onglet "Revisions"
4. Cliquer sur la révision précédente stable
5. "Manage Traffic" → 100% vers cette révision
6. Sauvegarder

### Option 2: Rollback via CLI

```bash
# 1. Lister les révisions
gcloud run revisions list \
  --service=feedboost-backend \
  --project=feedboost-prod \
  --region=europe-west1

# 2. Identifier la dernière révision stable (ex: feedboost-backend-v1-1-0)

# 3. Router 100% du traffic vers cette révision
gcloud run services update-traffic feedboost-backend \
  --to-revisions=feedboost-backend-v1-1-0=100 \
  --project=feedboost-prod \
  --region=europe-west1

# 4. Vérifier
gcloud run services describe feedboost-backend \
  --project=feedboost-prod \
  --region=europe-west1 \
  --format='yaml(spec.traffic)'
```

### Option 3: Re-déployer un Tag Précédent

```bash
# 1. Lister les tags disponibles
git tag -l

# 2. Déclencher un nouveau déploiement avec le tag stable
# GitHub → Actions → Deploy Production
# Release tag: v1.1.0 (version stable précédente)
```

---

## 🚨 Situations d'Urgence

### Database Migration Failed en Production

**Ne PAS paniquer !**

```bash
# 1. Vérifier les logs de migration
gcloud logging read "resource.type=cloud_run_job" \
  --project=feedboost-prod \
  --limit=50

# 2. Si la migration est partiellement appliquée
# Connectez-vous à la DB et vérifiez:
gcloud sql connect feedboost-db-prod --user=feedboost_user --project=feedboost-prod

# Dans psql:
SELECT * FROM migrations;

# 3. Options:
# - Revert la migration manuellement
# - Ou fixer et re-run
```

**Si impossible de fixer rapidement:**
- Rollback le backend à la version précédente (avant migration)
- Investiguer et fixer à tête reposée
- Re-déployer quand prêt

### Service ne Démarre Pas

```bash
# 1. Vérifier les logs d'erreur
gcloud run services logs read feedboost-backend \
  --project=feedboost-prod \
  --region=europe-west1 \
  --limit=50

# 2. Vérifier les variables d'environnement
gcloud run services describe feedboost-backend \
  --project=feedboost-prod \
  --region=europe-west1 \
  --format='yaml(spec.template.spec.containers[0].env)'

# 3. Vérifier les secrets
gcloud secrets versions access latest --secret=DATABASE_URL_PROD --project=feedboost-prod

# 4. Si variable manquante ou incorrecte
# Corriger via Console ou CLI et redémarrer
```

---

## 📊 Monitoring

### Métriques Cloud Run

**Console:**
1. Cloud Run → Service → Onglet "Metrics"
2. Voir: Requests, Latency, Container instances

**CLI:**

```bash
# Métriques des 7 derniers jours
gcloud monitoring time-series list \
  --filter='metric.type="run.googleapis.com/request_count"' \
  --project=feedboost-prod
```

### Alertes (Phase 2)

Voir `CICD_ALERTING.md` pour setup Slack notifications.

---

## ✅ Checklist Déploiement Production

**Avant de déployer:**
- [ ] Tests passent sur develop
- [ ] Staging déployé et testé
- [ ] Migrations testées sur staging
- [ ] Changelog mis à jour
- [ ] Tag créé et push
- [ ] Équipe notifiée du déploiement

**Pendant le déploiement:**
- [ ] Surveiller GitHub Actions
- [ ] Surveiller les logs Cloud Run

**Après le déploiement:**
- [ ] Vérifier les URLs des services
- [ ] Tester les fonctionnalités critiques
- [ ] Vérifier les métriques
- [ ] Notifier l'équipe du succès

**En cas de problème:**
- [ ] Rollback immédiat si critique
- [ ] Logger l'incident
- [ ] Analyser la cause
- [ ] Créer un hotfix si nécessaire

---

## 💡 Bonnes Pratiques

### 1. Toujours Tester sur Staging d'Abord

```
develop → Staging → Test → main → Production
```

### 2. Petits Déploiements Fréquents

- ✅ Déployer souvent de petits changements
- ❌ Éviter les gros déploiements avec beaucoup de changements

### 3. Monitoring Post-Déploiement

- Surveiller les logs pendant 15-30 minutes après déploiement
- Vérifier les métriques (erreurs, latence)

### 4. Communication

- Notifier l'équipe avant un déploiement production
- Documenter les changements dans le Changelog
- Partager les URLs de staging pour review

---

## 🔗 Ressources

**Documentation:**
- [CICD_SETUP.md](./CICD_SETUP.md) - Setup initial
- [CICD_ALERTING.md](./CICD_ALERTING.md) - Alerting Slack

**Google Cloud:**
- [Cloud Run Console](https://console.cloud.google.com/run)
- [Secret Manager](https://console.cloud.google.com/security/secret-manager)
- [Cloud SQL](https://console.cloud.google.com/sql)

**GitHub:**
- [Actions](https://github.com/YOUR_ORG/feedboost/actions)
- [Releases](https://github.com/YOUR_ORG/feedboost/releases)

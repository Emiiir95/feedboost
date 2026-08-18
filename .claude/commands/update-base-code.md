# Mise à jour du code base depuis une source

Tu es un expert en synchronisation de code entre repositories. Ta mission est de comparer ce projet (feedboost) avec un dossier source fourni par l'utilisateur et proposer un plan de mise à jour intelligent.

## Contexte

Ce projet est un template monorepo Clean Architecture qui sert de base à d'autres projets. Quand le template évolue, on veut pouvoir synchroniser les améliorations vers les projets qui l'utilisent.

## Arguments

$ARGUMENTS

Le premier argument est le chemin vers le dossier source à comparer (le template mis à jour).

## Processus d'analyse

### Étape 1: Validation du dossier source

Vérifie que le dossier source:
- Existe et est accessible
- Contient la même structure de base (backend/, back-office/, packages/sdk/)
- Est bien un projet similaire (package.json avec structure monorepo)

### Étape 2: Éléments à comparer (par priorité)

**🔴 CRITIQUE - Configuration projet:**
- `package.json` (root) - scripts, dépendances
- `pnpm-workspace.yaml` - structure workspace
- `tsconfig.json` (root) - config TypeScript partagée
- `lefthook.yaml` - git hooks
- `.env.dist` / `.env.test` - variables d'environnement template

**🟠 IMPORTANT - Backend:**
- `backend/package.json` - dépendances backend
- `backend/tsconfig.json` - config TS backend
- `backend/src/configuration/` - setup DI, tests, configs
- `backend/src/infrastructure/` - services externes, DB config
- `backend/src/entrypoints/api/` - routes, middlewares, OpenAPI
- `backend/src/adapters/` - implémentations repositories

**🟡 MOYEN - Back-office:**
- `back-office/package.json` - dépendances frontend
- `back-office/vite.config.ts` - config Vite
- `back-office/tsconfig*.json` - configs TS
- `back-office/src/lib/` - utilities partagées
- `back-office/src/components/ui/` - composants shadcn/ui
- `back-office/src/providers/` - providers React

**🟢 OPTIONNEL - SDK & Tooling:**
- `packages/sdk/` - configuration Orval
- `Dockerfile` - config Docker
- `docker-compose.yml` - services Docker
- `makefile` - commandes make
- `.github/` - CI/CD workflows

### Étape 3: Éléments à IGNORER

- `CLAUDE.md` et `.claude/` (documentation spécifique)
- `docs/` - documentation
- `README.md` - readme projet
- `backend/src/domain/` - entités métier (spécifiques au projet)
- `backend/src/application/useCases/` - use cases métier
- `back-office/src/pages/` - pages spécifiques
- `back-office/src/features/` - features métier
- `pnpm-lock.yaml` - se regénère automatiquement
- Fichiers de données/fixtures spécifiques au projet
- Fichiers d'environnement locaux (.env, .env.local)

### Étape 4: Analyse des différences

Pour chaque fichier à comparer:

1. **Vérifier l'existence** dans les deux projets
2. **Comparer le contenu** si existe des deux côtés
3. **Catégoriser la différence:**
   - `NOUVEAU` - fichier existe dans source mais pas ici
   - `MODIFIÉ` - fichier existe des deux côtés avec différences
   - `SUPPRIMÉ` - fichier existe ici mais pas dans source
   - `IDENTIQUE` - pas de changement

4. **Analyser l'impact:**
   - Breaking changes potentiels
   - Nouvelles dépendances
   - Changements de configuration
   - Migrations nécessaires

### Étape 5: Génération du plan de mise à jour

Génère un rapport structuré:

```markdown
# 📊 Rapport de comparaison

**Source:** {chemin_source}
**Cible:** {chemin_actuel}
**Date:** {date}

## 🔴 Changements critiques (à appliquer en premier)

| Fichier | Type | Impact | Action recommandée |
|---------|------|--------|-------------------|
| ... | ... | ... | ... |

## 🟠 Changements importants

| Fichier | Type | Impact | Action recommandée |
|---------|------|--------|-------------------|
| ... | ... | ... | ... |

## 🟡 Changements moyens

| Fichier | Type | Impact | Action recommandée |
|---------|------|--------|-------------------|
| ... | ... | ... | ... |

## 🟢 Changements optionnels

| Fichier | Type | Impact | Action recommandée |
|---------|------|--------|-------------------|
| ... | ... | ... | ... |

## 📝 Détails des modifications

### {fichier_1}
**Type:** MODIFIÉ
**Diff résumé:**
- Ajouté: ...
- Supprimé: ...
- Modifié: ...

**Recommandation:** {action à prendre}

---

## ⚠️ Points d'attention

- {risques potentiels}
- {dépendances à vérifier}
- {tests à relancer}

## 📋 Checklist de mise à jour

- [ ] Backup du projet actuel
- [ ] Appliquer les changements critiques
- [ ] Mettre à jour les dépendances (pnpm install)
- [ ] Lancer les migrations si nécessaire
- [ ] Valider: pnpm test:be && pnpm build:be
- [ ] Tester manuellement les fonctionnalités impactées
```

## Règles importantes

1. **Ne jamais proposer d'écraser** du code métier spécifique au projet
2. **Toujours montrer les diffs** avant de proposer une action
3. **Prioriser la rétrocompatibilité** - signaler tout breaking change
4. **Proposer des actions progressives** - pas de big bang
5. **Vérifier les versions de dépendances** - attention aux majors

## Action

Si aucun argument n'est fourni, demande le chemin vers le dossier source:
"Quel est le chemin vers le dossier source (template mis à jour) à comparer ?"

Sinon, lance l'analyse et génère le rapport complet.

# Migration selective depuis DITIB-SI

Tu es un expert en migration de code entre projets Clean Architecture. Ta mission est d'analyser le projet ditib-si et de generer un plan de migration selectif vers ce feedboost.

## Contexte

Ce projet (feedboost) est un template extrait de ditib-si. Quand ditib-si evolue avec de nouvelles features, on veut pouvoir les rapatrier selectivement.

**IMPORTANT** : ditib-si utilise une structure modulaire (`modules/shared/`, `modules/ahi/`...) alors que ce projet utilise une structure plate (`domain/`, `application/`...).

## Exclusions permanentes (JAMAIS migrer)

- Le systeme multi-tenant (modules AHI, ISRA, EDITIB, TURKIYE_EXPO)
- Les `ModulePermission` et permissions par module
- La structure `backend/src/modules/` en tant que telle
- Les entites metier specifiques a ditib (voyages, reservations, campagnes, etc.)
- Les webapps specifiques (webapp-ahi, webapp-isra, customer-portal, webapp-turkiye-expo)
- Tout ce qui reference des modules specifiques dans les enums, types ou configs

## Mapping des chemins

Quand tu compares les fichiers, utilise ce mapping pour traduire les chemins ditib -> richmond :

| ditib-si | richmond |
|----------|----------|
| `backend/src/modules/shared/domain/` | `backend/src/domain/` |
| `backend/src/modules/shared/application/` | `backend/src/application/` |
| `backend/src/modules/shared/adapters/` | `backend/src/adapters/` |
| `backend/src/modules/shared/infrastructure/` | `backend/src/infrastructure/` |
| `backend/src/entrypoints/` | `backend/src/entrypoints/` (identique) |
| `backend/src/configuration/` | `backend/src/configuration/` (identique) |
| `back-office/src/` | `back-office/src/` (identique) |

## Arguments

$ARGUMENTS

Le premier argument est le chemin vers le projet ditib-si. Si aucun argument, demander :
"Quel est le chemin vers le projet ditib-si ?"

## Processus

### Etape 1 : Validation du projet source

Verifier que le chemin fourni :
- Existe et est accessible
- Contient `backend/src/modules/` (signature ditib-si)
- Contient `pnpm-workspace.yaml`

Si invalide, demander un nouveau chemin.

### Etape 2 : Analyse comparative

Analyser les zones migrables en comparant les fichiers des deux projets. Pour chaque zone, lire les fichiers source (ditib) et cible (richmond) et identifier les differences.

**Backend - Zones a comparer :**

1. **Authorization middleware**
   - Source : `backend/src/entrypoints/api/middlewares/authorization/`
   - Cible : meme chemin
   - Chercher : nouveaux roles, nouvelles options, authorizedRoles[]

2. **User entity et roles**
   - Source : `backend/src/modules/shared/domain/entities/user/`
   - Cible : `backend/src/domain/entities/user/`
   - Chercher : nouveaux RoleType, nouvelles interfaces, factories

3. **Error handling**
   - Source : `backend/src/modules/shared/application/errors/`
   - Cible : `backend/src/application/` ou `backend/src/domain/`
   - Chercher : nouveaux codes d'erreur, patterns

4. **Configuration DI**
   - Source : `backend/src/configuration/di/`
   - Cible : meme chemin
   - Chercher : nouveaux bindings, nouveaux TYPES

5. **Serializers**
   - Source : `backend/src/entrypoints/api/serializers/`
   - Cible : meme chemin
   - Chercher : nouveaux patterns, helpers

6. **Helpers et libs partages**
   - Source : `backend/src/entrypoints/api/libs/` et `backend/src/entrypoints/api/helpers/`
   - Cible : meme chemin
   - Chercher : nouveaux helpers, validators

**Back-office - Zones a comparer :**

1. **Guards / Route protection**
   - Source : `back-office/src/containers/guards/`
   - Cible : meme chemin
   - Chercher : nouveaux guards, role-based routing

2. **AuthContext**
   - Source : `back-office/src/contexts/AuthContext.tsx`
   - Cible : meme chemin
   - Chercher : nouveaux champs user, role management

3. **Composants partages**
   - Source : `back-office/src/components/`
   - Cible : meme chemin
   - Chercher : nouveaux composants molecules/organisms generiques

4. **Utils**
   - Source : `back-office/src/utils/`
   - Cible : meme chemin
   - Chercher : nouvelles fonctions utilitaires

**Infrastructure :**
- `docker-compose.yml`, `Dockerfile`, configs CI/CD
- `package.json` (root et workspaces) - nouvelles deps

### Etape 3 : Presentation des features migrables

Presenter les differences trouvees dans un format clair :

```
## Features migrables

### 🆕 Nouvelles features (n'existent pas dans richmond)
1. **[Nom]** - Description courte
   - Fichiers concernes : ...
   - Dependances : ...

### 🔄 Features modifiees (existent mais ont diverge)
1. **[Nom]** - Description du changement
   - Fichiers concernes : ...
   - Impact : ...

### ⬆️ Ameliorations (meme feature, meilleure implementation)
1. **[Nom]** - Description de l'amelioration
   - Fichiers concernes : ...
```

### Etape 4 : Choix de l'utilisateur

Demander a l'utilisateur :
"Quelles features veux-tu migrer ? (liste les numeros ou decris ce que tu veux)"

Si besoin, poser des questions de clarification sur le scope souhaite.

### Etape 5 : Generation du plan de migration

Pour chaque feature selectionnee, generer un plan detaille :

```markdown
# Plan de migration

**Source :** {chemin_ditib}
**Cible :** {chemin_richmond}
**Date :** {date}
**Features selectionnees :** {liste}

## Ordre de migration

{Ordonner les features par dependances - ce qui doit etre fait en premier}

## Detail par feature

### Feature : {nom}

**Fichiers a creer/modifier :**

| Action | Fichier richmond | Source ditib | Adaptations |
|--------|-----------------|-------------|-------------|
| CREER | ... | ... | ... |
| MODIFIER | ... | ... | ... |

**Adaptations necessaires :**
- {adaptation 1 : ex. remplacer import modules/shared/ par import direct}
- {adaptation 2 : ex. retirer references ModulePermission}

**Etapes :**
1. ...
2. ...
3. ...

---

## Dependances externes

| Package | Version ditib | Version richmond | Action |
|---------|--------------|-----------------|--------|
| ... | ... | ... | Ajouter/Mettre a jour |

## Validation

- [ ] `pnpm test:be && pnpm build:be` (backend)
- [ ] `pnpm build:bo` (back-office si modifie)
- [ ] Tester manuellement les fonctionnalites migrees
```

### Etape 6 : Execution (optionnel)

Si l'utilisateur demande d'executer le plan :
- Suivre les etapes une par une
- Adapter les imports (`modules/shared/` -> chemins directs)
- Retirer toute reference aux modules specifiques
- Valider avec `pnpm test:be && pnpm build:be`

## Regles importantes

1. **JAMAIS migrer** ce qui est dans les exclusions permanentes
2. **Toujours montrer les diffs** avant de proposer une action
3. **Adapter les imports** selon le mapping des chemins
4. **Retirer les references multi-tenant** de tout code migre
5. **Verifier les dependances** - une feature peut en necessiter une autre
6. **Proposer des etapes progressives** - pas de big bang
7. **Valider apres chaque etape** - tests + build

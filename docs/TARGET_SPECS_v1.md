# TARGET_SPECS_v1.md - Spécifications Architecture Cible

**Projet analysé** : feedboost
**Date d'analyse** : 2026-01-28
**Version** : 1.0.0
**Objectif** : Document de référence pour migration de projets existants

---

## 1. Vue d'Ensemble

### 1.1 Architecture Monorepo

Le projet cible est un **monorepo pnpm** avec la structure suivante :

```
project/
├── backend/              # API Node.js (Hono + Clean Architecture)
├── back-office/          # Admin React 19 + Vite
├── packages/sdk/         # SDK TypeScript auto-généré (Orval)
├── pnpm-workspace.yaml   # Configuration workspaces
└── package.json          # Scripts racine
```

### 1.2 Éléments Récupérés pour Migration

| Package | Description | À migrer |
|---------|-------------|----------|
| `backend/` | API Clean Architecture complète | ✅ Intégral |
| `packages/sdk/` | SDK généré par Orval | ✅ Intégral |
| `back-office/` | Admin React (avec tweak design) | ✅ Patterns + design adapté |

**Note** : Les frontends (webapp) devront être codés par l'agent de migration en suivant les patterns SDK.

---

## 2. Stack Technique

### 2.1 Backend
- **Runtime** : Node.js >= 20
- **Framework** : Hono (fast web framework)
- **Architecture** : Clean Architecture + InversifyJS (DI)
- **Database** : PostgreSQL + TypeORM (EntitySchema, pas decorators)
- **Validation** : Zod + Hono OpenAPI
- **Queue** : pg-boss
- **Tests** : Vitest + TestContainers

### 2.2 Back-Office
- **Framework** : React 19 + Vite
- **Router** : React Router 7
- **Data** : TanStack Query 5 + SDK auto-généré
- **Forms** : SnowForm (@snowpact/snowform)
- **Tables** : SnowTable (@snowpact/snowtable)
- **UI** : Shadcn/UI + Tailwind CSS
- **i18n** : i18next (FR par défaut)

### 2.3 SDK Generation (Orval)
- **Input** : OpenAPI JSON généré par le backend
- **Output** : Types TypeScript + fonctions API typées
- **Commande** : `pnpm generate-sdk`

---

## 3. Génération SDK avec Orval

### 3.1 Workflow
```
Backend (Hono + Zod)
       │
       │ pnpm generate-sdk
       ▼
openapi.json (auto-généré)
       │
       │ Orval lit le spec
       ▼
packages/sdk/src/
├── admin/           # AdminApi (routes /admin/*)
├── protected/       # ProtectedApi (routes /protected/*)
├── public/          # PublicApi (routes /public/*)
└── models/          # Types TypeScript
```

### 3.2 Convention OperationId

L'OperationId dans les routes backend détermine le nom de la fonction SDK.

**Format** : `{Scope}{Entity}{Action}`

| Backend OperationId | Fonction SDK générée |
|---------------------|---------------------|
| `AdminBlogpostCreate` | `AdminApi.adminBlogpostCreate()` |
| `AdminBlogpostGetAll` | `AdminApi.adminBlogpostGetAll()` |
| `PublicBlogpostGetOne` | `PublicApi.publicBlogpostGetOne()` |
| `ProtectedUserUpdate` | `ProtectedApi.protectedUserUpdate()` |

### 3.3 Schémas Zod Exportés

Orval génère aussi les schémas Zod pour les formulaires :

```typescript
// Importable dans le front
import {
  zodAdminBlogpostCreateBody,  // Schéma Zod du body
  AdminBlogpostCreate200       // Type de réponse
} from '@packages/sdk';
```

---

## 4. Architecture Backend

### 4.1 Structure des Couches

```
backend/src/
├── domain/              # AUCUNE dépendance externe
│   ├── entities/        # {entity}.entity.ts, .interface.ts, .factory.ts
│   └── interfaces/      # Contrats repositories + adapters
│
├── application/         # Dépend de domain/ UNIQUEMENT
│   ├── useCases/        # {action}.useCase.ts, .interface.ts, .test.ts, .mock.ts
│   ├── services/        # Services métier réutilisables
│   └── errors/          # AppError + codes
│
├── adapters/            # Dépend de domain/ + infrastructure/
│   ├── repositories/    # Implémentations TypeORM
│   └── [services]/      # mailSender, objectStorage, etc.
│
├── infrastructure/      # Dépend de domain/ UNIQUEMENT
│   ├── database/        # Schema, migrations, client
│   └── [integrations]/  # stripe, mailer, pgboss, etc.
│
├── entrypoints/         # Peut importer TOUT
│   └── api/routes/      # {scope}/{action}/index.ts + schema.ts
│
└── configuration/
    └── di/              # types.ts, mainContainer.ts, *Container.ts
```

### 4.2 Règles de Dépendance (SPEC-DEP-01)

```
COUCHE           PEUT IMPORTER
───────────────────────────────
domain/          (rien)
application/     domain/
infrastructure/  domain/
adapters/        domain/, infrastructure/
entrypoints/     Tout
configuration/   Tout
```

### 4.3 Conventions de Nommage

| Élément | Convention | Exemple |
|---------|------------|---------|
| Interface | Suffixe `Interface` obligatoire | `BlogpostInterface` |
| Use Case méthode | `execute{Action}` | `executeCreateBlogpost()` |
| Use Case input | `Execute{Action}Options` | `ExecuteCreateBlogpostOptions` |
| Repository mock | `get{Entity}RepositoryMock()` | `getBlogpostRepositoryMock()` |
| Route fichier | `{scope}/{action}/index.ts` | `admin/blogpostCreate/index.ts` |
| Schema fichier | `{scope}/{action}/schema.ts` | `admin/blogpostCreate/schema.ts` |

### 4.4 Pattern Endpoint Minimal (SPEC-PATTERN-01)

Un endpoint contient **UNIQUEMENT** :
1. Extraction données validées (`c.req.valid()`)
2. Récupération use case via DI
3. Appel use case
4. Sérialisation + retour

```typescript
blogpostCreateRoute.openapi(routeDefinition, async (c) => {
  const data = c.req.valid('json');
  const useCase = mainContainer.get<CreateBlogpostUseCaseInterface>(TYPES.CreateBlogpostUseCase);
  const id = await useCase.executeCreateBlogpost({ blogpostData: data });
  return c.json(successResponse(c, AppSuccessCodes.BLOGPOST_CREATED, { id }), HttpStatuses.CREATED);
});
```

**INTERDIT** : try/catch, logique métier, accès repository direct, vérifications auth manuelles.

### 4.5 Codes d'Erreur (SPEC-NAMING-05)

Format : `{HTTP_PREFIX}_{SUBCODE}`

| Préfixe | HTTP Status |
|---------|-------------|
| `BAD_REQUEST_*` | 400 |
| `UNAUTHORIZED_*` | 401 |
| `FORBIDDEN_*` | 403 |
| `NOT_FOUND_*` | 404 |
| `CONFLICT_*` | 409 |
| `INTERNAL_SERVER_ERROR_*` | 500 |

Exemples : `NOT_FOUND_USER`, `CONFLICT_EMAIL_TAKEN`, `BAD_REQUEST_INVALID_DATA`

---

## 5. Architecture Back-Office

### 5.1 Structure des Dossiers

```
back-office/src/
├── api/
│   ├── hooks/           # React Query hooks custom
│   └── utils.ts         # getErrorsFromAPI()
│
├── components/
│   ├── atoms/           # Input, Select, DatePicker, etc.
│   ├── molecules/       # RichTextEditor, MediaLibrary, ConfirmDialog
│   ├── organisms/
│   │   ├── forms/       # Formulaires SnowForm
│   │   ├── dataTables/  # Tables SnowTable
│   │   └── scaffolding/ # TopBar, SideView, AppSidebar
│   ├── shadcn/          # Composants Shadcn/UI
│   └── templates/       # DashboardLayout, DashboardPageLayout
│
├── configs/
│   ├── api.ts           # AdminApi, ProtectedApi, PublicApi
│   ├── axios.ts         # Intercepteurs (auth, toasts, refresh)
│   ├── cacheKeys.ts     # Factory CacheKeys
│   ├── setupSnowForm.tsx
│   └── setupSnowTable.tsx
│
├── containers/
│   ├── pages/           # Pages (BlogpostListPage, UserListPage, etc.)
│   ├── guards/          # ProtectedRoute, PublicRoute
│   └── router/          # Configuration React Router
│
├── contexts/            # AuthContext
├── hooks/               # useSideView, etc.
└── locales/             # Traductions i18n
```

### 5.2 Layout System

**DashboardLayout** : Layout principal avec sidebar
```typescript
<DashboardLayout>
  <AppSidebar />      {/* Menu gauche */}
  <SidebarInset>      {/* Contenu principal */}
    <Outlet />
  </SidebarInset>
</DashboardLayout>
```

**DashboardPageLayout** : Wrapper de page avec TopBar + SideView
```typescript
<DashboardPageLayout
  title="Blogposts"
  topActions={<Button onClick={openCreate}>Créer</Button>}
  sideView={sideViewState.isOpen && <BlogpostForm />}
  sideViewTitle="Nouveau blogpost"
  onCloseSideView={closeSideView}
>
  <BlogpostTable onEdit={openEdit} />
</DashboardPageLayout>
```

**SideView** : Panel latéral droit pour formulaires (pas de modales pour CRUD)

### 5.3 Pattern Table (SnowTable)

```typescript
import { SnowClientDataTable, SnowColumnConfig } from '@snowpact/snowtable';

const columnConfig: SnowColumnConfig<BlogpostType>[] = [
  { key: 'title' },
  { key: 'status', label: 'Statut' },
  { key: 'createdAt', render: item => formatDate(item.createdAt) },
  { key: 'id', meta: { defaultHidden: true } },
];

<SnowClientDataTable
  queryKey={CacheKeys.BLOGPOSTS()}
  fetchAllItemsEndpoint={async () => {
    const { data } = await AdminApi.adminBlogpostGetAll();
    return data.blogposts;
  }}
  columnConfig={columnConfig}
  actions={[
    { type: 'click', icon: Edit, label: 'Modifier', onClick: onEdit },
    {
      type: 'endpoint',
      icon: Trash2,
      label: 'Supprimer',
      endpoint: item => AdminApi.adminBlogpostDelete(item.id),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: CacheKeys.BLOGPOSTS() }),
      confirm: { title: 'Confirmer la suppression', confirmDestructive: true },
    },
  ]}
  enableGlobalSearch
  enablePagination
  enableSorting
/>
```

**Actions disponibles** :
- `type: 'click'` : Navigation ou callback
- `type: 'endpoint'` : Mutation API avec confirmation optionnelle
- `confirm.content` : Formulaire custom dans dialog

### 5.4 Pattern Form (SnowForm)

```typescript
import { SnowForm } from '@snowpact/snowform';
import { zodAdminBlogpostCreateBody } from '@packages/sdk';

<SnowForm
  schema={zodAdminBlogpostCreateBody}           // Schéma Zod du SDK
  fetchDefaultValuesEndpoint={async () => {     // Mode édition
    const { data } = await AdminApi.adminBlogpostGetOne(id);
    return data.blogpost;
  }}
  onSubmit={async values => {
    await AdminApi.adminBlogpostCreate(values);
  }}
  onSuccess={() => {
    queryClient.invalidateQueries({ queryKey: CacheKeys.BLOGPOSTS() });
    closeSideView();
  }}
  onSubmitError={(setErrors, error) => {
    setErrors(getErrorsFromAPI(error));         // Mapping erreurs backend
  }}
  overrides={{
    content: { type: 'rich-text' },
    imageUrl: { type: 'media-library', emptyAsNull: true },
    status: {
      type: 'select',
      options: [
        { value: 'draft', label: 'Brouillon' },
        { value: 'published', label: 'Publié' },
      ],
    },
  }}
/>
```

**Mapping Zod → Composant** :
| Type Zod | Composant |
|----------|-----------|
| `z.string()` | Input text |
| `z.string().email()` | Input email |
| `z.number()` | NumberInput |
| `z.boolean()` | Switch |
| `z.date()` | DatePicker |
| `z.enum()` | Select |

**Overrides disponibles** :
- `type: 'password'` → PasswordInput
- `type: 'textarea'` → Textarea
- `type: 'rich-text'` → TipTap editor
- `type: 'media-library'` → Image picker
- `type: 'hidden'` → input hidden
- `render: (props) => <Custom />` → Composant custom

### 5.5 CacheKeys Factory

```typescript
// configs/cacheKeys.ts
export const CacheKeys = {
  USERS: () => ['users'] as const,
  USER: (id: string) => ['user', id] as const,
  BLOGPOSTS: () => ['blogposts'] as const,
  BLOGPOST: (id: string) => ['blogpost', id] as const,
};
```

### 5.6 API Configuration

```typescript
// configs/api.ts
import { getAdminApiCollection, getPublicApiCollection } from '@packages/sdk';
import axios from './axios';

export const AdminApi = getAdminApiCollection(axios);
export const PublicApi = getPublicApiCollection(axios);
export const ProtectedApi = getProtectedApiCollection(axios);
```

### 5.7 Axios Interceptors

L'intercepteur gère automatiquement :
- **Auth** : Ajout Bearer token
- **i18n** : Header Accept-Language
- **Toasts** : Succès/erreurs affichés automatiquement
- **Refresh** : Renouvellement token 401

---

## 6. Commandes pnpm

### 6.1 Depuis la Racine

```bash
# Backend
pnpm dev:be              # Dev server (port 8080)
pnpm test:be             # Tous les tests
pnpm test:be:unit        # Tests unitaires uniquement
pnpm test:be:integration # Tests intégration (TestContainers)
pnpm build:be            # Build production

# Back-Office
pnpm dev:bo              # Dev server (port 3001)
pnpm build:bo            # Build production

# Database
pnpm start:database      # Docker PostgreSQL + Adminer
pnpm migration:run       # Exécuter migrations
pnpm migration:generate  # Générer migration
pnpm fixtures:load       # Charger données test

# SDK
pnpm generate-sdk        # Générer SDK depuis OpenAPI
```

### 6.2 Validation Backend

**Obligatoire après toute modification** :
```bash
pnpm test:be && pnpm build:be
```

---

## 7. Spécifications Nommées

### Architecture
- **SPEC-DEP-01** : Hiérarchie des imports entre couches
- **SPEC-PATTERN-01** : Entrypoint minimal (Zod + UseCase + Serialize)

### Nommage
- **SPEC-NAMING-01** : Suffixe `Interface` obligatoire
- **SPEC-NAMING-02** : Méthode use case `execute{Action}`
- **SPEC-NAMING-03** : Repository `{Entity}Repository` + mock `get{Entity}RepositoryMock()`
- **SPEC-NAMING-04** : OperationId `{Scope}{Entity}{Action}`
- **SPEC-NAMING-05** : Codes erreur `{HTTP_PREFIX}_{SUBCODE}`

### Patterns
- **SPEC-FORM-01** : SnowForm avec schéma SDK + overrides
- **SPEC-TABLE-01** : SnowTable avec actions click/endpoint
- **SPEC-LAYOUT-01** : DashboardLayout + DashboardPageLayout + SideView

### Anti-patterns
- **ANTI-01** : Logique métier dans entrypoint
- **ANTI-02** : Try/catch dans endpoint
- **ANTI-03** : Auth dans use case (doit être dans middleware router)
- **ANTI-04** : Données hardcodées dans tests (utiliser factories)

---

## 8. Points d'Attention Migration

### 8.1 Backend
1. Respecter la structure de dossiers exacte
2. Toujours 4 fichiers par use case (`.ts`, `.interface.ts`, `.test.ts`, `.mock.ts`)
3. OperationId cohérent pour génération SDK propre
4. Middleware auth au niveau router, jamais dans endpoint

### 8.2 Back-Office
1. Configurer `setupSnowForm.tsx` avec les composants Shadcn
2. Configurer `setupSnowTable.tsx`
3. Créer `CacheKeys` factory dès le début
4. Utiliser SideView pour CRUD, ConfirmDialog pour actions

### 8.3 SDK
1. `pnpm generate-sdk` après chaque modification d'endpoint
2. Importer les types et schémas Zod du SDK dans le front
3. Ne jamais écrire de types manuels pour les API

---

## 9. Fichiers de Référence

### Backend
- `backend/src/configuration/di/types.ts` - Symboles DI
- `backend/src/application/errors/app.error.codes.ts` - Codes erreur
- `backend/src/entrypoints/api/routes/` - Exemples routes

### Back-Office
- `back-office/src/configs/setupSnowForm.tsx` - Config formulaires
- `back-office/src/configs/cacheKeys.ts` - Cache keys factory
- `back-office/src/components/templates/` - Layouts

### Documentation
- `.claude/backend/architecture.md`
- `.claude/backend/endpoints.md`
- `.claude/back-office/datatable.md`
- `.claude/front/form.md`

---

**Document de référence pour migration**
**Version** : TARGET_SPECS_v1.md

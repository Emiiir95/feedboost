# Guide de Développement pour LLMs - Feedboost Backend

## Architecture Clean Architecture

Ce projet suit une **Clean Architecture** avec injection de dépendances (InversifyJS). 

### Structure des Couches

```
src/
├── domain/              # Couche Domaine (entités, interfaces génériques)
├── application/         # Couche Application (use cases, services)
├── adapters/           # Couche Adapters (pont entre domain et infrastructure)
├── infrastructure/     # Couche Infrastructure (implémentations spécifiques)
├── entrypoints/        # Couche Entrypoints (API routes, jobs, etc.)
└── configuration/      # Configuration transversale (DI, config)
```

### Flux de Développement Standard

**Pour créer une nouvelle fonctionnalité, suivre cet ordre :**

1. **Interface Domain** (`domain/interfaces/`)
2. **Use Case** (`application/useCases/`)
3. **Infrastructure** (si nécessaire, `infrastructure/`)
4. **Adapter** (`adapters/`)
5. **Injection DI** (`configuration/di/`)
6. **Entrypoint** (`entrypoints/api/routes/`)

### Différence Adapters vs Infrastructure

#### **Infrastructure** (`infrastructure/`)
- Implémentations **spécifiques** aux services externes
- Contient la logique technique spécifique (Google Places, Stripe, etc.)
- Peut être remplacée facilement (Google Places → Mapbox)

#### **Adapters** (`adapters/`)
- **Pont** entre les interfaces génériques du domain et l'infrastructure
- Transforme les données entre les formats domain et infrastructure
- Permet de changer d'infrastructure sans impacter le domain

**Exemple Places :**
```
Domain Interface (générique) → Adapter → Infrastructure (Google-specific)
PlacesInterface → PlacesAdapter → GooglePlacesInfrastructure
```

### 1. Créer une Interface Domain

Les interfaces du domain doivent être **génériques** et **agnostiques** du service :

```typescript
// domain/interfaces/places.interface.ts (✅ générique)
export interface PlacesInterface {
  autocomplete(options: PlacesAutocompleteOptions): Promise<PlaceSuggestion[]>;
}

// ❌ Pas ça (spécifique à Google)
export interface GooglePlacesInterface {
  autocomplete(options: GoogleOptions): Promise<GoogleSuggestion[]>;
}
```

### 2. Créer une Infrastructure

```typescript
// infrastructure/googlePlaces/googlePlaces.infrastructure.ts
export interface GooglePlacesInfrastructureInterface {
  getAutocomplete(input: string): Promise<GoogleApiResponse[]>;
}

@injectable()
export class GooglePlacesInfrastructure implements GooglePlacesInfrastructureInterface {
  // Logique spécifique Google Places API
}
```

### 3. Créer un Adapter

```typescript
// adapters/places/places.adapter.ts
@injectable()
export class PlacesAdapter implements PlacesInterface {
  constructor(
    @inject(TYPES.GooglePlacesInfrastructure) private googleInfra: GooglePlacesInfrastructureInterface,
  ) {}

  async autocomplete(options: PlacesAutocompleteOptions): Promise<PlaceSuggestion[]> {
    // Appel à l'infrastructure
    const googleResults = await this.googleInfra.getAutocomplete(options.input);
    
    // Transformation vers le format domain
    return googleResults.map(result => ({
      placeId: result.place_id,
      description: result.description,
      types: result.types,
    }));
  }
}
```

### 4. Créer un Use Case

Structure d'un use case :
```typescript
// application/useCases/[feature]/[action]/[action].useCase.interface.ts
export interface ActionUseCaseInterface {
  executeAction(options: ExecuteActionOptions): Promise<ResultType>;
}

// application/useCases/[feature]/[action]/[action].useCase.ts
@injectable()
export class ActionUseCase implements ActionUseCaseInterface {
  constructor(
    @inject(TYPES.SomeAdapter) private adapter: AdapterInterface,
    @inject(TYPES.Logger) private logger: LoggerInterface,
  ) {}

  async executeAction(options: ExecuteActionOptions): Promise<ResultType> {
    // Logique métier
  }
}
```

### 5. Injection de Dépendances

**Types** (`configuration/di/types.ts`) :
```typescript
const TYPES = {
  // Use Cases
  ActionUseCase: Symbol.for('ActionUseCase'),
  
  // Adapters
  Places: Symbol.for('Places'),
  
  // Infrastructure
  GooglePlacesInfrastructure: Symbol.for('GooglePlacesInfrastructure'),
};
```

**Containers** :
```typescript
// adaptersContainer.ts
bind<PlacesInterface>(TYPES.Places).to(PlacesAdapter);

// infraContainer.ts  
bind<GooglePlacesInfrastructureInterface>(TYPES.GooglePlacesInfrastructure).to(GooglePlacesInfrastructure);

// useCaseContainer.ts
bind<ActionUseCaseInterface>(TYPES.ActionUseCase).to(ActionUseCase);
```

### 6. Entrypoints

Structure d'un endpoint :
```typescript
// entrypoints/api/routes/[public|admin]/[endpoint]/index.ts
import { createRoute } from '@hono/zod-openapi';
import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import {
  jsonSuccessResponse,
  jsonSuccessGetResponse,
  jsonErrorResponse,
  AppSuccessCodes,
  AppErrorCodes,
} from '@/entrypoints/api/helpers/hono.helper';

// Pour un GET endpoint (retourne des données)
const getRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['public'],
  operationId: 'actionName',
  request: { query: schema.query },
  responses: {
    200: jsonSuccessGetResponse(schema.response),           // GET: juste le schéma
    404: jsonErrorResponse(AppErrorCodes.NOT_FOUND),        // Erreur simple
  },
});

// Pour un POST/PUT/DELETE endpoint (mutation avec message de succès i18n)
const createRoute = createRoute({
  method: 'post',
  path: '/',
  tags: ['admin'],
  operationId: 'createAction',
  request: { body: { content: { 'application/json': { schema: schema.body } } } },
  responses: {
    201: jsonSuccessResponse(AppSuccessCodes.ENTITY_CREATED, schema.response),  // Mutation: code i18n + schéma
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
  },
});

routeHandler.openapi(getRoute, async (c) => {
  const useCase = mainContainer.get<ActionUseCaseInterface>(TYPES.ActionUseCase);
  const result = await useCase.executeAction(options);
  return c.json(result, HttpStatuses.OK);
});
```

#### Helpers de réponse OpenAPI

| Helper | Usage | Exemple |
|--------|-------|---------|
| `jsonSuccessGetResponse(schema)` | GET endpoints (retourne des données) | `200: jsonSuccessGetResponse(userSchema)` |
| `jsonSuccessResponse(code, schema?)` | POST/PUT/DELETE (mutation avec message i18n) | `201: jsonSuccessResponse(AppSuccessCodes.USER_CREATED)` |
| `jsonErrorResponse(code)` | Erreurs (code i18n traduit) | `404: jsonErrorResponse(AppErrorCodes.NOT_FOUND)` |
| `jsonErrorResponse([codes])` | Erreurs multiples possibles | `400: jsonErrorResponse([AppErrorCodes.BAD_REQUEST, AppErrorCodes.VALIDATION])` |

**Note** : Les codes `AppSuccessCodes` et `AppErrorCodes` sont traduits automatiquement via i18n selon le header `Accept-Language`.

### Schemas

Créer `schema.ts` pour chaque endpoint avec validation Zod :
```typescript
// entrypoints/api/routes/[public|admin]/[endpoint]/schema.ts
import { z } from '@hono/zod-openapi';

const querySchema = z.object({
  param: z.string().optional(),
});

const responseSchema = z.object({
  data: z.array(z.object({
    id: z.string(),
    name: z.string(),
  })),
});

export const endpointSchema = {
  query: querySchema,
  response: responseSchema,
};
```

### Variables d'Environnement

Pour ajouter une nouvelle variable d'environnement :

1. **Interface** : Ajouter dans `domain/interfaces/envConfig.interface.ts`
2. **Implémentation** : Ajouter dans `adapters/envConfig/envConfig.ts`
   - Propriété readonly
   - Assignment dans le constructor
   - Validation Zod dans ConfigParser

**Exemple :**
```typescript
// Interface
googlePlacesApiKey: string;

// Implementation
readonly googlePlacesApiKey: string;
this.googlePlacesApiKey = config.GOOGLE_PLACES_API_KEY;

// Zod validation
GOOGLE_PLACES_API_KEY: z.string(),
```

### Patterns Importants

1. **Injection de dépendances** : Utiliser `@inject(TYPES.Service)` dans les constructeurs
2. **Interfaces génériques** : Le domain ne doit pas connaître les implémentations spécifiques
3. **Separation of Concerns** : Infrastructure ≠ Adapters ≠ Domain
4. **Logging** : Injecter `LoggerInterface` pour les logs
5. **Validation** : Utiliser Zod pour la validation des schemas
6. **Serializers** : Utiliser des serializers pour formater les réponses
7. **Tests** : Créer des tests unitaires et d'intégration
8. **Nommage** : Être spécifique dans les noms (ex: `GOOGLE_PLACES_API_KEY` plutôt que `GOOGLE_API_KEY`)
9. **Gestion d'erreurs** : Voir `.claude/backend/error-handling.md` - Les use cases lancent `AppError`, le middleware global gère tout automatiquement (pas de try/catch ni .onError() dans les endpoints)
10. **Autorisation** : Voir `.claude/backend/authorization.md` - L'authentification et les permissions sont gérées par les routers (middlewares), pas par les endpoints

---

## Autorisation & Module Access

### Philosophie

**L'authentification et les permissions sont gérées au niveau des routers, pas des endpoints.**

```
Router Level                    Endpoint Level
    │                               │
    │ authorizationMiddleware       │ (aucune vérification)
    │ moduleAccessMiddleware        │
    │──────────────────────────────>│
    │                               │ Extraction données
    │                               │ Appel use case
    │                               │ Retour résultat
```

**Avantages** :
- ✅ DRY : pas de code répétitif dans chaque endpoint
- ✅ Sécurité : impossible d'oublier une vérification
- ✅ Clarté : les permissions sont visibles au niveau du router
- ✅ Testabilité : middlewares testables indépendamment

### Middlewares

#### authorizationMiddleware

Vérifie l'authentification JWT et optionnellement le statut admin.

```typescript
authorizationMiddleware({
  shouldBeAdmin: true,   // Vérifie user.admin === true
  optional: false        // Requiert authentification
})
```

#### moduleAccessMiddleware

Vérifie que l'utilisateur a accès au module demandé (AHI, ISRA).

```typescript
moduleAccessMiddleware({
  requiredModule: ModulePermission.AHI,
  enforcePermissions: true  // Applique la vérification
})
```

### Structure des Routers

```
routes/
├── ahi/
│   ├── admin/       → authorizationMiddleware({ shouldBeAdmin: true }) + moduleAccessMiddleware({ AHI })
│   ├── protected/   → authorizationMiddleware({ shouldBeAdmin: false }) + moduleAccessMiddleware({ AHI })
│   └── public/      → (pas de middleware)
├── isra/
│   └── (même structure)
└── shared/
    ├── admin/       → authorizationMiddleware({ shouldBeAdmin: true })
    ├── protected/   → authorizationMiddleware({ shouldBeAdmin: false })
    └── public/      → (pas de middleware)
```

### Exemple d'Endpoint Simplifié

**Les endpoints n'ont plus besoin de vérifier l'authentification :**

```typescript
// ❌ AVANT (code dupliqué dans chaque endpoint)
route.openapi(routeDefinition, async (c) => {
  const currentUser = c.get('currentUser');

  // Vérifications répétitives
  if (!currentUser) {
    return c.json(defaultUnauthorizedResponse(c), HttpStatuses.UNAUTHORIZED);
  }
  if (!currentUser.admin) {
    return c.json(defaultForbiddenResponse(c), HttpStatuses.FORBIDDEN);
  }

  // Logique métier
  const useCase = mainContainer.get(TYPES.CreateCampaignUseCase);
  await useCase.execute(data);
  return c.json(successResponse(c, AppSuccessCodes.ENTITY_CREATED), HttpStatuses.CREATED);
});

// ✅ APRÈS (simplifié - auth gérée par le router)
route.openapi(routeDefinition, async (c) => {
  const data = c.req.valid('json');

  // Directement la logique métier
  const useCase = mainContainer.get(TYPES.CreateCampaignUseCase);
  await useCase.execute(data);

  return c.json(successResponse(c, AppSuccessCodes.ENTITY_CREATED), HttpStatuses.CREATED);
});
```

### Accès au currentUser

Quand l'endpoint a besoin de l'utilisateur connecté (ex: pour l'audit) :

```typescript
route.openapi(routeDefinition, async (c) => {
  const data = c.req.valid('json');
  const currentUser = c.get('currentUser');  // Garanti non-null par le middleware

  const useCase = mainContainer.get(TYPES.CreateTravelUseCase);
  await useCase.execute({
    ...data,
    createdBy: currentUser.id,  // Utilisable directement
  });

  return c.json(successResponse(c, AppSuccessCodes.ENTITY_CREATED), HttpStatuses.CREATED);
});
```

### Anti-patterns à Éviter

```typescript
// ❌ MAUVAIS - Vérifications manuelles (dupliquées et risquées)
if (!currentUser) {
  return c.json({ error: 'Unauthorized' }, 401);
}
if (!currentUser.admin) {
  return c.json({ error: 'Forbidden' }, 403);
}

// ❌ MAUVAIS - Import de helpers inutiles
import { defaultForbiddenResponse, defaultUnauthorizedResponse } from '@/helpers';

// ✅ BON - Faire confiance au middleware du router
const currentUser = c.get('currentUser');  // Garanti par le middleware
```

### Fichiers de Référence

- **authorizationMiddleware** : `entrypoints/api/middlewares/authorization/authorization.middleware.ts`
- **moduleAccessMiddleware** : `entrypoints/api/middlewares/moduleAccess/moduleAccess.middleware.ts`
- **AHI Admin Router** : `entrypoints/api/routes/ahi/admin/admin.router.ts`
- **Documentation complète** : `.claude/backend/authorization.md`

### Avantages de cette Architecture

- **Flexibilité** : Remplacer Google Places par Mapbox ne change que l'infrastructure
- **Testabilité** : Mocker facilement les adapters et l'infrastructure
- **Maintenabilité** : Séparation claire des responsabilités
- **Évolutivité** : Ajouter de nouveaux services sans impacter l'existant

### Structure des Dossiers

```
feature/
├── domain/interfaces/
│   └── places.interface.ts (générique)
├── infrastructure/googlePlaces/
│   └── googlePlaces.infrastructure.ts (spécifique)
├── adapters/places/
│   └── places.adapter.ts (pont)
├── application/useCases/location/
│   └── googleAutocomplete/
│       ├── googleAutocomplete.useCase.interface.ts
│       └── googleAutocomplete.useCase.ts
└── entrypoints/api/routes/public/googleAutocomplete/
    ├── index.ts
    └── schema.ts
```

### Exemples de Référence

- **Use Cases** : `application/useCases/campaign/getCampaigns/`
- **Entrypoints** : `entrypoints/api/routes/public/campaignGetAll/`
- **DI Configuration** : `configuration/di/`
- **Places Example** : 
  - Domain: `domain/interfaces/places.interface.ts`
  - Infrastructure: `infrastructure/googlePlaces/`
  - Adapter: `adapters/places/`
  - Use Case: `application/useCases/location/googleAutocomplete/`

Cette architecture garantit la séparation des responsabilités, la testabilité et la maintenabilité du code. 
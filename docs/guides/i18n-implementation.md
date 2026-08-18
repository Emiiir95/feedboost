# Plan d'implémentation i18n

Ce document décrit l'implémentation de l'internationalisation (i18n) dans le projet Feedboost, de la base de données au frontend.

## 📊 Base de données

### Structure des données

Nous utilisons une approche hybride avec **langue principale + contenu i18n en JSON**.

#### Langue principale

Les champs principaux de l'entité (ex: `Travel`, `TravelPackage`) sont stockés dans la langue principale (français par défaut) :

```typescript
interface TravelInterface {
  id: string;
  title: string;                    // Langue principale (FR)
  shortDescription: string | null;  // Langue principale (FR)
  content: string | null;           // Langue principale (FR)
  // ... autres champs
}
```

#### Contenu i18n (JSONB)

Le contenu traduit est stocké dans un champ JSONB `i18n_content` :

```sql
i18n_content JSONB NULL
```

Structure du JSON :
```json
{
  "tr": {
    "title": "Titre en turc",
    "shortDescription": "Description courte en turc",
    "content": "Contenu en turc",
    "disclaimer": "Avertissement en turc",
    "options": ["Option 1", "Option 2"],
    "program": [
      {
        "title": "Jour 1",
        "description": "Description jour 1"
      }
    ]
  },
  "en": {
    "title": "Title in English",
    // ...
  }
}
```

**Avantages de cette approche :**
- ✅ Simple à implémenter
- ✅ Pas de jointures supplémentaires
- ✅ Facile à étendre avec de nouvelles langues
- ✅ Performant (JSONB indexable dans PostgreSQL)

**Inconvénients :**
- ⚠️ Pas de validation au niveau SQL
- ⚠️ Plus difficile à requêter directement en SQL

## 🔧 Backend - Mise à jour (Update)

### Méthode `updateI18nContent`

Pour mettre à jour le contenu i18n, nous utilisons la fonction PostgreSQL `jsonb_set` :

```typescript
async updateI18nContent(
  travelId: string,
  language: TravelI18nSupportedLanguage,
  content: TravelContentTranslationItemInterface,
): Promise<void> {
  await this.repository
    .createQueryBuilder()
    .update()
    .set({
      i18nContent: () => `jsonb_set(COALESCE(i18n_content, '{}'::jsonb), ARRAY[:language], :newContent::jsonb, true)`,
    })
    .setParameter('language', language)
    .setParameter('newContent', JSON.stringify(content))
    .where('id = :travelId', { travelId })
    .execute();
}
```

Cette méthode :
- Utilise `COALESCE` pour créer un objet vide si `i18n_content` est NULL
- Utilise `jsonb_set` pour mettre à jour uniquement la clé de langue spécifiée
- Préserve les autres langues existantes

**Exemple d'utilisation :**
```typescript
await travelRepository.updateI18nContent('travel-id', 'tr', {
  title: 'Nouveau titre en turc',
  shortDescription: 'Nouvelle description',
  content: 'Nouveau contenu',
  // ...
});
```

## 🎨 Back-Office - Gestion des traductions

### Formulaire séparé pour les traductions

Dans le back-office, nous avons choisi de **séparer la gestion des traductions** du formulaire principal de création/édition.

#### Formulaire principal

Le formulaire principal (`TravelForm`) gère uniquement les champs de la langue principale (français) :

```typescript
// TravelForm.tsx - Gère uniquement les champs FR
<MagicForm
  schema={zodIsraAdminTravelCreateBody}
  // ... champs : title, shortDescription, content, etc. (tous en FR)
/>
```

#### Formulaire i18n séparé

Un formulaire dédié (`TravelI18nContentForm`) permet de gérer les traductions pour chaque langue :

```typescript
// TravelI18nContentForm.tsx
export const TravelI18nContentForm = ({ 
  travelId, 
  language,  // 'tr', 'en', etc.
  onSubmitSuccess 
}: TravelI18nContentFormProps) => {
  return (
    <MagicForm
      schema={zodIsraAdminTravelI18nContentUpdateBody}
      fetchDefaultValuesEndpoint={() => getTravelI18nContent(travelId, language)}
      submitEndpoint={async values => {
        await IsraAdminApi.israAdminTravelI18nContentUpdate(travelId, language, values);
      }}
      // ... champs traduits : title, shortDescription, content, etc.
    />
  );
};
```

**Avantages de cette séparation :**
- ✅ **Clarté** : distinction claire entre contenu principal et traductions
- ✅ **UX** : l'admin peut gérer les traductions indépendamment
- ✅ **Flexibilité** : possibilité d'ajouter des traductions après la création
- ✅ **Simplicité** : le formulaire principal reste simple et focalisé

**Workflow typique :**
1. Créer/modifier un `Travel` avec le formulaire principal (langue FR)
2. Ouvrir l'onglet/panneau de traduction pour la langue souhaitée (ex: TR)
3. Remplir le formulaire i18n avec les traductions
4. Sauvegarder → Le contenu est stocké dans `i18n_content` via `updateI18nContent`

## 🔍 Backend - Récupération (Get) avec Accept-Language

### Middleware `acceptLanguageMiddleware`

Pour éviter de passer la langue dans chaque endpoint, nous utilisons un middleware Hono qui extrait la langue depuis deux sources :

1. **Query parameter `ln`** (priorité haute, **GET uniquement**) - supprimé de l'URL après extraction
2. **Header `Accept-Language`** (fallback pour toutes les requêtes)

**Important** : Le paramètre `ln` n'est traité que pour les requêtes GET car :
- Les GET sont utilisés pour lire des données (SSR, liens, navigation)
- Les POST/PUT/DELETE doivent utiliser le header `Accept-Language`
- Modifier l'URL pour les requêtes avec body peut causer des problèmes de validation

```typescript
const LANG_QUERY_PARAM = 'ln';  // Évite les conflits avec routes utilisant 'lang'

export const acceptLanguageMiddleware = createMiddleware<CustomEnvInterface>(async (c, next) => {
  let languageCode: string | null = null;
  const isGetRequest = c.req.method === 'GET';

  // 1. Check query parameter first (highest priority, GET only)
  if (isGetRequest) {
    const url = new URL(c.req.url);
    const langFromQuery = url.searchParams.get(LANG_QUERY_PARAM);

    if (langFromQuery) {
      languageCode = langFromQuery.toLowerCase();
      url.searchParams.delete(LANG_QUERY_PARAM);
      // Recrée la requête sans le paramètre ln
      const cleanedRequest = new Request(url.toString(), {
        method: c.req.raw.method,
        headers: c.req.raw.headers,
      });
      (c.req as unknown as { raw: Request }).raw = cleanedRequest;
    }
  }

  // 2. Fall back to Accept-Language header (for all requests)
  if (!languageCode) {
    const acceptLanguageHeader = c.req.header('Accept-Language');
    if (acceptLanguageHeader) {
      languageCode = extractLanguageCode(acceptLanguageHeader);
    }
  }

  c.set('userLanguage', languageCode);

  // Créer un traducteur scoped pour cette requête (thread-safe)
  const translator = i18n.createScopedTranslator(languageCode);
  c.set('translator', translator);

  await next();
});
```

Le middleware :
1. Pour les requêtes GET : vérifie d'abord le query param `ln` (ex: `?ln=tr`)
2. Si présent (GET), le supprime de l'URL pour que les validators ne le rejettent pas
3. Pour toutes les requêtes sans `ln` : lit le header `Accept-Language` (ex: `"fr-FR,fr;q=0.9,en;q=0.8"`)
4. Extrait le code langue principal (2 lettres : `"fr"`, `"tr"`, etc.)
5. Stocke la langue dans le contexte Hono via `c.set('userLanguage', languageCode)`
6. Crée un **traducteur scoped** (thread-safe) et le stocke dans `c.set('translator', translator)`

**Note sur les traducteurs scoped** : Chaque requête obtient son propre traducteur fixé à une langue, ce qui évite les race conditions quand plusieurs requêtes concurrentes utilisent différentes langues.

**Enregistrement du middleware :**
```typescript
app
  .use(requestIdMiddleware)
  .use(acceptLanguageMiddleware)  // ← Ajouté ici
  .use(authenticationMiddleware)
  .route('/api', routes);
```

### Philosophie : Ne jamais retourner `i18nContent`

**Principe fondamental :** Le champ `i18nContent` n'est **jamais retourné** dans les réponses API. C'est un détail d'implémentation interne à la base de données.

À la place, selon le header `Accept-Language`, le serializer **modifie les champs concernés** directement dans la réponse. Le client reçoit toujours la même structure, mais avec les valeurs traduites.

**Exemple concret :**

Si un `Travel` a :
- `title: "Voyage en Turquie"` (langue principale FR)
- `i18nContent: { tr: { title: "Türkiye'ye Yolculuk" } }`

Avec `Accept-Language: tr`, la réponse sera :
```json
{
  "id": "...",
  "title": "Türkiye'ye Yolculuk",  // ← Modifié depuis i18nContent
  "shortDescription": "...",
  // ... pas de champ i18nContent
}
```

Avec `Accept-Language: fr` (ou aucun header), la réponse sera :
```json
{
  "id": "...",
  "title": "Voyage en Turquie",  // ← Langue principale
  "shortDescription": "...",
  // ... pas de champ i18nContent
}
```

### Serializers avec `i18nContentPicker`

Dans les serializers, nous utilisons une fonction helper `i18nContentPicker` qui sélectionne automatiquement le contenu traduit ou le contenu par défaut :

```typescript
function i18nContentPicker<T extends keyof Omit<TravelInterface, 'i18nContent'>>(
  travel: TravelInterface,
  key: T,
  language?: string | null,
): TravelInterface[T] {
  if (!language) {
    return travel[key]; // Retourne la langue principale
  }
  
  // Vérifie si le contenu traduit existe pour cette langue
  if (travel.i18nContent?.[language] && key in travel.i18nContent[language]) {
    return travel.i18nContent[language][key] as TravelInterface[T];
  }
  
  // Fallback sur la langue principale
  return travel[key];
}
```

**Utilisation dans le serializer :**
```typescript
export class TravelSerializer {
  static serialize(travel: TravelInterface, language?: string | null): TravelResponseType {
    return {
      id: travel.id,
      title: i18nContentPicker(travel, 'title', language),  // ← Modifie selon la langue
      shortDescription: i18nContentPicker(travel, 'shortDescription', language),
      content: i18nContentPicker(travel, 'content', language),
      // ... autres champs
      // ⚠️ i18nContent n'est JAMAIS inclus dans la réponse
    };
  }
}
```

**Dans les routes :**
```typescript
travelGetAllRoute.openapi(route, async (c) => {
  const userLanguage = c.get('userLanguage');  // ← Récupéré du middleware
  const travels = await getTravelsUseCase.executeGetTravels({ /* ... */ });
  
  const serializedTravels = travels.map((travel) => 
    TravelSerializer.serializeForList(travel, userLanguage)  // ← Passé au serializer
  );
  
  return c.json({ travels: serializedTravels }, HttpStatuses.OK);
});
```

**Avantages de cette approche :**
- ✅ **API cohérente** : même structure de réponse quelle que soit la langue
- ✅ **Sécurité** : le client ne voit jamais la structure interne `i18nContent`
- ✅ **Simplicité** : le frontend n'a pas à gérer la logique de sélection de langue
- ✅ **Performance** : moins de données transférées (pas de JSON complet)

## 🌐 Frontend - Configuration Accept-Language

### Architecture simplifiée avec React Query Meta

Notre implémentation frontend repose sur l'accept-language, avec deux sous-implémentations : 
- côté CSR (client side rendering) : via NEXT_LOCALE et le browser, avec l'instance générale de axios
- côté SSR : en injectant la configuration Axios directement dans React Query via les **meta options**.

### 1. Cookie NEXT_LOCALE pour le Client (CSR)

Le cookie est créé et mis à jour dans le composant `LanguageSwitcher` :

```typescript
const handleChangeLanguage = (newLocale: string) => {
  setCookie('NEXT_LOCALE', newLocale);  // Cookie pour CSR
  router.push(asPath, asPath, { locale: newLocale });
};
```

### 2. Interceptor Axios pour le Client

L'interceptor axios lit automatiquement le cookie côté client :

```typescript
// configs/axios.ts
axiosInstance.interceptors.request.use(
  config => {
    const locale = getCookie('NEXT_LOCALE');
    if (locale) {
      config.headers['Accept-Language'] = locale;
    }
    return config;
  }
);
```

### 3. Configuration SSR avec React Query Meta

**Création de la config SSR** dans `configs/axios.ts` :

```typescript
export const createSSRAxiosConfig = (context: GetServerSidePropsContext) => {
  return {
    baseURL: apiUrl,
    headers: {
      'Accept-Language': context.locale || 'fr',
      'Content-Type': 'application/json',
    },
  };
};
```

**Injection dans QueryClient** via `utils/ssr.ts` :

```typescript
export const prefetchQueries = async <T = any>(
  context: GetServerSidePropsContext,
  callback: (client: QueryClient, params: T) => Promise<void>,
  params: T
): Promise<DehydratedState | null> => {
  // Crée le QueryClient avec la config SSR dans les meta
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        meta: {
          axiosConfig: createSSRAxiosConfig(context),  // ← Injection automatique
        },
      },
    },
  });

  await callback(queryClient, params);
  return dehydrate(queryClient);
};
```

**Helper pour récupérer la config** :

```typescript
// utils/ssr.ts
export const getSSRAxiosConfig = (queryClient: QueryClient): AxiosRequestConfig | undefined => {
  return queryClient.getDefaultOptions().queries?.meta?.axiosConfig as AxiosRequestConfig | undefined;
};
```

### 4. Utilisation dans les Prefetch Hooks

Les hooks de prefetch récupèrent **automatiquement** la config depuis le QueryClient :

```typescript
// api/hooks/useTravelApi.ts
export const prefetchTravels = async (
  queryClient: QueryClient,
  params: Pick<IsraPublicTravelGetAllParams, 'tag' | 'limit' | 'offset'>
) => {
  const { data } = await IsraPublicApi.israPublicTravelGetAll(
    {
      tag: params.tag,
      limit: params.limit,
      offset: params.offset,
    },
    getSSRAxiosConfig(queryClient)  // ← Récupération automatique
  );
  queryClient.setQueryData(['travels', params], data.travels);
};
```

### 5. Utilisation dans les Pages

Dans `getServerSideProps`, il suffit de passer le `context` en premier paramètre :

```typescript
export const getServerSideProps: GetServerSideProps = async context => {
  const translations = await serverSideTranslations(context.locale as string, ['common']);

  const dehydratedState = await prefetchQueries(
    context,  // ← Context en premier (contient locale)
    async client => {
      await prefetchTravels(client, {});
      await prefetchContact(client);
    },
    {}
  );

  return {
    props: {
      ...translations,
      dehydratedState,
    },
  };
};
```

### Avantages de cette approche

- ✅ **Simplicité** : Pas besoin d'`AsyncLocalStorage` ou de gestion manuelle
- ✅ **Automatique** : La config SSR est injectée une seule fois dans le QueryClient
- ✅ **Isolation** : Seuls les prefetch (SSR) sont affectés par la config custom
- ✅ **CSR indépendant** : Le client utilise l'interceptor normal avec cookie
- ✅ **Pas de duplication** : Pas besoin de passer la locale à chaque appel
- ✅ **Type-safe** : TypeScript garantit la cohérence

## 🔮 Alternative : Approche avec tables 1-N

### Architecture alternative

Au lieu d'utiliser JSONB, on pourrait créer une structure de tables relationnelles :

```sql
-- Table principale
CREATE TABLE travel (
  id UUID PRIMARY KEY,
  title_fr VARCHAR NOT NULL,  -- Langue principale
  short_description_fr TEXT,
  -- ... autres champs
);

-- Table de traduction
CREATE TABLE travel_translation (
  id UUID PRIMARY KEY,
  travel_id UUID REFERENCES travel(id),
  language_code VARCHAR(2) NOT NULL,  -- 'tr', 'en', etc.
  title VARCHAR NOT NULL,
  short_description TEXT,
  content TEXT,
  -- ... autres champs traduits
  UNIQUE(travel_id, language_code)
);
```

### Avantages de cette approche

- ✅ **Validation SQL** : contraintes, types, NOT NULL
- ✅ **Requêtes SQL simples** : JOIN classiques
- ✅ **Indexation** : index sur `language_code`, `travel_id`
- ✅ **Intégrité référentielle** : foreign keys
- ✅ **Requêtes optimisées** : le SGBD peut optimiser les JOINs

### Inconvénients

- ⚠️ **Complexité** : plus de tables, plus de migrations
- ⚠️ **Requêtes** : nécessite des JOINs pour récupérer les traductions
- ⚠️ **Migrations** : plus complexes (ajout d'une langue = nouvelle colonne ou nouvelle table)
- ⚠️ **Performance** : JOINs supplémentaires à chaque requête

### Quand utiliser cette approche ?

Cette approche serait préférable si :
- On a besoin de requêter directement en SQL sur les traductions
- On a besoin de validation stricte au niveau SQL
- On a beaucoup de langues (10+) et besoin d'optimisations spécifiques
- On a besoin de relations complexes entre traductions

Pour notre cas d'usage (2-3 langues, contenu principalement lu), l'approche JSONB est plus simple et suffisante.

## 🛡️ Backend - i18n des erreurs et validations

### Architecture du système

Le backend utilise **i18next** pour traduire trois types de messages :

1. **AppError** : Erreurs métier retournées par les use cases
2. **Zod validation** : Erreurs de validation de schémas (via `zod-i18n-map`)
3. **CustomValidation** : Messages de validation métier personnalisés

### Structure des fichiers de traduction

```
backend/src/modules/shared/application/translations/
├── fr/
│   ├── errors.json           # Messages d'erreur métier en français
│   └── customValidation.json # Validations custom en français
└── tr/
    ├── errors.json           # Messages d'erreur métier en turc
    └── customValidation.json # Validations custom en turc
```

### Service I18n

Le service I18n est un singleton injecté via InversifyJS :

```typescript
// modules/shared/adapters/i18n/i18n.ts
@injectable()
export class I18n implements I18nInterface {
  private isInitialized = false;

  async init(options: I18nInitOptionsInterface): Promise<void> {
    const resources: Resource = {
      fr: {
        zod: zodFr,                                // Messages Zod FR natifs
        translation: {
          errors: options.errorTranslations.fr,   // errors.json FR
          customValidation: options.customValidationTranslations.fr,
        },
      },
      tr: {
        zod: zodTr,
        translation: {
          errors: options.errorTranslations.tr,
          customValidation: options.customValidationTranslations.tr,
        },
      },
    };

    await i18next.init({
      lng: DEFAULT_LANGUAGE,        // 'fr' par défaut
      fallbackLng: DEFAULT_LANGUAGE,
      resources,
      ns: ['zod', 'translation'],
      defaultNS: 'translation',
    });

    // Configure Zod pour utiliser i18next
    z.setErrorMap(makeZodI18nMap({ ns: 'zod' }));
  }

  updateLanguage(language: string | null | undefined): void {
    const effectiveLanguage = this.getEffectiveLanguage(language);
    if (i18next.language !== effectiveLanguage) {
      void i18next.changeLanguage(effectiveLanguage);
    }
  }

  t(key: string, options?: { defaultValue?: string }): string {
    return i18next.t(key, options);
  }

  translateZodErrors(errors: z.ZodIssue[]): z.ZodIssue[] {
    return errors.map((issue) => ({
      ...issue,
      message: this.translateCustomKey(issue.message),
    }));
  }

  private translateCustomKey(message: string | undefined): string {
    if (!message) {
      return i18next.t('errors.UNKNOWN_ERROR', { defaultValue: "L'opération a échouée." });
    }
    if (message.startsWith('customValidation.') || message.startsWith('errors.')) {
      return i18next.t(message, { defaultValue: message });
    }
    return message;
  }
}
```

### Middleware Accept-Language

Le middleware extrait la langue depuis deux sources (par ordre de priorité) :

1. **Query parameter `ln`** (GET uniquement) : Plus haute priorité, supprimé de l'URL après extraction
2. **Header `Accept-Language`** : Fallback standard HTTP (toutes méthodes)

**Pourquoi `ln` est limité aux requêtes GET ?**
- Les requêtes GET sont pour la lecture de données où la manipulation d'URL est courante (SSR, liens)
- Les requêtes POST/PUT/DELETE doivent utiliser le header `Accept-Language`
- Modifier les URLs pour les requêtes avec body peut causer des problèmes de validation

```typescript
// entrypoints/api/middlewares/acceptLanguage/acceptLanguage.middleware.ts
const LANG_QUERY_PARAM = 'ln';  // Évite les conflits avec routes utilisant 'lang'

export const acceptLanguageMiddleware = createMiddleware<CustomEnvInterface>(async (c, next) => {
  let languageCode: string | null = null;

  const isGetRequest = c.req.method === 'GET';

  // 1. Check query parameter first (highest priority, GET only)
  if (isGetRequest) {
    const url = new URL(c.req.url);
    const langFromQuery = url.searchParams.get(LANG_QUERY_PARAM);

    if (langFromQuery) {
      languageCode = langFromQuery.toLowerCase();

      // Remove the lang param from URL so validators don't reject it
      url.searchParams.delete(LANG_QUERY_PARAM);
      const cleanedRequest = new Request(url.toString(), {
        method: c.req.raw.method,
        headers: c.req.raw.headers,
      });
      (c.req as unknown as { raw: Request }).raw = cleanedRequest;
    }
  }

  // 2. Fall back to Accept-Language header (for all requests, or GET without ln param)
  if (!languageCode) {
    const acceptLanguageHeader = c.req.header('Accept-Language');
    if (acceptLanguageHeader) {
      languageCode = extractLanguageCode(acceptLanguageHeader);
    }
  }

  // Store language code for backward compatibility (used by serializers)
  c.set('userLanguage', languageCode);

  // Create request-scoped translator using i18next.getFixedT()
  // This is safe for concurrent requests - it does NOT modify global state
  const translator = i18n.createScopedTranslator(languageCode);
  c.set('translator', translator);

  await next();
});
```

**Exemples d'utilisation** :
```bash
# GET - Via query parameter (priorité haute)
GET /api/ahi/public/campaign?ln=tr

# GET - Via header (fallback)
curl -H "Accept-Language: tr-TR,tr;q=0.9" /api/ahi/public/campaign

# POST/PUT/DELETE - Toujours via header Accept-Language
curl -X POST -H "Accept-Language: tr" -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}' /api/auth/login

# Langue par défaut (français)
GET /api/ahi/public/campaign
```

### AppError avec traduction

Les erreurs métier utilisent des codes qui mappent vers les fichiers de traduction :

```typescript
// Créer une erreur métier
throw new AppError({
  message: 'User not found in database',  // Message technique (logs)
  code: AppErrorCodes.NOT_FOUND_USER,     // Code pour traduction
  context: { userId: 'abc' },             // Contexte optionnel
});
```

Le middleware `appErrorMiddleware` traduit automatiquement en utilisant le translator scopé :

```typescript
// entrypoints/api/middlewares/appError/appError.middleware.ts
if (error instanceof AppError) {
  // Récupère le translator scopé depuis le contexte (créé par acceptLanguageMiddleware)
  const translator = c.get('translator');

  const translatedMessage = translator.t(`errors.${error.code}`, {
    defaultValue: error.message,
  });

  return c.json({
    message: translatedMessage,  // Message traduit selon Accept-Language
    code: error.code,
    context: error.context,
    ...(isDev && { rawMessage: error.message }),  // Debug en dev uniquement
  }, error.statusCode);
}
```

**Note** : Le `translator` est thread-safe et isolé par requête grâce à `i18next.getFixedT()`.
Chaque requête concurrente a son propre translator avec sa propre langue.

### Convention de nommage des codes d'erreur

Les codes suivent la convention `{HTTP_PREFIX}_{SUBCODE}` :

```typescript
// app.error.codes.ts
export const AppErrorCodes = {
  // 500 - INTERNAL_SERVER_ERROR
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  INTERNAL_SERVER_ERROR_DATABASE: 'INTERNAL_SERVER_ERROR_DATABASE',

  // 400 - BAD_REQUEST
  BAD_REQUEST: 'BAD_REQUEST',
  BAD_REQUEST_INVALID_DATA: 'BAD_REQUEST_INVALID_DATA',

  // 401 - UNAUTHORIZED
  UNAUTHORIZED: 'UNAUTHORIZED',
  UNAUTHORIZED_TOKEN_EXPIRED: 'UNAUTHORIZED_TOKEN_EXPIRED',

  // 404 - NOT_FOUND
  NOT_FOUND: 'NOT_FOUND',
  NOT_FOUND_USER: 'NOT_FOUND_USER',

  // 409 - CONFLICT
  CONFLICT_EMAIL_TAKEN: 'CONFLICT_EMAIL_TAKEN',

  // etc.
} as const satisfies Record<string, ValidErrorCode>;
```

TypeScript valide au compile-time que tous les codes respectent le format.

### Zod validation avec i18next

Zod est configuré pour utiliser `zod-i18n-map` qui traduit les messages natifs :

```typescript
// Messages traduits automatiquement
const schema = z.object({
  email: z.string().email(),           // "Adresse email invalide" en FR
  name: z.string().min(2, 'Au moins 2 caractères'),
  age: z.number().positive(),          // "Doit être positif" en FR
});
```

**Librairie utilisée** : `zod-i18n-map` avec locales `fr` et `tr`.

### Custom Validation Messages

Pour des validations métier qui ne sont pas couvertes par Zod natif :

```typescript
// Dans un schéma Zod
const passwordSchema = z.string().refine(
  (pwd) => /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/.test(pwd),
  { message: 'customValidation.PASSWORD_COMPLEXITY' }  // ← Clé de traduction
);
```

**customValidation.fr.json** :
```json
{
  "PASSWORD_COMPLEXITY": "Le mot de passe doit contenir au moins 6 caractères, une majuscule et une minuscule",
  "SLUG_FORMAT": "Le format du slug est invalide. Utilisez uniquement des lettres minuscules, des chiffres et des tirets"
}
```

**customValidation.tr.json** :
```json
{
  "PASSWORD_COMPLEXITY": "Parola en az 6 karakter, bir buyuk ve bir kucuk harf icermelidir",
  "SLUG_FORMAT": "Slug formati gecersiz. Sadece kucuk harf, rakam ve tire kullanin"
}
```

### Ajouter un nouveau code d'erreur

1. **Ajouter le code dans `app.error.codes.ts`** :
```typescript
// Respecter la convention {HTTP_PREFIX}_{SUBCODE}
NOT_FOUND_MY_ENTITY: 'NOT_FOUND_MY_ENTITY',
```

2. **Ajouter la traduction FR dans `fr/errors.json`** :
```json
"NOT_FOUND_MY_ENTITY": "L'entité demandée n'a pas été trouvée"
```

3. **Ajouter la traduction TR dans `tr/errors.json`** :
```json
"NOT_FOUND_MY_ENTITY": "İstenen varlık bulunamadı"
```

4. **Utiliser dans un use case** :
```typescript
throw new AppError({
  message: 'MyEntity not found',
  code: AppErrorCodes.NOT_FOUND_MY_ENTITY,
});
```

### Ajouter une validation custom

1. **Ajouter dans `fr/customValidation.json`** :
```json
"MY_CUSTOM_RULE": "Message de validation personnalisé en français"
```

2. **Ajouter dans `tr/customValidation.json`** :
```json
"MY_CUSTOM_RULE": "Türkçe özel doğrulama mesajı"
```

3. **Utiliser dans un schéma Zod** :
```typescript
const schema = z.object({
  myField: z.string().refine(
    (value) => myCustomValidation(value),
    { message: 'customValidation.MY_CUSTOM_RULE' }
  ),
});
```

### Fallback et message par défaut

Si un message n'est pas trouvé :

1. **Pour les erreurs** : Utilise le `message` technique de l'AppError
2. **Pour les validations custom** : Utilise le message Zod par défaut
3. **Pour undefined** : Retourne `UNKNOWN_ERROR` traduit

```typescript
// Message par défaut pour erreur undefined
"UNKNOWN_ERROR": "L'opération a échouée."  // FR
"UNKNOWN_ERROR": "Islem basarisiz oldu."   // TR
```


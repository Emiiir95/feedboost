# i18n Quick Reference - Minimal Template

Guide rapide pour implementer l'internationalisation dans de nouvelles fonctionnalites.

**Documentation complete** : `@docs/guides/i18n-implementation.md`

---

## Backend - Systeme i18n des erreurs et validations

### Architecture

Le backend utilise i18next pour traduire :
1. **AppError messages** (erreurs metier) via `errors.{LANG}.json`
2. **Zod validation messages** (erreurs de validation) via `zod-i18n-map`
3. **Custom validation messages** (validations metier) via `customValidation.{LANG}.json`

### Fichiers de traduction

```
backend/src/application/translations/
├── fr/
│   ├── errors.json           # Messages d'erreur FR
│   └── customValidation.json # Validations custom FR
└── tr/
    ├── errors.json           # Messages d'erreur TR
    └── customValidation.json # Validations custom TR
```

### Middleware Accept-Language

Le middleware extrait la langue depuis :
1. **Query parameter `ln`** (priorite haute, **GET uniquement**) - puis le supprime de l'URL
2. **Header `Accept-Language`** (fallback pour toutes les requetes)

**Important** : Le parametre `ln` n'est traite que pour les requetes GET car :
- Les GET sont utilises pour lire des donnees (SSR, liens, navigation)
- Les POST/PUT/DELETE doivent utiliser le header `Accept-Language`

```typescript
// GET avec query param (plus haute priorite)
GET /api/public/blogpost?ln=tr

// POST/PUT/DELETE -> utiliser le header Accept-Language
POST /api/admin/blogpost
Accept-Language: tr

// Header Accept-Language (fallback pour GET sans ln)
GET /api/public/blogpost
Accept-Language: tr-TR,tr;q=0.9,en;q=0.8
```

**Usage dans les routes** :
```typescript
const userLanguage = c.get('userLanguage'); // 'tr', 'fr', ou null
```

### AppError avec traduction

```typescript
// Creer une erreur avec un code
throw new AppError({
  message: 'Debug message (non expose)',
  code: AppErrorCodes.NOT_FOUND_USER, // -> traduit via errors.json
});
```

Le middleware `appErrorMiddleware` :
1. Extrait le code d'erreur (ex: `NOT_FOUND_USER`)
2. Traduit via `i18n.t('errors.NOT_FOUND_USER')`
3. Retourne le message traduit au client

### Zod validation avec traduction

Zod est configure pour utiliser `zod-i18n-map` :

```typescript
// Les erreurs Zod sont automatiquement traduites
const schema = z.object({
  email: z.string().email(), // "Adresse email invalide" en FR
  name: z.string().min(2),   // "2 caracteres minimum" en FR
});
```

### CustomValidation

Pour des validations metier specifiques :

```typescript
// Dans un schema Zod
password: z.string().refine(
  (pwd) => /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/.test(pwd),
  { message: 'customValidation.PASSWORD_COMPLEXITY' } // <- Cle de traduction
)
```

**customValidation.json** :
```json
{
  "PASSWORD_COMPLEXITY": "Le mot de passe doit contenir au moins 6 caracteres, une majuscule et une minuscule"
}
```

### Ajouter un nouveau code d'erreur

1. **Ajouter dans `app.error.codes.ts`** :
```typescript
// Convention: {HTTP_PREFIX}_{SUBCODE}
NOT_FOUND_MY_ENTITY: 'NOT_FOUND_MY_ENTITY',
```

2. **Ajouter dans `errors.fr.json`** :
```json
"NOT_FOUND_MY_ENTITY": "Entite non trouvee"
```

3. **Ajouter dans `errors.tr.json`** :
```json
"NOT_FOUND_MY_ENTITY": "Varlik bulunamadi"
```

---

## Backend - Nouvelles entites avec i18n

### 1. Ajouter le champ i18n_content

```typescript
// domain/entities/myEntity/myEntity.entity.interface.ts
export interface MyEntityInterface {
  id: string;
  title: string;
  description: string | null;
  i18nContent: Record<string, Partial<MyEntityInterface>> | null;
}
```

### 2. Schema avec i18n_content

```typescript
// infrastructure/database/schema/myEntity.schema.ts
export const MyEntitySchema = new EntitySchema<MyEntityInterface>({
  name: 'my_entity',
  columns: {
    // ...
    i18nContent: {
      name: 'i18n_content',
      type: 'jsonb',
      nullable: true,
    },
  },
});
```

### 3. Methode updateI18nContent dans le repository

```typescript
// adapters/repositories/myEntityRepository.ts
async updateI18nContent(
  entityId: string,
  language: string,
  content: Partial<MyEntityInterface>,
): Promise<void> {
  await this.repository
    .createQueryBuilder()
    .update()
    .set({
      i18nContent: () => `jsonb_set(COALESCE(i18n_content, '{}'::jsonb), ARRAY[:language], :newContent::jsonb, true)`,
    })
    .setParameter('language', language)
    .setParameter('newContent', JSON.stringify(content))
    .where('id = :entityId', { entityId })
    .execute();
}
```

### 4. Serializers dans le serializer

```typescript
// entrypoints/api/serializers/myEntity.serializer.ts
function i18nContentPicker<T extends keyof Omit<MyEntityInterface, 'i18nContent'>>(
  entity: MyEntityInterface,
  key: T,
  language?: string | null,
): MyEntityInterface[T] {
  if (!language) {
    return entity[key]; // Langue principale (FR)
  }

  if (entity.i18nContent?.[language] && key in entity.i18nContent[language]) {
    return entity.i18nContent[language][key] as MyEntityInterface[T];
  }

  return entity[key]; // Fallback langue principale
}

export class MyEntitySerializer {
  static serialize(entity: MyEntityInterface, language?: string | null) {
    return {
      id: entity.id,
      title: i18nContentPicker(entity, 'title', language),
      description: i18nContentPicker(entity, 'description', language),
      // JAMAIS inclure i18nContent dans la reponse publique
    };
  }

  static serializeI18nContent(entity: MyEntityInterface, language: string) {
    if (!entity.i18nContent || !entity.i18nContent[language]) {
      return null;
    }

    return entity.i18nContent[language];
  }
}
```

### 5. Route publique avec Accept-Language

```typescript
// entrypoints/api/routes/public/myEntity/getAll.ts
app.openapi(route, async (c) => {
  const userLanguage = c.get('userLanguage'); // <- Du middleware
  const getMyEntitiesUseCase = mainContainer.get<GetMyEntitiesUseCaseInterface>(TYPES.GetMyEntitiesUseCase);

  const entities = await getMyEntitiesUseCase.execute();

  const serialized = entities.map((entity) =>
    MyEntitySerializer.serialize(entity, userLanguage)
  );

  return c.json({ entities: serialized }, 200);
});
```

---

## Back-Office - Formulaire i18n

### Route API pour update i18n content

```typescript
// entrypoints/api/routes/admin/myEntity/updateI18nContent.ts
const route = createRoute({
  method: 'put',
  path: '/admin/my-entity/{id}/i18n/{language}',
  request: {
    params: z.object({
      id: z.string().uuid(),
      language: z.enum(['tr', 'en']),
    }),
    body: {
      content: {
        'application/json': {
          schema: myEntityI18nContentUpdateSchema,
        },
      },
    },
  },
  // ...
});
```

### Formulaire React avec SnowForm

```typescript
// back-office/src/components/forms/MyEntityI18nForm.tsx
export const MyEntityI18nForm = ({
  entityId,
  language, // 'tr' | 'en'
  onSuccess
}: MyEntityI18nFormProps) => {
  return (
    <SnowForm
      schema={zodMyEntityI18nContentUpdateBody}
      fetchDefaultValuesEndpoint={() =>
        AdminMyEntityApi.myEntityGetById(entityId).then(r => r.data.entity.i18nContent?.[language] || {})
      }
      submitEndpoint={async values => {
        await AdminMyEntityApi.myEntityI18nContentUpdate(entityId, language, values);
      }}
      onSubmitSuccess={onSuccess}
    >
      <Input name="title" label="Titre" />
      <Textarea name="description" label="Description" />
    </SnowForm>
  );
};
```

---

## Checklist d'implementation

### Backend
- [ ] Ajouter colonne `i18n_content JSONB NULL` dans migration
- [ ] Ajouter `i18nContent` dans l'entite TypeORM schema
- [ ] Implementer `updateI18nContent()` dans repository
- [ ] Creer helper `i18nContentPicker()` dans serializer
- [ ] Creer methode `serializeI18nContent()` dans serializer
- [ ] Utiliser `c.get('userLanguage')` dans les routes publiques
- [ ] **Utiliser use case** dans toutes les routes (pas repository directement)
- [ ] **Jamais** retourner `i18nContent` brut dans les reponses API publiques
- [ ] Creer route admin `GET /admin/my-entity/{id}/i18n/{language}` (avec use case + serializer)
- [ ] Creer route admin `PUT /admin/my-entity/{id}/i18n/{language}`

### Back-Office
- [ ] Creer formulaire i18n separe avec SnowForm
- [ ] Un formulaire par langue (TR, EN, etc.)
- [ ] Charger valeurs depuis `entity.i18nContent?.[language]`
- [ ] Submit vers route `PUT /admin/my-entity/{id}/i18n/{language}`

---

## Erreurs courantes a eviter

### Backend
- Appeler repository directement au lieu d'utiliser use case
- Retourner `i18nContent` brut dans les reponses API publiques
- Ne pas utiliser le middleware `acceptLanguageMiddleware`
- Hard-coder la langue au lieu d'utiliser `c.get('userLanguage')`
- Oublier le fallback langue principale dans `i18nContentPicker`
- Oublier de creer la methode `serializeI18nContent` dans le serializer

### Back-Office
- Essayer de traduire dans le formulaire principal (separer les formulaires)
- Ne pas charger les valeurs existantes depuis `i18nContent`
- Envoyer tout l'objet entity au lieu de juste le contenu traduit

---

## Exemples de reference

**Backend** :
- Entity : `backend/src/domain/entities/blogpost/blogpost.entity.interface.ts`
- Schema : `backend/src/infrastructure/database/schema/blogpost.schema.ts`
- Serializer : `backend/src/entrypoints/api/serializers/blogpost.serializer.ts`
- Route publique : `backend/src/entrypoints/api/routes/public/blogpost/`

**Back-Office** :
- Formulaire : `back-office/src/components/organisms/forms/BlogpostForm.tsx`

---

**Documentation complete** : `@docs/guides/i18n-implementation.md`

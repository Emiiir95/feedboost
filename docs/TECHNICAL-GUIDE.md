# Feedboost - Guide Technique

> Comment on fait les choses dans ce projet

---

## Table des matières

1. [Architecture](#1-architecture)
2. [Backend](#2-backend)
3. [SDK Auto-généré](#3-sdk-auto-généré)
4. [Frontend Commun](#4-frontend-commun)
5. [Back-Office](#5-back-office-react--vite)
6. [Front-Office](#6-front-office-nextjs)
7. [Base de Données](#7-base-de-données)
8. [Modules](#8-modules)
9. [Tests](#9-tests)
10. [Commandes Utiles](#10-commandes-utiles)
11. [Fichiers de Référence](#11-fichiers-de-référence)

---

## 1. Architecture

### Monorepo

Structure multi-projets gérée avec pnpm workspaces.

```
feedboost/
├── backend/         # API Node.js (Hono + TypeORM)
├── back-office/     # Admin React 19 + Vite
├── webapp-ahi/      # Site dons (Next.js 15)
├── webapp-isra/     # Site voyages (Next.js 15)
├── customer-portal/ # Portail client (Next.js 15)
└── packages/sdk/    # SDK auto-généré (OpenAPI)
```

Toutes les commandes s'exécutent depuis la racine avec des préfixes : `pnpm dev:be`, `pnpm test:be`, etc.

### Clean Architecture (Backend)

Organisation en couches avec des responsabilités claires :

| Couche | Rôle | Contient |
|--------|------|----------|
| `domain/` | Définition des entités | Interfaces, types, factories |
| `application/` | Logique métier | Use cases |
| `adapters/` | Implémentations | Repositories, services |
| `infrastructure/` | Services externes | Stripe, email |
| `entrypoints/` | Points d'entrée | Routes API |

Chaque module (ahi, isra, shared) a cette structure.

---

## 2. Backend

### Framework : Hono

API Node.js légère avec support TypeScript natif et OpenAPI.

```typescript
// Route avec validation Zod intégrée
const route = createRoute({
  method: 'post',
  path: '/campaigns',
  request: { body: { content: { 'application/json': { schema: campaignSchema } } } },
  responses: { 201: jsonSuccessResponse(...) },
});

app.openapi(route, async (c) => {
  const body = c.req.valid('json');
  // ...
});
```

### ORM : TypeORM

Mapping objet-relationnel avec PostgreSQL multi-schema.

```typescript
@Entity({ schema: 'ahi' })  // Chaque module a son schema
export class Campaign {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @ManyToOne(() => User)
  createdBy: User;
}
```

### Injection de dépendances : Inversify

Container IoC pour gérer les dépendances.

```typescript
// Types symboliques
export const TYPES = {
  CampaignRepository: Symbol.for('CampaignRepository'),
  CreateCampaignUseCase: Symbol.for('CreateCampaignUseCase'),
};

// Use case avec injection
@injectable()
export class CreateCampaignUseCase {
  constructor(
    @inject(TYPES.CampaignRepository) private repo: CampaignRepositoryInterface,
  ) {}
}

// Récupération depuis le container
const useCase = container.get<CreateCampaignUseCaseInterface>(TYPES.CreateCampaignUseCase);
```

### Use Cases

Unités de logique métier isolées et testables.

```typescript
@injectable()
export class CreateCampaignUseCase {
  constructor(
    @inject(TYPES.CampaignRepository) private repo: CampaignRepositoryInterface,
    @inject(TYPES.Logger) private logger: LoggerInterface,
  ) {}

  async execute(input: CreateCampaignInputInterface): Promise<string> {
    // Validation métier
    if (input.goalAmount < 100) {
      throw new AppError({ code: AppErrorCodes.BAD_REQUEST_INVALID_GOAL });
    }

    // Création et persistance
    const campaign = { id: uuidv4(), ...input };
    await this.repo.create(campaign);

    return campaign.id;
  }
}
```

### Gestion d'erreurs

Système centralisé avec codes typés et traduction automatique.

```typescript
// Définition des codes (convention : HTTP_PREFIX + SUBCODE)
export const AppErrorCodes = {
  NOT_FOUND_USER: 'NOT_FOUND_USER',          // → 404
  BAD_REQUEST_INVALID: 'BAD_REQUEST_INVALID', // → 400
  CONFLICT_DUPLICATE: 'CONFLICT_DUPLICATE',   // → 409
};

// Lancer une erreur
throw new AppError({
  code: AppErrorCodes.NOT_FOUND_USER,
  context: { userId },  // Retourné au client
});

// Les traductions sont dans translations/{fr,tr}/errors.json
```

### Tests

Framework Vitest avec pattern TDD.

```typescript
describe('CreateCampaignUseCase', () => {
  beforeEach(() => vi.clearAllMocks());

  it('should create a campaign', async () => {
    // Arrange avec factories et mocks
    const data = campaignFactory({ title: 'Test' });
    const mockRepo = getCampaignRepositoryMock();
    const useCase = new CreateCampaignUseCase(mockRepo, getLoggerMock());

    // Act
    await useCase.execute({ campaignData: data });

    // Assert
    expect(mockRepo.create).toHaveBeenCalled();
  });
});
```

**Factories** : Génèrent des données de test réalistes (`travelFactory()`, `userFactory()`)

**Mocks** : Simulent les dépendances (`getCampaignRepositoryMock()`)

---

## 3. SDK Auto-généré

Le backend expose une spec OpenAPI. Orval génère un SDK TypeScript.

```bash
pnpm generate-sdk
```

Produit :
- Collections API typées (`AhiAdminApi`, `IsraPublicApi`, etc.)
- Schemas Zod pour validation
- Types TypeScript

```typescript
// Utilisation dans les frontends
import { IsraAdminApi } from '@/configs/api';

const { data } = await IsraAdminApi.israAdminTravelGetAll();
```

---

## 4. Frontend Commun

### UI : Shadcn + Tailwind

Composants Radix pré-stylés avec Tailwind.

```tsx
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

<Button variant="destructive" size="sm">
  Supprimer
</Button>
```

### Data Fetching : TanStack Query

Gestion du cache et état serveur.

```typescript
// Query (lecture)
const { data, isLoading } = useQuery({
  queryKey: ['campaigns'],
  queryFn: () => AhiAdminApi.ahiAdminCampaignGetAll(),
});

// Mutation (écriture)
const mutation = useMutation({
  mutationFn: (data) => AhiAdminApi.ahiAdminCampaignCreate(data),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campaigns'] }),
});
```

### i18n : i18next

Traduction FR/TR côté client.

```typescript
// Hook
const { t } = useTranslation();
<h1>{t('campaign.title')}</h1>

// Interpolation
{t('welcome', { name: user.name })}

// Fichiers : locales/{fr,tr}.json
{
  "campaign": {
    "title": "Campagnes"
  }
}
```

### State : Zustand

Store léger pour état global.

```typescript
const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  logout: () => set({ user: null }),
}));

// Utilisation
const { user, logout } = useAuthStore();
```

---

## 5. Back-Office (React + Vite)

### Formulaires : MagicForm

Abstraction sur React Hook Form + Zod qui génère les champs automatiquement depuis un schema.

```tsx
import { zodCampaignCreateBody } from '@packages/sdk/src';

<MagicForm
  schema={zodCampaignCreateBody}                    // Schema Zod du SDK
  submitEndpoint={(values) => Api.create(values)}   // Endpoint d'envoi
  fetchDefaultValuesEndpoint={() => Api.getOne(id)} // Préremplissage (édition)
  onSuccess={() => refetch()}                       // Callback succès
  overrides={{
    // Personnalisation des champs
    description: { type: 'textarea' },
    content: { type: 'rich-text' },
    image: { type: 'media-library' },
    status: {
      type: 'select',
      options: [
        { value: 'draft', label: 'Brouillon' },
        { value: 'published', label: 'Publié' },
      ],
    },
  }}
  defaultValues={{ status: 'draft' }}
/>
```

**Mapping automatique** :

| Type Zod | Composant |
|----------|-----------|
| `z.string()` | Input text |
| `z.number()` | NumberInput |
| `z.boolean()` | Switch |
| `z.date()` | DatePicker |
| `z.enum()` | Select |

### Tables : MagicDataTable

Abstraction sur TanStack Table avec chargement et actions intégrés.

```tsx
<MagicDataTable
  queryKey={['campaigns']}
  fetchAllItemsEndpoint={() => Api.getAll()}
  columnConfig={[
    { key: 'title', sortable: true },
    { key: 'status', render: (item) => <Badge>{item.status}</Badge> },
    {
      key: '_computed',
      label: 'Total',
      render: (item) => formatCurrency(item.total),
      searchableValue: (item) => item.total.toString(),
    },
  ]}
  actions={[
    {
      type: 'click',
      icon: Edit,
      label: 'Modifier',
      onClick: (item) => navigate(`/edit/${item.id}`),
    },
    {
      type: 'endpoint',
      icon: Trash2,
      label: 'Supprimer',
      endpoint: (item) => Api.delete(item.id),
      confirm: { title: 'Confirmer ?' },
    },
  ]}
  enableGlobalSearch
  enablePagination
/>
```

### Dialogs : ConfirmDialog

Pour les actions avec confirmation.

```typescript
const { confirm } = useConfirm();

const handleDelete = async () => {
  await confirm({
    title: 'Supprimer ?',
    content: <CustomForm onSuccess={() => tryToCloseDialog()} />,
    hideButtons: true,  // Le form gère ses propres boutons
  });
};
```

---

## 6. Front-Office (Next.js)

### SSR avec Prefetch

Chargement côté serveur pour le SEO.

```typescript
// Fonction de prefetch
export const prefetchTravels = async (queryClient: QueryClient) => {
  const { data } = await IsraPublicApi.israPublicTravelGetAll(
    {},
    getSSRAxiosConfig(queryClient)  // Config pour SSR
  );
  queryClient.setQueryData(['travels'], data.travels);
};

// Dans getServerSideProps
export const getServerSideProps: GetServerSideProps = async (context) => {
  const state = await prefetchQueries(context, async (client) => {
    await prefetchTravels(client);
  }, {});
  return { props: { dehydratedState: state } };
};
```

### Formulaires natifs

Formulaires simples sans React Hook Form, avec Zod local.

```typescript
// Schema local (pas le SDK)
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

// Composant
const LoginForm = () => {
  const { errors, setZodErrors } = useZodError<typeof loginSchema>();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const result = loginSchema.safeParse({
      email: formData.get('email'),
      password: formData.get('password'),
    });

    if (!result.success) {
      setZodErrors(result.error);
      return;
    }

    mutation.mutate(result.data);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input name="email" error={errors?.email} />
      <Input name="password" type="password" error={errors?.password} />
      <Button type="submit">Connexion</Button>
    </form>
  );
};
```

### Transformation des prix

Les montants sont stockés en centimes côté backend.

```typescript
// Transformation dans les hooks
const transformTravel = (travel) => ({
  ...travel,
  price: travel.price / 100,  // Centimes → Euros
});

// Affichage
formatCurrency(travel.price);  // "1 000,00 €"
```

---

## 7. Base de Données

### PostgreSQL Multi-Schema

Chaque module a son propre schema pour l'isolation.

| Module | Schema | Tables |
|--------|--------|--------|
| AHI | `ahi` | campaigns, donations |
| ISRA | `isravoyages` | travels, reservations |
| Shared | `public` | users, media, blogposts |

### Migrations TypeORM

```bash
# Créer une migration
pnpm migration:generate src/infrastructure/database/migrations/AddCampaignTable

# Exécuter
pnpm migration:run

# Annuler
pnpm migration:revert
```

### Accès local

Adminer disponible sur http://localhost:8089 après `pnpm start:database`.

- System: PostgreSQL
- Server: postgres
- User: postgres
- Password: postgres
- Database: feedboost_development

---

## 8. Modules

### Isolation

Trois modules avec des règles de dépendance :

```
ahi   → shared ✓
isra  → shared ✓
ahi  ↔ isra   ✗
```

### Stripe

Chaque module a sa propre configuration Stripe (comptes marchands séparés).

```typescript
// AHI
@inject(TYPES.StripeConfigAhi) private stripe

// ISRA
@inject(TYPES.StripeConfigIsra) private stripe
```

### Permissions

Contrôle d'accès par module.

```typescript
// Middleware sur les routes
moduleAccessMiddleware({
  requiredModule: ModulePermission.AHI,
})

// Utilisateur avec permissions
user.permissions = ['ahi'];  // Accès AHI uniquement
user.admin = true;           // Accès complet
```

---

## 9. Tests

### Backend (Vitest)

```bash
pnpm test:be              # Tous
pnpm test:be:unit         # Unitaires (rapide)
pnpm test:be:integration  # Intégration (TestContainers)
pnpm test:be pattern      # Par nom
```

### Back-Office (Vitest + MSW)

```bash
pnpm --filter back-office test
```

MSW pour mocker les appels API :

```typescript
server.use(
  http.get('/api/campaigns', () => {
    return HttpResponse.json({ campaigns: [campaignMock] });
  }),
);
```

### E2E (Playwright)

Pour les scénarios complets utilisateur.

---

## 10. Commandes Utiles

```bash
# Développement
pnpm start:database    # Démarrer PostgreSQL
pnpm dev:be            # Backend (8080)
pnpm dev:bo            # Back-office (3001)
pnpm dev:wa-ahi        # Webapp AHI (3000)
pnpm dev:wa-isra       # Webapp ISRA (3000)

# Tests & Build
pnpm test:be           # Tests backend
pnpm build:be          # Build backend
pnpm generate-sdk      # Regénérer SDK

# Database
pnpm migration:run     # Migrations
pnpm fixtures:load     # Données de test
```

---

## 11. Fichiers de Référence

| Concept | Exemple |
|---------|---------|
| Use Case | `modules/ahi/application/useCases/campaign/createCampaign/` |
| Repository | `modules/ahi/adapters/repositories/campaignRepository/` |
| Route API | `entrypoints/api/routes/ahi/admin/campaignCreate/` |
| Factory | `domain/entities/campaign/campaign.factory.ts` |
| Mock | `adapters/repositories/.../campaign.repository.mock.ts` |
| MagicForm | `back-office/src/components/nuclei/MagicForm/` |
| MagicDataTable | `back-office/src/components/nuclei/MagicDataTable/` |
| API hooks | `back-office/src/api/hooks/` |
| Form front-office | `webapp-isra/src/components/organisms/forms/` |

---

**Version** : 1.0.0
**Dernière mise à jour** : Décembre 2025

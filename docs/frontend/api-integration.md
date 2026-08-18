# Guide d'Intégration API - Feedboost SDK

Ce guide documente l'intégration entre le backend Hono/OpenAPI et les frontends via le SDK auto-généré.

## 📋 Workflow d'Intégration

### 1. Génération Automatique du SDK

```bash
# Workflow complet de génération
pnpm generate-sdk              # = generate-openapi-doc + generate-orval-sdk
pnpm generate-openapi-doc      # Backend génère openapi.json
pnpm generate-orval-sdk        # Orval génère le SDK TypeScript
```

**Processus détaillé :**
1. **Backend** : Génère `openapi.json` depuis les routes Hono + Zod
2. **Orval** : Lit `openapi.json` et génère le SDK TypeScript
3. **Transpilation** : Package SDK disponible comme `@packages/sdk`

### 2. Structure du SDK Généré

```
packages/sdk/src/
├── public/                # APIs publiques (sans auth)
│   ├── public.api.ts     # Fonctions client Axios
│   └── public.zod.ts     # Schémas Zod pour validation
├── admin/                 # APIs admin (avec auth)
│   ├── admin.api.ts
│   └── admin.zod.ts
├── webhook/               # Webhooks
├── models/               # Types TypeScript générés
└── index.ts              # Exports principaux
```

## 🔧 Configuration Orval

### Configuration Principal (`packages/sdk/orval.config.ts`)

```typescript
export default defineConfig({
  axios: {
    input: {
      target: '../../backend/src/entrypoints/api/openApi/openapi.json',
      validation: true
    },
    output: {
      client: 'axios',
      mode: 'tags-split',          // Split par tags OpenAPI
      target: './',
      fileExtension: '.api.ts',
      workspace: './src/'
    }
  },
  zod: {
    output: {
      client: 'zod',
      mode: 'tags-split',
      fileExtension: '.zod.ts'
    }
  }
});
```

### Instance Axios Personnalisée

```typescript
// packages/sdk/customInstance.ts
export const customInstance = <T>(config: AxiosRequestConfig, options?: AxiosRequestConfig & { axiosInstance?: AxiosInstance }) => {
  const { axiosInstance, ...rest } = options ?? {};
  const controller = new AbortController();
  const axios = axiosInstance ?? Axios.create();

  const promise = axios({
    ...config,
    ...rest,
    signal: controller.signal    // Support d'annulation
  }).then(({ data }: { data: T }) => data);

  // Ajout méthode cancel pour annulation des requêtes
  promise.cancel = () => controller.abort();
  return promise;
};
```

## 💻 Utilisation dans les Frontends

### 1. Configuration Client API

```typescript
// webapp-ahi/src/configs/api.ts
import { PublicApiCollection } from '@packages/sdk';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteurs pour gestion d'erreurs globale
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Gestion déconnexion
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const PublicApi = new PublicApiCollection(undefined, undefined, apiClient);
```

### 2. Hooks API avec TanStack Query

```typescript
// webapp-ahi/src/api/hooks/useCampaignApi.ts
import { QueryClient, useQuery } from '@tanstack/react-query';
import { PublicApi } from '@/configs/api';
import { CampaignStatus } from '../definitions';

// Hook pour récupérer les campagnes
export const useCampaigns = () => {
  return useQuery({
    queryKey: ['campaigns'],
    queryFn: async () => {
      const response = await PublicApi.campaignGetAll({
        status: CampaignStatus.ACTIVE,
      });
      return response.data.campaigns;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

// Prefetch pour SSR
export const prefetchCampaigns = async (queryClient: QueryClient) => {
  try {
    const { data } = await PublicApi.campaignGetAll({
      status: CampaignStatus.ACTIVE,
    });
    queryClient.setQueryData(['campaigns'], data.campaigns);
  } catch (error) {
    console.error('Error prefetching campaigns', error);
  }
};

// Hook pour une campagne spécifique
export const useCampaignGetOne = (slug: string) => {
  return useQuery({
    queryKey: ['campaignById', slug],
    queryFn: async () => {
      const response = await PublicApi.campaignGetOne(slug, {
        expand: 'all', // Paramètre d'expansion
      });
      return response.data.campaign;
    },
    enabled: !!slug, // Seulement si slug présent
  });
};
```

### 3. Server-Side Rendering (SSR)

```typescript
// webapp-ahi/src/pages/campaign/[slug].page.tsx
export const getServerSideProps: GetServerSideProps = async (context) => {
  const { slug } = context.params!;

  // Traductions
  const translations = await serverSideTranslations(
    context.locale as string,
    ['common']
  );

  // Prefetch des données pour hydratation
  const dehydratedState = await prefetchQueries(
    async (client) => {
      await Promise.all([
        prefetchCampaignGetOne(client, { slug: slug as string }),
        prefetchCampaigns(client),
      ]);
    }
  );

  return {
    props: {
      ...translations,
      dehydratedState,
      slug,
    },
  };
};
```

### 4. Utilitaire SSR

```typescript
// webapp-ahi/src/utils/ssr.ts
import { QueryClient, dehydrate } from '@tanstack/react-query';

export const prefetchQueries = async (
  prefetchFn: (client: QueryClient, values?: any) => Promise<void>,
  values?: any
) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: 1 }, // Moins de retry en SSR
    },
  });

  await prefetchFn(queryClient, values);
  return dehydrate(queryClient);
};
```

## 🎯 Types et Validation

### 1. Types Générés Automatiquement

```typescript
// Généré automatiquement dans packages/sdk/src/models/
export interface Campaign {
  id: string;
  title: string;
  description: string;
  status: CampaignStatus;
  createdAt: string;
  updatedAt: string;
}

export enum CampaignStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  DRAFT = 'DRAFT'
}
```

### 2. Validation avec Zod

```typescript
// Utilisation des schémas Zod générés
import { zodCampaignGetAll } from '@packages/sdk';

// Validation côté client
const validateCampaignData = (data: unknown) => {
  try {
    return zodCampaignGetAll.parse(data);
  } catch (error) {
    console.error('Validation error:', error);
    throw new Error('Invalid campaign data');
  }
};
```

## 🔐 Gestion d'Authentification

### 1. APIs Admin avec JWT

```typescript
// Pour les APIs nécessitant une authentification
const adminApiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

// Intercepteur pour JWT
adminApiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const AdminApi = new AdminApiCollection(undefined, undefined, adminApiClient);
```

### 2. Hook d'Authentification

```typescript
// hooks/useAuth.ts
export const useAuth = () => {
  const [token, setToken] = useLocalStorage<string | null>('auth_token', null);

  const login = async (credentials: LoginCredentials) => {
    const response = await AdminApi.authLogin(credentials);
    setToken(response.data.token);
  };

  const logout = () => {
    setToken(null);
    // Optionnel: invalider les queries
    queryClient.clear();
  };

  return { token, login, logout, isAuthenticated: !!token };
};
```

## 📊 Gestion d'Erreurs

### 1. Error Boundary API

```typescript
// components/ErrorBoundary.tsx
export const ApiErrorBoundary: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ErrorBoundary
      fallback={<ErrorFallback />}
      onError={(error) => {
        // Log erreurs API
        console.error('API Error:', error);
        // Optionnel: envoi vers service de monitoring
      }}
    >
      {children}
    </ErrorBoundary>
  );
};
```

### 2. Hook de Gestion d'Erreurs

```typescript
// hooks/useApiError.ts
export const useApiError = () => {
  const handleApiError = useCallback((error: any) => {
    if (error.response?.status === 400) {
      toast.error('Données invalides');
    } else if (error.response?.status === 404) {
      toast.error('Ressource non trouvée');
    } else if (error.response?.status >= 500) {
      toast.error('Erreur serveur');
    } else {
      toast.error('Erreur de connexion');
    }
  }, []);

  return { handleApiError };
};
```

## ⚡ Optimisations Performance

### 1. Cache et Stratégies TanStack Query

```typescript
const campaignQueryOptions = {
  staleTime: 1000 * 60 * 5,        // 5 minutes
  cacheTime: 1000 * 60 * 30,       // 30 minutes
  refetchOnWindowFocus: false,      // Éviter refetch automatique
  retry: (failureCount: number, error: any) => {
    // Retry logic personnalisée
    if (error.response?.status === 404) return false;
    return failureCount < 2;
  },
};

export const useCampaigns = () => {
  return useQuery({
    queryKey: ['campaigns'],
    queryFn: () => PublicApi.campaignGetAll(),
    ...campaignQueryOptions,
  });
};
```

### 2. Pagination et Lazy Loading

```typescript
export const useCampaignsPaginated = (page: number = 1) => {
  return useInfiniteQuery({
    queryKey: ['campaigns', 'paginated'],
    queryFn: ({ pageParam = 1 }) =>
      PublicApi.campaignGetAll({
        page: pageParam,
        limit: 10,
      }),
    getNextPageParam: (lastPage, pages) =>
      lastPage.data.hasMore ? pages.length + 1 : undefined,
  });
};
```

### 3. Optimistic Updates

```typescript
export const useCreateDonation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: PublicApi.donationCreate,
    onMutate: async (newDonation) => {
      // Annuler queries en cours
      await queryClient.cancelQueries(['donations']);

      // Snapshot current value
      const previousDonations = queryClient.getQueryData(['donations']);

      // Optimistic update
      queryClient.setQueryData(['donations'], (old: any) => [
        ...old,
        { ...newDonation, id: 'temp-id' }
      ]);

      return { previousDonations };
    },
    onError: (err, newDonation, context) => {
      // Rollback en cas d'erreur
      queryClient.setQueryData(['donations'], context?.previousDonations);
    },
    onSettled: () => {
      // Refetch après mutation
      queryClient.invalidateQueries(['donations']);
    },
  });
};
```

## 📋 Patterns de Développement

### 1. API Wrapper Pattern

```typescript
// api/client.ts
class ApiClient {
  private publicApi: PublicApiCollection;
  private adminApi: AdminApiCollection;

  constructor() {
    this.publicApi = new PublicApiCollection(undefined, undefined, publicAxios);
    this.adminApi = new AdminApiCollection(undefined, undefined, adminAxios);
  }

  // Méthodes wrapper avec logique métier
  async getCampaignWithStats(slug: string) {
    const [campaign, stats] = await Promise.all([
      this.publicApi.campaignGetOne(slug),
      this.publicApi.campaignGetStats(slug),
    ]);

    return {
      ...campaign.data.campaign,
      stats: stats.data,
    };
  }

  async createDonationWithNotification(data: CreateDonationRequest) {
    const donation = await this.publicApi.donationCreate(data);

    // Logic métier post-création
    await this.sendDonationNotification(donation.data.id);

    return donation;
  }
}

export const apiClient = new ApiClient();
```

### 2. Query Key Factory

```typescript
// api/queryKeys.ts
export const campaignKeys = {
  all: ['campaigns'] as const,
  lists: () => [...campaignKeys.all, 'list'] as const,
  list: (filters: CampaignFilters) => [...campaignKeys.lists(), filters] as const,
  details: () => [...campaignKeys.all, 'detail'] as const,
  detail: (id: string) => [...campaignKeys.details(), id] as const,
};

// Utilisation
export const useCampaigns = (filters: CampaignFilters) => {
  return useQuery({
    queryKey: campaignKeys.list(filters),
    queryFn: () => PublicApi.campaignGetAll(filters),
  });
};
```

## 🚀 Bonnes Pratiques

### 1. **Organisation des Hooks API**
- Un fichier par domaine métier
- Prefetch functions pour SSR
- Query keys standardisées

### 2. **Gestion des États**
- Loading states explicites
- Error boundaries appropriés
- Cache strategy adaptée au use case

### 3. **Performance**
- Pagination pour listes longues
- Optimistic updates pour UX réactive
- Debouncing pour recherches

### 4. **Sécurité**
- Validation Zod sur données reçues
- Sanitization des inputs utilisateur
- Gestion JWT sécurisée

### 5. **Monitoring**
- Logs d'erreurs API
- Métriques de performance
- Alertes sur taux d'erreur élevé

Cette architecture assure une intégration robuste, type-safe et performante entre le backend et les frontends via le SDK auto-généré.
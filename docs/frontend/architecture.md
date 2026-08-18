# Architecture Frontend - Feedboost Project

Ce document décrit l'architecture et les patterns utilisés dans les applications frontend du projet Feedboost.

## 📊 Vue d'Ensemble

Le projet contient **trois applications frontend Next.js** :

- **webapp-ahi** : Application principale pour les donations AHI
- **webapp-isra** : Application pour les voyages en Israël
- **back-office** : Interface d'administration

Toutes utilisent **Next.js 15** avec **TypeScript**, **Tailwind CSS**, et l'**architecture Pages Router**.

## 🏗️ Structure d'Application

### Organisation des Dossiers

```
webapp-ahi/src/
├── pages/              # Pages Router (Next.js)
│   ├── _app.tsx       # Configuration globale
│   ├── index.page.tsx # Page d'accueil
│   └── [feature]/     # Pages par fonctionnalité
├── components/         # Composants UI organisés par Atomic Design
│   ├── atoms/         # Composants de base (Button, Input, etc.)
│   ├── molecules/     # Composants composés
│   ├── organisms/     # Sections complexes
│   └── templates/     # Layouts de page
├── api/               # Couche d'intégration API
│   ├── hooks/         # React Query hooks personnalisés
│   └── definitions.ts # Types API générés
├── providers/         # Providers React (Stripe, Theme, etc.)
├── configs/           # Configuration et constantes
├── hooks/             # Hooks utilitaires
├── utils/             # Fonctions utilitaires
└── styles/            # Styles globaux et CSS
```

## 🎨 Design System & Atomic Design

### Composants Atoms (`components/atoms/`)
Composants de base réutilisables :
- **Button** : Boutons avec variants (primary, secondary, etc.)
- **Input** : Champs de formulaire
- **SEO** : Métadonnées et SEO
- **MetaI18N** : Gestion SEO multilingue

### Composants Molecules (`components/molecules/`)
Combinaisons d'atoms pour fonctionnalités spécifiques :
- **CharityBlock** : Bloc de présentation charitable
- **DonationBlock** : Interface de donation
- **MissionEngagementBlock** : Présentation mission/engagement

### Composants Organisms (`components/organisms/`)
Sections complètes de page :
- **StatItem** : Affichage de statistiques
- **Navigation** : Barres de navigation
- **Footer** : Pieds de page

### Templates (`components/templates/`)
Layouts de page complets :
- **PublicLayout** : Layout public avec header/footer
- **AdminLayout** : Layout d'administration
- **AuthLayout** : Layout d'authentification

## 🌐 Internationalisation (i18n)

### Configuration next-i18next
```typescript
// next-i18next.config.js
module.exports = {
  i18n: {
    defaultLocale: 'fr',
    locales: ['fr', 'tr'],
  },
  defaultNS: 'common',
};
```

### Utilisation dans les Composants
```typescript
import { useTranslation } from 'next-i18next';

export default function Component() {
  const { t } = useTranslation('common');

  return (
    <button>{t('buttonLabels.donate')}</button>
  );
}
```

### SSR avec Traductions
```typescript
export const getServerSideProps = async (context) => {
  const translations = await serverSideTranslations(
    context.locale as string,
    ['common']
  );

  return { props: { ...translations } };
};
```

## 🔄 Gestion d'État avec TanStack Query

### Configuration Globale
```typescript
// pages/_app.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 1000 * 60 * 5 }, // 5 minutes
  },
});

export default function App({ Component, pageProps }) {
  return (
    <QueryClientProvider client={queryClient}>
      <Component {...pageProps} />
    </QueryClientProvider>
  );
}
```

### Hooks API Personnalisés
```typescript
// api/hooks/useCampaignApi.ts
export const useCampaigns = (params?: GetCampaignsParams) => {
  return useQuery({
    queryKey: ['campaigns', params],
    queryFn: () => getPublicApiCollection().getCampaigns(params),
  });
};

export const prefetchCampaigns = async (client: QueryClient) => {
  await client.prefetchQuery({
    queryKey: ['campaigns'],
    queryFn: () => getPublicApiCollection().getCampaigns(),
  });
};
```

### Server-Side Rendering (SSR)
```typescript
// utils/ssr.ts
export const prefetchQueries = async (
  prefetchFn: (client: QueryClient, values: any) => Promise<void>,
  values: any
) => {
  const queryClient = new QueryClient();
  await prefetchFn(queryClient, values);

  return dehydrate(queryClient);
};
```

## 📱 Routage & Pages

### Pages Router Pattern
```typescript
// pages/campaign/[slug].page.tsx
export default function CampaignPage() {
  const router = useRouter();
  const { slug } = router.query;

  return <CampaignDetails slug={slug as string} />;
}
```

### Configuration Next.js
```typescript
// next.config.ts
const nextConfig: NextConfig = {
  pageExtensions: ['page.tsx', 'page.js', 'page.ts'],
  i18n,
  reactStrictMode: true,
  transpilePackages: ['sdk'], // SDK partagé
  async redirects() {
    return [
      {
        source: '/dons',
        destination: '/campaign',
        permanent: true,
      },
    ];
  },
};
```

## 🎨 Styling avec Tailwind CSS

### Configuration Personnalisée
```typescript
// tailwind.config.ts
export default {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        feedboostBlack: '#003878',
        feedboostRed: '#CF201A',
        primary: {
          400: '#D91515',
          500: '#ff5252',
        },
      },
    },
  },
  plugins: [tailwindcssAnimated],
};
```

### Utilitaire clsxm
```typescript
// utils/clsxm.ts
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

export function clsxm(...inputs: clsx.ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

### Utilisation dans Composants
```typescript
const buttonVariants = {
  primary: 'bg-primary-400 hover:bg-primary-500 text-white',
  secondary: 'bg-secondary-500 hover:bg-secondary-600 text-white',
};

function Button({ variant = 'primary', className, ...props }) {
  return (
    <button
      className={clsxm(buttonVariants[variant], className)}
      {...props}
    />
  );
}
```

## 📋 Gestion des Formulaires

### Philosophie : Simplicité avant tout

Les webapps ISRA et AHI ont en moyenne **2-3 formulaires** (login, register, contact). Pour cette raison, nous avons fait des choix architecturaux privilégiant la légèreté :

| Choix | Alternative évitée | Raison |
|-------|-------------------|--------|
| **Zod natif** | `zod-i18n-map` | Bundle trop lourd pour quelques formulaires |
| **FormData + useState** | `react-hook-form` | Overkill pour 2-3 formulaires simples |
| **useZodError hook** | Bibliothèque externe | Solution légère et sur-mesure |
| **Messages API directs** | Re-traduction frontend | Le backend traduit déjà les erreurs |

### Architecture des Formulaires

```
components/organisms/forms/
├── LoginForm/
│   ├── LoginForm.tsx      # Composant React
│   └── schema.ts          # Schéma Zod + fonction de validation
├── RegisterForm/
│   ├── RegisterForm.tsx
│   └── schema.ts
└── ContactForm/
    ├── ContactForm.tsx
    └── schema.ts
```

### Pattern Schema (schema.ts)

Chaque formulaire a son propre fichier `schema.ts` avec :
- Un schéma Zod local (sans import SDK)
- Une fonction de validation qui extrait les données du FormData
- Un type TypeScript exporté

```typescript
// components/organisms/forms/LoginForm/schema.ts
import { z } from 'zod';

export const LoginFormSchema = z.object({
  email: z.string().trim().min(1).email(),
  password: z.string().min(1),
});

export type LoginFormSchemaType = z.infer<typeof LoginFormSchema>;

export const validateLoginForm = (formData: FormData) => {
  const rawData = {
    email: (formData.get('loginEmail') as string) ?? '',
    password: (formData.get('loginPassword') as string) ?? '',
  };
  return LoginFormSchema.safeParse(rawData);
};
```

**Pourquoi des schemas locaux ?**
- Le SDK contient des validations backend complètes (regex complexes, règles métier)
- La webapp n'a besoin que de validations UX basiques (champ requis, format email)
- Moins de dépendances = bundle plus léger

### Hook useZodError

Un hook léger pour gérer les erreurs Zod avec i18n :

```typescript
// hooks/useZodError.ts
const { errors, setZodErrors, setZodErrorsFromAPI, clearErrors } = useZodError<FormType>();
```

**Fonctions disponibles :**

| Fonction | Usage | Source des messages |
|----------|-------|---------------------|
| `setZodErrors(zodError)` | Erreurs de validation frontend | Traduits via `form.validation.*` |
| `setZodErrorsFromAPI(apiErrors)` | Erreurs de validation backend | Déjà traduits par le backend |
| `clearErrors()` | Reset des erreurs | - |

**Traduction des erreurs frontend :**

Le hook traduit automatiquement les codes Zod en messages i18n :

```typescript
// Mapping automatique dans useZodError
switch (issue.code) {
  case 'invalid_string':
    if (issue.validation === 'email') return t('form.validation.invalidEmail');
    // ...
  case 'too_small': return t('form.validation.tooSmall');
  // ...
}
```

**Messages custom :** Si le schéma définit un message custom, il est utilisé en priorité :

```typescript
// Le message custom est affiché directement
phoneNumber: z.string().regex(/^[\d\s\-\.]+$/, t('form.validation.invalidPhone'))
```

### Gestion des Erreurs API

Le backend retourne les erreurs Zod avec des messages **déjà traduits** (via `Accept-Language`) :

```json
[
  {
    "message": "Le mot de passe doit contenir au moins 6 caractères",
    "code": "invalid_string",
    "path": ["password"]
  }
]
```

Le hook `setZodErrorsFromAPI` mappe ces erreurs directement aux champs :

```typescript
// Dans le composant
registerMutation.mutate(data, {
  onError: error => {
    setZodErrorsFromAPI(error.errors);  // Mapping automatique
  },
});
```

### Exemple Complet : RegisterForm

```typescript
// RegisterForm.tsx
export const RegisterForm = ({ onSuccess }) => {
  const { t } = useTranslation();
  const registerMutation = useRegisterMutation();

  const {
    errors,
    setZodErrors,
    setZodErrorsFromAPI,
    clearErrors,
  } = useZodError<RegisterFormSchemaType>();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    // 1. Validation frontend
    const validation = validateRegisterForm(formData, t);
    if (!validation.success) {
      setZodErrors(validation.error);
      return;
    }

    clearErrors();

    // 2. Appel API
    registerMutation.mutate(validation.data, {
      onSuccess: () => onSuccess(validation.data.email),
      onError: error => {
        // 3. Erreurs backend → affichées directement (déjà traduites)
        setZodErrorsFromAPI(error.errors);
      },
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Input name="email" error={errors?.email} />
      <Input name="password" error={errors?.password} />
      {/* ... */}
    </form>
  );
};
```

### Traductions Requises

```json
// public/locales/fr/common.json
{
  "form": {
    "validation": {
      "required": "Ce champ est obligatoire",
      "invalidEmail": "L'adresse email est invalide",
      "invalidPhone": "Le numéro de téléphone est invalide",
      "tooSmall": "Valeur trop courte",
      "tooBig": "Valeur trop longue",
      "passwordTooShort": "Le mot de passe doit contenir au moins 8 caractères",
      "passwordsNotMatching": "Les mots de passe ne correspondent pas"
    }
  }
}
```

### Résumé du Flux d'Erreurs

```
┌─────────────────────────────────────────────────────────────┐
│ VALIDATION FRONTEND (Zod local)                             │
│ → Erreurs traduites via useZodError + form.validation.*     │
└─────────────────────────┬───────────────────────────────────┘
                          │ Si validation OK
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ APPEL API                                                   │
│ → Header Accept-Language envoyé automatiquement             │
└─────────────────────────┬───────────────────────────────────┘
                          │ Si erreur 400
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ ERREURS BACKEND (Zod API)                                   │
│ → Messages DÉJÀ TRADUITS par le backend                     │
│ → setZodErrorsFromAPI() les mappe aux champs                │
└─────────────────────────────────────────────────────────────┘
```

## 💳 Intégrations Externes

### Stripe Provider
```typescript
// providers/StripeProvider.tsx
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export function StripeProvider({ children }: { children: React.ReactNode }) {
  return (
    <Elements stripe={stripePromise}>
      {children}
    </Elements>
  );
}
```

## 📊 SEO & Métadonnées

### Composant SEO
```typescript
// components/atoms/SEO.tsx
export const SEO = {
  Page: ({ defaultMeta, ...overrides }) => (
    <Head>
      <title>{overrides.title || defaultMeta.title}</title>
      <meta name="description" content={overrides.description || defaultMeta.description} />
      <meta property="og:title" content={overrides.title || defaultMeta.title} />
    </Head>
  ),
};
```

### Configuration par Défaut
```typescript
// configs/siteSettings.ts
export const useDefaultSeoValues = () => {
  const { t } = useTranslation();

  return {
    title: t('seo.title'),
    description: t('seo.description'),
    canonical: process.env.NEXT_PUBLIC_SITE_URL,
  };
};
```

## 🔧 Patterns de Développement

### Custom Hooks
```typescript
// hooks/useLocalStorage.ts
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);

  useEffect(() => {
    const item = localStorage.getItem(key);
    if (item) setValue(JSON.parse(item));
  }, [key]);

  const updateValue = (newValue: T) => {
    setValue(newValue);
    localStorage.setItem(key, JSON.stringify(newValue));
  };

  return [value, updateValue] as const;
}
```

### Error Boundaries
```typescript
// components/ErrorBoundary.tsx
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback />;
    }

    return this.props.children;
  }
}
```

## 🎭 Back-Office - Patterns Spécifiques

### Gestion des Dialogs avec Callbacks

**Principe de Séparation des Responsabilités** : Les composants de formulaire ne doivent pas connaître le contexte dans lequel ils sont utilisés (dialog, page, modal, etc.).

#### Pattern Correct

Le composant Form **ne sait pas** qu'il est dans un dialog et n'appelle **jamais** `tryToCloseDialog()` directement.

```typescript
// ✅ CORRECT - TravelReservationCancellationForm.tsx
export const TravelReservationCancellationForm = ({
  travelReservationId,
  onSuccess,  // ← Callback fourni par le parent
  onCancel,   // ← Callback fourni par le parent
}: TravelReservationCancellationFormProps) => {
  const processCancellation = useProcessTravelReservationCancellation({
    onSuccess  // ← Passe le callback au hook
  });

  const handleSubmit = async () => {
    await processCancellation.mutateAsync({
      travelReservationId,
      simulate: false,
    });
    // ❌ PAS de tryToCloseDialog() ici !
  };

  return (
    <div>
      {/* ... formulaire ... */}
      <Button onClick={handleSubmit}>Confirmer</Button>
      <Button onClick={onCancel}>Annuler</Button>
    </div>
  );
};
```

Le **parent** (qui connaît le contexte dialog) gère `tryToCloseDialog()` :

```typescript
// ✅ CORRECT - TravelReservationDetailsPage.tsx
const handleOpenCancellation = async () => {
  await confirm({
    title: t('reservation.cancellation.title'),
    content: (
      <TravelReservationCancellationForm
        travelReservationId={reservationId}
        onSuccess={() => {
          tryToCloseDialog();  // ← Le parent gère la fermeture
        }}
        onCancel={() => {
          tryToCloseDialog();
        }}
      />
    ),
    hideButtons: true,
  });
};
```

**Pourquoi ce pattern ?**

✅ **Réutilisabilité** : Le Form peut être utilisé dans un dialog, une page, un drawer, etc.
✅ **Testabilité** : Le Form ne dépend pas du contexte d'affichage
✅ **Séparation des responsabilités** : Le Form gère la logique métier, le parent gère l'UI/navigation

## ⚡ Performance & Optimisations

### Image Optimization
```typescript
import Image from 'next/image';

<Image
  src="/images/hero.jpg"
  alt="Hero image"
  width={1200}
  height={600}
  priority // Pour les images above-the-fold
  placeholder="blur"
  blurDataURL="data:image/jpeg;base64,..."
/>
```

### Code Splitting
```typescript
import dynamic from 'next/dynamic';

const DynamicComponent = dynamic(
  () => import('../components/HeavyComponent'),
  {
    loading: () => <Spinner />,
    ssr: false // Si pas besoin de SSR
  }
);
```

## 🧪 Testing Frontend

### Configuration Vitest
```typescript
// vitest.config.ts
export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['./test-setup.ts'],
  },
});
```

### Test Unitaires Composants
```typescript
import { render, screen } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders correctly', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button')).toHaveTextContent('Click me');
  });
});
```

## 🔄 États de Chargement

### Patterns de Loading States
```typescript
function CampaignList() {
  const { data: campaigns, isLoading, error } = useCampaigns();

  if (isLoading) return <CampaignListSkeleton />;
  if (error) return <ErrorMessage error={error} />;
  if (!campaigns?.length) return <EmptyState />;

  return (
    <div>
      {campaigns.map(campaign => (
        <CampaignCard key={campaign.id} campaign={campaign} />
      ))}
    </div>
  );
}
```

## 🚀 Bonnes Pratiques

### 1. **Composants Réutilisables**
- Utiliser l'Atomic Design pour l'organisation
- Props typées avec TypeScript
- Variants avec Tailwind CSS

### 2. **Gestion d'État**
- TanStack Query pour les données serveur
- useState/useReducer pour l'état local
- Context API pour l'état global partagé

### 3. **Performance**
- Next.js Image pour l'optimisation d'images
- Dynamic imports pour le code splitting
- Memoization avec useMemo/useCallback

### 4. **Accessibilité**
- Semantic HTML
- ARIA attributes appropriées
- Support clavier complet

### 5. **Internationalisation**
- Clés de traduction structurées
- Support RTL si nécessaire
- Formatage de dates/nombres localisé

Cette architecture frontend assure une base solide, maintenable et évolutive pour les applications Feedboost.
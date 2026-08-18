# Expo App - Commands & Architecture

## Stack

- **Expo SDK 55** + React Native 0.83 + React 19.2
- **React Navigation 7** (native stack)
- **Zustand 5** + MMKV (state / storage)
- **React Query 5** (server state)
- **Uniwind** + Tailwind CSS 4 (styling)
- **SnowNativeForm** (formulaires Zod)
- **i18next** (FR)
- **SDK** : `@packages/sdk` (auto-generated depuis backend OpenAPI)

---

## Commandes

Toutes depuis la **racine du monorepo** :

```bash
# Developpement
pnpm dev:ea                    # Start Expo dev server (expo start --clear)
pnpm ea android                # Build & run Android
pnpm ea ios                    # Build & run iOS
pnpm ea web                    # Run web version

# Prebuild (regenerer les projets natifs)
pnpm prebuild:ea               # Les deux plateformes
pnpm ea prebuild:ios           # iOS uniquement
pnpm ea prebuild:android       # Android uniquement

# Lint
pnpm ea lint                   # ESLint
pnpm ea lint:fix               # Fix auto
```

**IMPORTANT** : Apres modification de `app.json` (icon, splash, plugins, permissions), lancer `pnpm prebuild:ea` pour regenerer les projets natifs.

---

## EAS Build

```bash
# Preview (APK Android / TestFlight iOS)
eas build --profile preview --platform all

# Development client
eas build --profile development --platform all

# Production
eas build --profile production --platform all
```

Config : `expo-app/eas.json`

---

## Structure

```
expo-app/
├── App.tsx                      # Root (font loading, providers)
├── index.ts                     # registerRootComponent
├── src/
│   ├── screens/                 # Ecrans (LoginScreen, HomeScreen, ProfileScreen)
│   ├── components/
│   │   ├── atoms/               # NativeTextField, NativePasswordField
│   │   ├── ui/                  # Primitives (button, card, input, text)
│   │   ├── nuclei/
│   │   │   └── SnowNativeForm/  # Formulaires auto depuis Zod
│   │   ├── organisms/
│   │   │   └── forms/           # LoginForm
│   │   └── templates/           # Layouts
│   ├── configs/
│   │   ├── api.ts               # SDK API collections (PublicApi, ProtectedApi)
│   │   ├── axios.ts             # Interceptors (auth token, toasts, 401 logout)
│   │   ├── queryClient.ts       # React Query (stale: 2min, gc: 10min)
│   │   └── i18n.ts              # i18next (FR)
│   ├── container/
│   │   └── Router.tsx           # React Navigation (AuthStack / AppStack)
│   ├── store/
│   │   ├── authStore.ts         # Zustand (accessToken, refreshToken, login/logout)
│   │   └── storage.ts           # MMKV persistence
│   ├── locales/
│   │   └── fr.json              # Traductions FR
│   ├── lib/
│   │   └── utils.ts             # cn() helper
│   └── global.css               # Tailwind + Uniwind theme
├── metro.config.js              # Metro (monorepo + Uniwind)
├── tsconfig.json                # Extends expo/tsconfig.base
├── app.json                     # Config Expo
└── eas.json                     # Config EAS Build
```

---

## Navigation

```
AuthStack (non authentifie)
├── Login → LoginScreen

AppStack (authentifie)
├── Home → HomeScreen
└── Profile → ProfileScreen
```

Le `Router.tsx` utilise `useAuthStore.isAuthenticated` pour switcher entre les stacks.

---

## Patterns

### API Integration

```typescript
// configs/api.ts
import { getPublicApiCollection, getProtectedApiCollection } from '@packages/sdk/src';
export const PublicApi = getPublicApiCollection(axiosInstance);
export const ProtectedApi = getProtectedApiCollection(axiosInstance);
```

- **JAMAIS** axios direct → toujours SDK
- Token auto-attache via interceptor
- 401 → auto-logout

### State (Zustand + MMKV)

```typescript
// store/authStore.ts
const useAuthStore = create<AuthState>()(
  persist({ ... }, { storage: mmkvStorage })
);
```

### Formulaires (SnowNativeForm)

```typescript
<SnowNativeForm
  schema={zodLoginSchema}
  onSubmit={async (values) => {
    const { data } = await PublicApi.publicAuthLogin(values);
    useAuthStore.getState().login(data.accessToken, data.refreshToken);
  }}
/>
```

### Styling (Uniwind / Tailwind)

```tsx
<View className="flex-1 bg-background p-4">
  <Text className="text-lg font-bold text-primary">Hello</Text>
</View>
```

Theme dans `src/global.css`. Metro integre Uniwind via `withUniwindConfig`.

---

## Config Metro (monorepo)

```javascript
// metro.config.js
const config = getDefaultConfig(__dirname);
config.watchFolders = [path.resolve(__dirname, '../packages/sdk')];
config.resolver.nodeModulesPaths = [
  path.resolve(__dirname, 'node_modules'),
  path.resolve(__dirname, '..', 'node_modules'),
];
```

Permet d'importer `@packages/sdk` depuis l'expo-app.

---

## Aliases TypeScript

```json
// tsconfig.json
{
  "paths": {
    "@/*": ["./src/*"],
    "@packages/sdk/*": ["../packages/sdk/*"]
  }
}
```

---

## Anti-patterns

```typescript
// ❌ axios direct
await axios.get('/api/public/auth/login');
// ✅ SDK
await PublicApi.publicAuthLogin(body);

// ❌ AsyncStorage
import AsyncStorage from '@react-native-async-storage/async-storage';
// ✅ MMKV
import { storage } from '@/store/storage';

// ❌ StyleSheet.create
const styles = StyleSheet.create({ ... });
// ✅ Uniwind className
<View className="flex-1 bg-background" />
```

# GooglePlacesInfrastructure - Reusable Module

Module autonome pour interagir avec l'API Google Places (autocomplete & details).

## ✅ Caractéristiques

- **Réutilisable** : Config par constructeur, pas de dépendance EnvConfig
- **Logger optionnel** : Fonctionne sans logger
- **Timeout configurable** : Défaut 10s, personnalisable
- **Type-safe** : Validation Zod des réponses API

## 🚀 Usage Standalone

```typescript
import { GooglePlacesInfrastructure } from './googlePlaces';

const places = new GooglePlacesInfrastructure({
  apiKey: 'YOUR_GOOGLE_API_KEY',
  timeout: 10000,  // Optionnel
});

// Autocomplete
const predictions = await places.getAddressAutocomplete('123 Main St', {
  region: 'fr',
  language: 'fr',
});

// Place Details
const details = await places.getPlaceDetails('place_id_xxx', {
  language: 'fr',
});

// Extract components
const city = places.extractAddressComponent(
  details.address_components,
  'locality'
);
```

## 📋 GooglePlacesConfig

```typescript
export interface GooglePlacesConfig {
  apiKey: string;
  timeout?: number;  // Défaut: 10000ms
}
```

## 🔧 DI (InversifyJS)

```typescript
bind<GooglePlacesInfrastructureInterface>(TYPES.GooglePlaces)
  .toDynamicValue((context) => {
    const envConfig = context.container.get<EnvConfigInterface>(TYPES.EnvConfig);
    const logger = context.container.get<LoggerInterface>(TYPES.Logger);
    return new GooglePlacesInfrastructure(
      {
        apiKey: envConfig.googlePlacesApiKey,
      },
      logger,
    );
  })
  .inSingletonScope();
```

## 🧪 Testing

Voir `googlePlaces.standalone.test.ts` pour exemples.

**Tests**: 7 standalone tests - 100% passés

## 🌍 Réutilisation

```bash
cp -r infrastructure/googlePlaces /path/to/new-project/
npm install axios zod
```

**Aucune modification nécessaire !** 🎉

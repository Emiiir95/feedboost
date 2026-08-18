# Guide de Tests - Feedboost Backend

Ce guide documente la stratégie de tests, les patterns et les bonnes pratiques pour le projet Feedboost utilisant l'architecture Clean Architecture.

## 📋 Stratégie de Tests

### Pyramide de Tests

```
           E2E
        (à venir)
      /           \
   INTEGRATION
  /    TESTS     \
 /   (34 tests)   \
/_________________\
     UNIT TESTS
    (128+ tests)
```

- **Tests unitaires** (90%) : Tests isolés pour chaque couche
- **Tests d'intégration** (10%) : Tests avec base de données et services externes
- **Tests E2E** (prévu) : Tests bout-en-bout avec navigateur

## 🏗️ Configuration Vitest

### Tests Unitaires (`vitest.config.unit.ts`)
```typescript
// Configuration pour tests rapides et isolés
include: ['**/*.test.ts']
exclude: ['**/*.integration.test.ts', '**/*.repository.test.ts']
setupFiles: ['./src/configuration/tests/vitest.units.setup.ts']
```

### Tests d'Intégration (`vitest.config.container.ts`)
```typescript
// Configuration pour tests avec containers PostgreSQL
include: ['**/*.integration.test.ts', '**/*.repository.test.ts']
globalSetup: './src/configuration/tests/vitest.globalSetup.ts'
setupFiles: ['./src/configuration/tests/vitest.containers.setup.ts']
sequence: { concurrent: false } // Tests séquentiels
```

## 📁 Structure des Tests par Couche

### 1. Tests Domain (Entités & Logic)
**Localisation** : `domain/entities/*/tests/`
**Type** : Tests unitaires purs
**Focus** : Logique métier, validation, factory functions

```typescript
// Exemple: domain/entities/user/tests/user.test.ts
describe('User Entity', () => {
  it('should create user with valid data', () => {
    const user = userFactory({ email: 'test@example.com' });
    expect(user.email).toBe('test@example.com');
  });
});
```

### 2. Tests Application (Use Cases)
**Localisation** : `application/useCases/*/tests/`
**Type** : Tests unitaires avec mocks
**Focus** : Orchestration, logique métier, gestion d'erreurs

```typescript
// Exemple: application/useCases/user/createUser/createUser.test.ts
describe('CreateUser UseCase', () => {
  it('should create user successfully', async () => {
    const mockUserRepo = createMock<UserRepositoryInterface>();
    const useCase = new CreateUserUseCase(mockUserRepo);

    await useCase.execute({ email: 'test@example.com' });

    expect(mockUserRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'test@example.com' })
    );
  });
});
```

### 3. Tests Adapters
**Localisation** : `adapters/*/tests/` ou `adapters/*/*.test.ts`
**Type** : Tests unitaires avec mocks d'infrastructure
**Focus** : Transformation de données, implémentation d'interfaces

```typescript
// Exemple: adapters/userRepository/userRepository.test.ts
describe('UserRepository Adapter', () => {
  it('should transform domain user to database entity', async () => {
    const mockInfra = createMock<UserInfrastructureInterface>();
    const adapter = new UserRepositoryAdapter(mockInfra);

    await adapter.create(userFactory());

    expect(mockInfra.save).toHaveBeenCalled();
  });
});
```

### 4. Tests Infrastructure
**Localisation** : `infrastructure/*/tests/`
**Type** : Tests d'intégration avec services externes
**Focus** : Connexions externes, APIs, base de données

### 5. Tests Repository (Intégration)
**Localisation** : `adapters/repositories/*/*.repository.test.ts`
**Type** : Tests d'intégration avec PostgreSQL
**Focus** : Persistance réelle, requêtes SQL, migrations

```typescript
// Exemple: adapters/repositories/userRepository/user.repository.test.ts
describe('User Repository Integration', () => {
  beforeAll(() => {
    userRepository = mainContainer.get<UserRepositoryInterface>(TYPES.UserRepository);
  });

  it('should persist and retrieve user from database', async () => {
    const user = userFactory();
    await testDbService.persistUser(user);

    const retrievedUser = await userRepository.findById(user.id);

    expect(retrievedUser?.id).toEqual(user.id);
  });
});
```

### 6. Tests Entrypoints (API)
**Localisation** : `entrypoints/api/routes/*/tests/`
**Type** : Tests d'intégration HTTP
**Focus** : Endpoints, validation, sérialisation

## 🛠️ Outils et Patterns

### Test Containers
Utilisation de containers PostgreSQL pour tests d'intégration :
```typescript
// configuration/tests/testContainers.ts
export const testDbService = {
  persistUser: async (user: User) => { /* ... */ },
  getUser: async (id: string) => { /* ... */ },
  // Helpers pour données de test
};
```

### Factories pour Données de Test
```typescript
// domain/entities/user/user.factory.ts
export const userFactory = (override?: Partial<User>): User => ({
  id: randomUUID(),
  email: faker.internet.email(),
  password: faker.internet.password(),
  ...override,
});
```

### Mocking avec Vitest
```typescript
import { createMock } from 'vitest';

const mockUserRepo = createMock<UserRepositoryInterface>({
  findById: vi.fn().mockResolvedValue(userFactory()),
  create: vi.fn().mockResolvedValue(undefined),
});
```

## 📊 Commandes de Tests

### Exécution des Tests
```bash
# Tous les tests
pnpm test:be

# Tests unitaires uniquement
pnpm test:be:unit

# Tests d'intégration uniquement
pnpm test:be:integration

# Avec couverture de code
pnpm test:be:unit:coverage

# Exécution d'un test spécifique
pnpm test:be -- user.test.ts

# Mode watch pour développement
pnpm test:be:unit -- --watch
```

### Couverture de Code
- **Configuration** : Provider V8 avec reporters text, JSON, HTML
- **Objectif** : >80% de couverture sur les couches critiques
- **Reports** : Générés dans `coverage/` avec détails par fichier

## 🎯 Bonnes Pratiques

### 1. Tests par Couche d'Architecture

**Domain** : Tests purs sans dépendances
```typescript
// ✅ Bon
it('should validate email format', () => {
  expect(() => userFactory({ email: 'invalid' })).toThrow();
});

// ❌ Éviter
it('should save user to database', async () => {
  // Ne pas tester la persistance dans le domain
});
```

**Application** : Mocker toutes les dépendances externes
```typescript
// ✅ Bon
const mockRepo = createMock<UserRepositoryInterface>();
const useCase = new CreateUserUseCase(mockRepo);

// ❌ Éviter
const useCase = new CreateUserUseCase(realUserRepository);
```

**Adapters** : Tester la logique de transformation
```typescript
// ✅ Bon - tester la transformation
it('should map domain user to database schema', () => {
  const domainUser = userFactory();
  const dbUser = UserMapper.toDatabase(domainUser);
  expect(dbUser.user_email).toBe(domainUser.email);
});
```

### 2. Données de Test

**Utiliser des Factories** plutôt que des données hardcodées :
```typescript
// ✅ Bon
const user = userFactory({ email: 'specific@test.com' });

// ❌ Éviter
const user = { id: '1', email: 'test@test.com', password: '123' };
```

**Isolation des Tests** - chaque test doit être indépendant :
```typescript
beforeEach(async () => {
  await testDbService.clearDatabase();
});
```

### 3. Nommage des Tests

**Structure descriptive** :
```typescript
describe('UserRepository', () => {
  describe('findByEmail', () => {
    it('should return user when email exists', async () => {});
    it('should return null when email does not exist', async () => {});
    it('should be case insensitive', async () => {});
  });
});
```

### 4. Assertions Meaningfull

```typescript
// ✅ Bon - assertions spécifiques
expect(user.email).toBe('test@example.com');
expect(mockRepo.create).toHaveBeenCalledWith(
  expect.objectContaining({ email: 'test@example.com' })
);

// ❌ Éviter - assertions trop génériques
expect(user).toBeDefined();
expect(mockRepo.create).toHaveBeenCalled();
```

## 🚀 Tests d'Intégration avec PostgreSQL

### Configuration Testcontainers
```typescript
// configuration/tests/testContainers.ts
import { PostgreSqlContainer } from '@testcontainers/postgresql';

let container: StartedPostgreSqlContainer;

export const startTestContainer = async () => {
  container = await new PostgreSqlContainer('postgres:14')
    .withDatabase('test_db')
    .withUsername('test_user')
    .withPassword('test_pass')
    .start();

  // Configuration TypeORM avec URL du container
  return container.getConnectionUri();
};
```

### Helpers de Test DB
```typescript
export const testDbService = {
  async persistUser(user: User): Promise<void> {
    const repository = AppDataSource.getRepository(UserEntity);
    await repository.save(UserMapper.toDatabase(user));
  },

  async getUser(id: string): Promise<User | null> {
    const repository = AppDataSource.getRepository(UserEntity);
    const entity = await repository.findOneBy({ id });
    return entity ? UserMapper.toDomain(entity) : null;
  },

  async clearDatabase(): Promise<void> {
    await AppDataSource.synchronize(true);
  }
};
```

## 🔄 Workflow de Développement

1. **TDD Recommandé** : Test → Code → Refactor
2. **Tests avant Pull Request** : Tous les tests doivent passer
3. **Couverture minimale** : 80% pour nouvelles fonctionnalités
4. **Tests d'intégration** : Obligatoires pour nouveaux repositories
5. **Review des Tests** : Inclus dans le process de code review

## 📈 Monitoring et Métriques

- **Temps d'exécution** : Tests unitaires < 5s, intégration < 30s
- **Couverture** : Rapport HTML dans `coverage/index.html`
- **CI/CD** : Tests automatiques sur chaque commit
- **Feedback Loop** : Tests rapides en local, complets en CI

Ce guide assure une stratégie de test cohérente et efficace pour maintenir la qualité du code dans l'architecture Clean de Feedboost.
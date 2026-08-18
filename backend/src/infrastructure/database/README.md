# Database Infrastructure Modules - Reusable

Documentation pour les modules de gestion de bases de données (TypeORM).

## TypeOrmDatabase - Reusable TypeORM Wrapper

Module autonome pour gérer des connexions TypeORM avec n'importe quelle base de données.

### ✅ Caractéristiques

- **Réutilisable** : Aucune dépendance EnvConfig, config passée au constructeur
- **Logger optionnel** : Fonctionne sans logger
- **Multi-DB** : Support PostgreSQL, MySQL, SQLite, MariaDB, MongoDB
- **TypeORM wrapper** : API simplifiée pour connexion, migrations, DataSource

### 🚀 Usage Standalone

```typescript
import { TypeOrmDatabase } from './typeorm/typeormDatabase';

const db = new TypeOrmDatabase({
  type: 'postgres',
  entities: [User, Product, Order],
  migrations: [Migration1, Migration2],
  synchronize: false,
  migrationsRun: true,
  logging: false,
});

// Connect with any database URL
await db.connect('postgresql://user:password@localhost:5432/mydb');

// Get TypeORM DataSource
const dataSource = db.getDataSource();
const userRepository = dataSource.getRepository(User);

// Run migrations
await db.runMigrations();

// Disconnect gracefully
await db.disconnect();
```

### 📋 Key Methods

```typescript
// Lifecycle
async connect(url: string): Promise<void>
async disconnect(): Promise<void>

// DataSource Access
getDataSource(): DataSource

// Migrations
async runMigrations(): Promise<void>
```

### 🔧 Configuration Interface

```typescript
export interface TypeOrmDatabaseConfig {
  type: 'postgres' | 'mysql' | 'sqlite' | 'mariadb' | 'mongodb';
  entities: any[];                // Entity classes
  migrations?: any[];             // Migration classes
  synchronize?: boolean;          // Auto-sync schema (dev only!)
  migrationsRun?: boolean;        // Auto-run migrations on connect
  logging?: boolean;              // SQL logging
  namingStrategy?: any;           // Custom naming strategy
}
```

---

## ClientDatabase - Project-Specific Wrapper

**Note**: ClientDatabase est un wrapper spécifique au projet (garde `@injectable()`).
Il utilise `TypeOrmDatabase` en interne et fournit les schemas/migrations du projet.

```typescript
import { ClientDatabase } from './clientDatabase/clientDatabase';

// Via DI
@injectable()
export class MyService {
  constructor(
    @inject(TYPES.ClientDatabase) private database: ClientDatabaseInterface,
  ) {}

  async getData() {
    const dataSource = this.database.getDataSource();
    const userRepo = dataSource.getRepository(UserSchema);
    return await userRepo.find();
  }
}
```

---

## 🔧 DI (InversifyJS)

### TypeOrmDatabase

**Usage direct** (sans DI) :
```typescript
const db = new TypeOrmDatabase({
  type: 'postgres',
  entities: [User, Product],
});
```

**Avec DI** (si besoin) :
```typescript
bind<TypeOrmDatabaseInterface>(TYPES.TypeOrmDatabase)
  .toDynamicValue((context) => {
    const logger = context.container.get<LoggerInterface>(TYPES.Logger);
    return new TypeOrmDatabase({
      type: 'postgres',
      entities: [User, Product],
    }, logger);
  })
  .inSingletonScope();
```

### ClientDatabase (unchanged)

```typescript
bind<ClientDatabaseInterface>(TYPES.ClientDatabase)
  .to(ClientDatabase)
  .inSingletonScope();
```

---

## 🧪 Testing

Voir `typeormDatabase.standalone.test.ts` pour exemples.

**Tests**: 11 standalone tests - 100% passés

---

## 🌍 Réutilisation

```bash
cp -r infrastructure/database/typeorm /path/to/new-project/
npm install typeorm pg
```

**Aucune modification nécessaire !** 🎉

---

## 📝 Notes

- **TypeORM** : ORM puissant pour Node.js avec support multi-DB
- **DataSource** : Point d'entrée TypeORM pour repositories et queries
- **Migrations** : Gérer les évolutions de schéma de manière contrôlée
- **Naming Strategy** : CustomNamingStrategy reste dans ClientDatabase (spécifique projet)
- **Graceful Shutdown** : Toujours appeler `disconnect()` avant fermeture app

---

## 🏗️ Architecture

```
infrastructure/database/
├── typeorm/                          ← Réutilisable
│   ├── typeormDatabase.ts
│   ├── typeormDatabase.interface.ts
│   └── typeormDatabase.standalone.test.ts
│
├── clientDatabase/                   ← Projet spécifique
│   ├── clientDatabase.ts             (utilise TypeOrmDatabase)
│   ├── clientDatabase.interface.ts
│   └── customNamingStrategy.ts
│
├── schema/                           ← Projet spécifique
├── migrations/                       ← Projet spécifique
└── fixtures/                         ← Projet spécifique
```

---

## 💡 Example Multi-Database

```typescript
// Production database
const prodDb = new TypeOrmDatabase({
  type: 'postgres',
  entities: [User, Product, Order],
  synchronize: false,
  migrationsRun: true,
  logging: false,
});

// Analytics database (separate instance)
const analyticsDb = new TypeOrmDatabase({
  type: 'postgres',
  entities: [Analytics, Metrics],
  synchronize: false,
  logging: true,
});

await prodDb.connect(process.env.PROD_DB_URL);
await analyticsDb.connect(process.env.ANALYTICS_DB_URL);

// Different DataSources
const prodDataSource = prodDb.getDataSource();
const analyticsDataSource = analyticsDb.getDataSource();
```

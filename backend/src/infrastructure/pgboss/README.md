# PgBoss Infrastructure - Reusable Job Queue

Documentation pour le module de gestion de queues avec PgBoss (PostgreSQL).

## Architecture

```
infrastructure/pgboss/
├── pgboss.ts                         # Pure PgBoss wrapper (no domain imports)
├── pgboss.standalone.test.ts         # Tests standalone
└── pgboss.integration.test.ts        # Tests d'integration

modules/shared/domain/interfaces/adapters/
├── queueManager.interface.ts         # Interface abstraite (domain)
└── jobDispatcher.interface.ts        # Interface pour dispatch de jobs metier

modules/shared/adapters/queueManager/
├── queueManager.ts                   # Adapter: implements interface, wraps PgBossClient
└── queueManager.mock.ts              # Mock pour tests

modules/shared/adapters/jobDispatcher/
├── jobDispatcher.ts                  # Adapter haut niveau (dispatch de jobs metier)
├── jobDispatcher.mock.ts             # Mock pour tests
└── jobDispatcher.test.ts             # Tests unitaires
```

---

## Clean Architecture

```
Domain (interfaces)          Adapters                 Infrastructure
       │                        │                          │
QueueManagerInterface  ←──  QueueManager  ───────→   PgBossClient
       │                        │                          │
JobDispatcherInterface ←──  JobDispatcher ───────→   (uses QueueManager)
```

- **PgBossClient** : Pure infrastructure, no domain imports
- **QueueManager** : Adapter implementing `QueueManagerInterface`, wraps `PgBossClient`
- **JobDispatcher** : High-level adapter for typed business jobs

---

## PgBossClient - Pure Infrastructure

Module autonome pour gerer des job queues avec PgBoss. Aucune dependance domain.

### Usage Standalone

```typescript
import { PgBossClient } from './pgboss';

const client = new PgBossClient();

await client.start('postgresql://user:password@localhost:5432/mydb');

await client.createQueue('email-queue');
await client.sendJob('email-queue', { to: 'user@example.com' });
await client.setupWorker('email-queue', async (data) => {
  console.log('Processing:', data);
});

await client.stop();
```

---

## QueueManager - Domain Adapter

Implemente `QueueManagerInterface` et ajoute la logique domain.

```typescript
import { QueueManager } from '@/modules/shared/adapters/queueManager/queueManager';
import { PgBossClient } from '@/infrastructure/pgboss/pgboss';

const client = new PgBossClient(logger);
const queueManager = new QueueManager(client);

await queueManager.start(dbUrl);
```

---

## DI (InversifyJS)

```typescript
import { QueueManagerInterface } from '@/modules/shared/domain/interfaces/adapters/queueManager.interface';
import { PgBossClient } from '@/infrastructure/pgboss/pgboss';
import { QueueManager } from '@/modules/shared/adapters/queueManager/queueManager';

bind<QueueManagerInterface>(TYPES.QueueManager)
  .toDynamicValue((context) => {
    const logger = context.container.get<LoggerInterface>(TYPES.Logger);
    const pgBossClient = new PgBossClient(logger);
    return new QueueManager(pgBossClient);
  })
  .inSingletonScope();
```

---

## Testing

```typescript
import { getQueueManagerMock } from '@/modules/shared/adapters/queueManager/queueManager.mock';

const queueManagerMock = getQueueManagerMock();
const jobDispatcher = new JobDispatcher(queueManagerMock);
```

---

## Reutilisation

Le `PgBossClient` est completement autonome :

```bash
cp infrastructure/pgboss/pgboss.ts /path/to/new-project/
npm install pg-boss pg
```

Aucune modification necessaire - zero dependance domain.

---

## Notes

- **PgBoss** : Library PostgreSQL-based job queue (version 11.x)
- **Auto-migration** : Option `autoMigrate: true` pour mettre a jour le schema
- **Graceful Shutdown** : Toujours appeler `stop()` avant fermeture app

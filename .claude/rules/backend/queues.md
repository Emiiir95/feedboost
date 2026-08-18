---
paths: ["backend/**"]
---

# Queues (PgBoss) - Backend

Asynchronous jobs via PgBoss (PostgreSQL). Crons enqueue jobs onto the same queues.

---

## Commands

```bash
pnpm dev:be-queue-consumer               # Start the consumer (processes jobs)
pnpm start:be-cron                       # Start the cron scheduler
```

The consumer must be running to execute enqueued jobs.

## Dashboard Monitoring

The PgBoss dashboard is integrated into the backend and exposed under the **super-admin** router
(`entrypoints/api/routes/superAdmin/pgbossDashboard/`). A super-admin can also enqueue a one-off job
via `entrypoints/api/routes/superAdmin/queueSpawn/`. Registers a shutdown callback for clean teardown.

---

## Architecture

```
backend/src/infrastructure/pgboss/
├── pgboss.ts                            # pg-boss wrapper (no runtime domain dependency)
├── pgboss.interface.ts
└── pgboss.mock.ts

backend/src/domain/interfaces/adapters/
├── queueManager.interface.ts           # Abstract interface (domain)
└── jobDispatcher.interface.ts          # Interface for dispatching business jobs

backend/src/domain/enums/
└── queues.enum.ts                      # Queue name enum (QueueName)

backend/src/adapters/queueManager/
├── queueManager.ts                     # Adapter: implements interface, wraps PgBossClient
└── queueManager.mock.ts

backend/src/adapters/jobDispatcher/
├── jobDispatcher.ts                    # Business adapter (uses QueueManagerInterface)
├── jobDispatcher.mock.ts
└── jobDispatcher.test.ts

backend/src/entrypoints/queueConsumer/workers/
├── index.ts                            # WorkerInterface + workers registry
└── {workerName}Worker/
    ├── {workerName}.worker.ts          # Handler
    └── {workerName}.worker.schema.ts   # Zod payload schema (when the job carries data)
```

**Clean Architecture**:
- `PgBossClient` (infrastructure): pg-boss wrapper, no runtime domain dependency.
- `QueueManager` (adapter): implements `QueueManagerInterface`, wraps `PgBossClient`.
- `JobDispatcher` (adapter): high-level typed methods for business jobs.

---

## Adding a queue

### Step 1: Add the enum

**File**: `domain/enums/queues.enum.ts`

```ts
export enum QueueName {
  CLEAR_EXPIRED_TOKENS = 'clear-expired-tokens',
  SEND_WELCOME_EMAIL = 'send-welcome-email',  // New
}
```

### Step 2: Add the type + interface

**File**: `domain/interfaces/adapters/jobDispatcher.interface.ts`

```ts
export interface SendWelcomeEmailOptionsInterface {
  userId: string;
  email: string;
}

export interface JobDispatcherInterface {
  // ... existing methods
  sendWelcomeEmail(options: SendWelcomeEmailOptionsInterface): Promise<void>;  // New
}
```

### Step 3: Implement in the adapter

**File**: `adapters/jobDispatcher/jobDispatcher.ts`

```ts
async sendWelcomeEmail(options: SendWelcomeEmailOptionsInterface): Promise<void> {
  await this.queueManager.sendJob(QueueName.SEND_WELCOME_EMAIL, options);
}
```

Add the method to `jobDispatcher.mock.ts` too (`sendWelcomeEmail: vi.fn()`).

### Step 4: Create the worker

The worker is an entrypoint: validate the payload with Zod, then call the use case (mirrors the
"entrypoints Zod-validate + call use case" rule). Workers that take no payload skip the schema.

**Schema** (when the job carries data): `.../sendWelcomeEmailWorker/sendWelcomeEmail.worker.schema.ts`

```ts
import { z } from 'zod';
import { SendWelcomeEmailOptionsInterface } from '@/domain/interfaces/adapters/jobDispatcher.interface';

export const sendWelcomeEmailWorkerSchema = z.object({
  userId: z.string(),
  email: z.string().email(),
}) satisfies z.ZodType<SendWelcomeEmailOptionsInterface>;
```

**Handler**: `.../sendWelcomeEmailWorker/sendWelcomeEmail.worker.ts`

```ts
import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { QueueName } from '@/domain/enums/queues.enum';
import { WorkerInterface } from '..';
import { sendWelcomeEmailWorkerSchema } from './sendWelcomeEmail.worker.schema';

export const getSendWelcomeEmailWorker = (): WorkerInterface => {
  const logger = mainContainer.get<LoggerInterface>(TYPES.Logger);

  return {
    queue: QueueName.SEND_WELCOME_EMAIL,
    handler: async (data: unknown) => {
      const options = sendWelcomeEmailWorkerSchema.parse(data);
      logger.debug('[Worker] Sending welcome email', { userId: options.userId });

      const useCase = mainContainer.get(TYPES.SendWelcomeEmailUseCase);
      await useCase.execute(options);
    },
  };
};
```

### Step 5: Register the worker

**File**: `entrypoints/queueConsumer/workers/index.ts`

```ts
export const workers = [
  getClearExpiredTokenWorker(),
  getSendWelcomeEmailWorker(),  // New
];
```

---

## Usage in a use case

```ts
import { JobDispatcherInterface } from '@/domain/interfaces/adapters/jobDispatcher.interface';

@injectable()
export class RegisterUserUseCase {
  constructor(
    @inject(TYPES.UserRepository) private userRepo: UserRepositoryInterface,
    @inject(TYPES.JobDispatcher) private jobDispatcher: JobDispatcherInterface,
  ) {}

  async execute(input: RegisterUserInput): Promise<User> {
    const user = await this.userRepo.create(input);
    await this.jobDispatcher.sendWelcomeEmail({ userId: user.id, email: user.email });
    return user;
  }
}
```

---

## Tests

```ts
import { getJobDispatcherMock } from '@/adapters/jobDispatcher/jobDispatcher.mock';

it('should queue welcome email', async () => {
  const jobDispatcherMock = getJobDispatcherMock();
  const useCase = new RegisterUserUseCase(userRepoMock, jobDispatcherMock);

  await useCase.execute({ email: 'test@test.com' });

  expect(jobDispatcherMock.sendWelcomeEmail).toHaveBeenCalledWith({
    userId: expect.any(String),
    email: 'test@test.com',
  });
});
```

---

## Checklist

- [ ] Enum in `queues.enum.ts`
- [ ] Type + interface in `jobDispatcher.interface.ts`
- [ ] Method in `jobDispatcher.ts`
- [ ] Mock in `jobDispatcher.mock.ts`
- [ ] Worker handler (+ Zod payload schema when the job carries data)
- [ ] Register in `workers/index.ts`

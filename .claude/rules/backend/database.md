---
paths: ["backend/**"]
---

# Database Architecture

**PostgreSQL**, single schema `public`.

```
public
├── user
├── user_token
├── blogpost
├── editorial
├── picture
└── invitation
```

---

## Entity definition (EntitySchema)

Entities are **not** decorator classes. Each one is a TypeORM `EntitySchema<XxxInterface>` object, centralized
in `backend/src/infrastructure/database/schema/*.schema.ts`. The domain interface (`domain/entities/`) is plain
and ORM-free. DB column names are mapped explicitly via `name` (snake_case); indexes are declared in `indices`.

```typescript
import { EntitySchema } from 'typeorm';
import { BlogpostInterface, BlogpostStatus } from '@/domain/entities/blogpost/blogpost.entity.interface';

export const BlogpostSchema = new EntitySchema<BlogpostInterface>({
  name: 'blogpost',
  columns: {
    id: { type: 'uuid', primary: true },
    title: { type: 'varchar', length: '255', nullable: false },
    slug: { type: 'varchar', length: '255', nullable: false },
    content: { type: 'text', nullable: false },
    status: { type: 'enum', enum: BlogpostStatus, nullable: false, default: BlogpostStatus.DRAFT },
    createdAt: { name: 'created_at', type: 'timestamp with time zone', createDate: true },
    updatedAt: { name: 'updated_at', type: 'timestamp with time zone', updateDate: true },
  },
  indices: [
    { name: 'idx__blogpost-slug', columns: ['slug'] },
    { name: 'idx__blogpost-status', columns: ['status'] },
  ],
});
```

Register each schema in `infrastructure/database/schema/index.ts`.

---

## Migration Management

### Creating a migration

**Timestamp**: the migration file name uses the current Unix timestamp in milliseconds (`date +%s` then append
`000`). NEVER invent a timestamp or increment the previous one.

```bash
date +%s                                     # → 1778587830
# File name: {timestamp}000-{MigrationName}.ts   e.g. 1778587830000-AddBlogpostTable.ts

pnpm migration:generate src/infrastructure/database/migrations/AddBlogpostTable
```

### Migrations are FORWARD-ONLY — never delete or edit a shipped migration

Once a migration is merged to `main` (or run anywhere shared) it is **immutable**. NEVER delete it, rename it,
or change its `up()`/`down()` — it is recorded in the `migrations` table on every environment. To undo a shipped
migration's effect, add a **NEW** migration that reverses it. Only a migration living **solely on your unmerged
branch** may be edited/removed (check with `git ls-tree -r origin/main --name-only | grep <MigrationName>`).

### Migration structure

Generated migrations use **raw SQL** through `queryRunner.query()`.

```typescript
// migrations/1778587830000-AddBlogpostTable.ts
import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBlogpostTable1778587830000 implements MigrationInterface {
  name = 'AddBlogpostTable1778587830000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "blogpost" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" varchar(255) NOT NULL,
        "slug" varchar(255) NOT NULL,
        "created_at" timestamp with time zone NOT NULL DEFAULT now(),
        CONSTRAINT "PK_blogpost" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`CREATE INDEX "idx__blogpost-slug" ON "blogpost" ("slug")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "blogpost"`);
  }
}
```

### Commands

```bash
pnpm migration:run                 # Run pending migrations
pnpm migration:revert              # Revert the last migration
pnpm migration:generate <path>     # Generate from schema diff
pnpm migration:create <path>       # Empty migration (hand-written SQL)
```

---

## Database Setup

```bash
pnpm start:database   # PostgreSQL + Adminer (Docker)
pnpm fixtures:load    # Seed dev data
# Adminer UI → http://localhost:8089 (System: PostgreSQL, Server: postgres)
```

---

## Indexes

Declare indexes **both** places — declarative on the `EntitySchema` `indices` array, **and** as raw-SQL
`CREATE INDEX` inside the migration `up()`. Name explicitly (`idx__<table>-<col>`):

```typescript
// EntitySchema.indices
indices: [{ name: 'idx__blogpost-slug', columns: ['slug'] }],

// Inside the migration up()
await queryRunner.query(`CREATE INDEX "idx__blogpost-slug" ON "blogpost" ("slug")`);
```

---

## Repository Pattern

### Filter & aggregate in SQL, not in JS

Do the **selection** and the **aggregate** inside the **repository, in a single SQL query** — never load
everything then filter/compute in JS in the use case (N+1, memory, slow). A business selection derived from an
aggregate ("published this month", "without a picture") → a **named repo method** with the condition in SQL
(`COALESCE`/`SUM`, `NOT EXISTS`).

### Search: `buildFindAllQuery` + `findAll` + `countFindAll`

For paginated/searchable lists, split into a private query builder (filters only), `findAll` (adds sort +
pagination), and `countFindAll` (total, unpaginated). **Never** use `getManyAndCount()` — it counts after
pagination. See `search-endpoints.md`.

### Typed errors in repositories

Catch Postgres errors and throw typed codes via `isDatabaseUniqueConstraintError`
(`backend/src/infrastructure/database/errors/errors.helper.ts`):

```typescript
async create(user: UserInterface): Promise<void> {
  try {
    await this.repository.save(user);
  } catch (error) {
    if (isDatabaseUniqueConstraintError(error, 'idx__user-email')) {
      throw UserRepositoryErrorCodes.USER_EMAIL_ALREADY_EXISTS;
    }
    throw error;
  }
}
```

### Relations

Load essential relations in `findById` via `relations: [...]` — never a second fetch. Type the return with a
`XxxWithRelationsInterface` that makes the relations **required**, so use cases access them without `?.`.

---

## Common Errors

| Error | Fix |
|-------|-----|
| Filtering/aggregating in JS | Named repo method, aggregate in SQL |
| `getManyAndCount()` for search | `findAll` + `countFindAll` separately |
| Editing a shipped migration | Add a new forward migration instead |
| Missing index on filtered/sorted column | Add an index (`EntitySchema.indices` + migration) |

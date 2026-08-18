---
paths: ["backend/**"]
---

# Backend Serializers - Patterns & Conventions

Serializers live in `backend/src/entrypoints/api/serializers/`. Every serialized payload is validated
against its Zod schema before it leaves the process (`SomeSchemaParser.parse(payload)`).

---

## Key Principles

### 1. List vs Single

**IMPORTANT**: lists must stay **light** for performance (less data = faster response, less client memory).

| Type | Method | Content |
|------|--------|---------|
| **GetAll** | `serializeForList()` | Essential fields + `aggregate` (NO nested arrays) |
| **GetOne** | `serialize()` | All fields + full relations |

```typescript
// List - light (no full relation arrays → use aggregate counts)
static serializeForList(blogpost: BlogpostInterface): BlogpostListType {
  return {
    id: blogpost.id,
    title: blogpost.title,
    slug: blogpost.slug,
    status: blogpost.status,
    createdAt: blogpost.createdAt,
    aggregate: { commentsCount: blogpost.comments?.length ?? 0 },
  };
}

// Detail - complete
static serialize(blogpost: BlogpostInterface): BlogpostResponseType {
  return {
    id: blogpost.id,
    title: blogpost.title,
    content: blogpost.content,
    author: { id: blogpost.author.id, firstName: blogpost.author.firstName },
  };
}
```

### 2. `aggregate` Convention

**Computed** data uses the `aggregate` prefix, so a consumer never confuses a stored field with a derived value:

```typescript
// GOOD
aggregate: { commentsCount: 4 }

// BAD - ambiguous
commentsCount: 4  // stored column or computed?
```

### 3. `id` Required in Sub-Objects

**Every relation sub-object must include its `id`**:

```typescript
// GOOD
author: { id: 'user-uuid', firstName: 'Jean' }

// BAD
author: { firstName: 'Jean' }  // no id
```

Nuance: this applies to **relation** sub-objects. Summary items nested INSIDE an `aggregate` instead use
**domain-prefixed keys** rather than a bare `id`, so a computed reference is never confused with a stored
relation's id — e.g. `blogpostId`, `authorId`:

```typescript
// GOOD - aggregate item carries a domain-prefixed reference, not a bare id
aggregate: { topAuthors: [{ authorId: 'uuid', postCount: 3 }] }

// BAD - bare id inside an aggregate item (reads like a stored relation)
aggregate: { topAuthors: [{ id: 'uuid', postCount: 3 }] }
```

---

## Admin vs Public

When an entity has a public surface, admin and public consumers get **separate serializer methods** — the
public one omits sensitive/admin-only fields (draft status, internal counts, private relations):

```typescript
// Admin - full payload, admin-only aggregates
static serializeForAdmin(blogpost: BlogpostInterface): BlogpostAdminResponseType {
  return {
    id: blogpost.id,
    title: blogpost.title,
    status: blogpost.status,
    aggregate: { viewsCount: blogpost.viewsCount },
  };
}

// Public - no admin-only fields
static serializeForPublic(blogpost: BlogpostInterface): BlogpostPublicResponseType {
  return {
    id: blogpost.id,
    title: blogpost.title,
    // no status if draft, no viewsCount
  };
}
```

**OperationId**: `{scope}{Entity}{Action}` → `adminBlogpostGetAll`, `publicBlogpostGetOne`.

---

## Checklist

- [ ] `serialize()` (detail) + `serializeForList()` (light list)
- [ ] Admin vs public split when the entity has a public surface
- [ ] Matching Zod schema per method, validated with `SchemaParser.parse()`
- [ ] `id` in every relation sub-object (aggregate items use domain-prefixed keys)
- [ ] Computed data → `aggregate` prefix

## Anti-patterns

```typescript
// Same payload for list and single
// Relation sub-objects without id
// Computed data without the aggregate prefix
// Full nested arrays in the list (use aggregate counts)
// Exposing admin-only fields in a public serializer / forgetting SchemaParser.parse()
```

---

**Reference**: `backend/src/entrypoints/api/serializers/blogpost.serializer.ts`, `user.serializer.ts`

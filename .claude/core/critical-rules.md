# Critical Rules - Minimal Template

<system_context>
Auto-activation: `--validate` (backend), `--safe-mode` (production)
</system_context>

---

<critical_notes>

## Top 5 Non-Negotiable Rules

### 1. NEVER Auto-Commit

Commit ONLY on explicit request: "Create commit", "Git commit", "Commit changes"

- No auto-commit after feature
- No auto-push to remote
- Wait for explicit "commit" request

**Justification**: User must review and approve all changes before commit

**Reference** -> CLAUDE.md (Non-negotiables — never auto-commit/push/force)

---

### 2. NEVER Business Logic in Entrypoints

Entrypoints = Zod validation + use case call ONLY

```typescript
// WRONG - Business logic in entrypoint
const age = new Date().getFullYear() - birthYear;

// CORRECT - Delegate to use case
const result = await useCase.execute({ userId, data });
```

**Justification**: Clean Architecture - separation of concerns

**Reference** -> .claude/rules/backend/architecture.md

---

### 3. NEVER Execute Outside Root

All commands from project root.

```bash
# WRONG
cd backend/ && pnpm test

# CORRECT
pnpm test:be
```

**Justification**: Monorepo workspace integrity

**Reference** -> .claude/core/monorepo-structure.md

---

### 4. MUST Run Validation Workflow (Backend)

After ANY backend modification:

```bash
pnpm test:be && pnpm build:be
```

**NO EXCEPTIONS** - Even for "small changes"

**Reference** -> .claude/rules/backend/quality-gates.md

---

### 5. MUST Respect Clean Architecture

```
domain/         -> NO imports (pure)
application/    -> domain/ ONLY
adapters/       -> domain/ + infrastructure/
infrastructure/ -> domain/ ONLY
entrypoints/    -> all layers
```

**Verify**: Tests + build

**Reference** -> .claude/rules/backend/architecture.md

</critical_notes>

---

## Auto-Activation Flags

**Backend** -> `--validate`, `--think`
**Production** -> `--safe-mode`

---

## MCP Tools

**Backend**: Sequential (architecture)
**Frontend**: Magic (UI), Context7 (patterns)
**Testing**: Playwright (E2E)

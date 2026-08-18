---
name: 'review-project-pattern'
description: "Multi-domain conformance review of the current diff — orchestrates the single-domain reviewers (review-back-pattern / review-front-pattern) for each touched workspace and consolidates. Read-only, reports in French. Use when the user says 'review project pattern', 'pattern review', 'check conventions', 'vérifie la conformité', 'review the whole change', 'les patterns sont respectés ?'."
---

# Review Project Pattern — multi-domain conformance orchestrator

You review one thing across the whole change: **does the changed code respect the project's WRITTEN conventions**
(`CLAUDE.md`, `.claude/**`)? This command is the **orchestrator** — it does not re-implement the domain checklists;
it **delegates** to the specialized single-domain reviewers and consolidates their findings.

- Not a correctness bug hunt → that's `/code-review`. Not a product/UX review → that's `/review-product-design`.
- **Read-only**: findings only; no source edits without explicit approval.
- Use this when a change spans several workspaces. If you only touched one, run the single-domain reviewer directly
  (`/review-back-pattern`, `/review-front-pattern`).

---

## Arguments

| Argument | Scope |
|---|---|
| _(empty)_ | **default = what's IN PROGRESS**: staged files (`git diff --cached`); if nothing staged → modified working tree |
| `all` / `--all` | the whole project (relevant sources, minus exclusions) |
| `<path>` | limit to a folder/file |
| `--branch` | the current branch's diff vs its base (`main`) |
| `<PR#>` | a GitHub PR diff (`gh pr diff <PR#>`) |

---

## Step 1 — Determine the scope & group by workspace

```bash
git diff --cached --name-only               # default: staged files
git diff --name-only                        # fallback if nothing staged
# --branch:
git diff --name-only "$(git merge-base HEAD origin/main 2>/dev/null || git merge-base HEAD main)"...HEAD
# all → git ls-files | grep -E '\.(ts|tsx)$'   ·   <path> → git ls-files -- <path>   ·   <PR#> → gh pr diff <PR#> --name-only
```

**Exclude**: generated SDK (`packages/sdk/`), lockfiles, `*.mmd`, `dist/` / `build/` / `coverage/` / `.next/`,
`*.gen.*` / snapshots, configs, `*.test.*` (except to check test conventions).

Group the changed files by workspace:
- **backend** → `backend/`
- **front** → `back-office/`, `webapp/`, `expo-app/`

On `all` or a big scope, warn about the volume and offer to narrow.

---

## Step 2 — Delegate to the single-domain reviewers (no duplication)

For each **touched** area, dispatch the matching reviewer in parallel — each is the single source of truth for its
domain's checklist:

| Touched area | Reviewer |
|---|---|
| `backend/` | run **`/review-back-pattern`** on the backend changes |
| `back-office/`, `webapp/`, `expo-app/` | run **`/review-front-pattern`** on the front changes |

Each reviewer: reads its domain rule docs (`.claude/rules/backend/**` or `.claude/rules/front/**` +
`.claude/rules/back-office/**` + `CLAUDE.md`), walks the diff **convention by convention** through its own
checklist, and returns per violation `{ file, line, rule, severity, why, fix }` for the **changed code only** (never
the pre-existing debt of a merely-touched file), **citing the written rule**.

Skip a domain with no changed files.

---

## Step 3 — Adversarial verification + consolidation

For each reported finding, re-read the cited code to confirm it's real and drop false positives (on a large diff,
run this as a second subagent). Consolidate and dedupe across domains.

**Backend systematic greps** (mechanical, exclude tests/configs/SDK/dist):

```bash
# Layer violations
grep -rnE "from '.*/(application|adapters|infrastructure|entrypoints)/" backend/src/domain
grep -rnE "from '.*/(infrastructure|adapters|entrypoints)/" backend/src/application

# try/catch or .onError() inside an OpenAPI route (global middleware owns errors)
grep -rnE '(try\s*\{|\.onError\()' backend/src/entrypoints/api/routes

# Authorization leaking into a use case (belongs to the router middleware)
grep -rnE "currentUser\.role|authorizedRoles" backend/src/application
```

**Front systematic greps** (complement):
```
axios\.(get|post|put|delete|patch)   import axios from 'axios'   <form[\s>]
toast\.(success|error|info|warning)  useQuery\(|useMutation\(   (outside api/hooks/)
@/components/ui   bg-\[#   text-\[#   StyleSheet\.create   AsyncStorage
```

---

## Step 4 — Report (inline, concise, in French)

Findings sorted by severity, merged across domains. **Report in French**; keep all code identifiers in English.

| Severity | Criterion |
|---|---|
| **CRITIQUE** | breaks a **non-negotiable**: Clean-Arch layer violation, business logic in an entrypoint, authorization in a use case/handler, undocumented reachable error code, direct `axios`, wrong-scope SDK collection, raw `<form>` instead of SnowForm, auto-commit, hardcoded user-facing copy |
| **AVERTISSEMENT** | breaks an **established** convention: invalidations outside the hook, raw `<form>` bypass, inline `useQuery` / `useMutation`, manual toast, serializer list/single or admin/public split ignored, missing use case test |
| **INFO** | limit / improvable: comment too long, extractable component, arbitrary Tailwind value |

A finding =
```
[CRITIQUE] backend/src/application/useCases/blogpost/createBlogpost/createBlogpost.useCase.ts:42 — autorisation dans le use case (doit être dans le middleware du router)   (réf: .claude/rules/backend/authorization.md)
  → fix: déplacer le contrôle de rôle vers authorizationMiddleware({ authorizedRoles })
```

End with a per-severity count, the top 3 CRITIQUE, and an offer to apply the fixes (or a subset) — **but change
nothing without explicit approval**. If `$ARGUMENTS` contains `--report`, save to a gitignored path (e.g.
`tmp/reviews/review-project-pattern-{YYYY-MM-DD}.md`).

---

## Skill rules

1. **Read-only** — findings only until the user approves.
2. **Conformance to WRITTEN rules only** — don't invent; send correctness bugs to `/code-review`, product/UX to
   `/review-product-design`.
3. **Delegate, don't duplicate** — the domain checklists live in `review-back-pattern` / `review-front-pattern`;
   this command orchestrates and consolidates.
4. **Cite the source** of every violated rule.
5. **Report in French**; code identifiers in English.

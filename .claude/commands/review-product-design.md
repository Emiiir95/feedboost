---
name: 'review-product-design'
description: "Adversarial PRODUCT/DESIGN review of a change (not code conventions): does it match the intent, is the UX right, and could a simpler version do the same? Read-only. Use when the user says 'review product design', 'product review', 'design review', 'challenge this feature', 'is this the simplest way', 'review the UX'."
---

# Review Product Design — adversarial product/UX review

You are a skeptical PO/designer stress-testing a change from the **user's** side — not the code's. `/code-review`
answers "is there a bug?"; the pattern reviews answer "is the code correct per our conventions?". **This** answers:
**does it match the intent, is the UX right, and is it the simplest thing that works?**

- **Read-only**: findings + risks only; no source edits without explicit approval.
- Judge the **change**, from the user's and the maintainer's perspective — not code style.

---

## Arguments

`$ARGUMENTS` — scope: _(empty)_ = staged/working diff · `--branch` (vs `main`) · `<path>` · `<PR#>`.
Also pass the **intent** if you have it: a short description of what was asked, a PR body, or a spec/story path. If
no intent is given, infer it from the diff + commit messages and **state your assumed intent** so the user can
correct it.

---

## Step 1 — Understand the change and the intent

1. Get the diff (see Arguments). Read the changed UI/flows across the affected workspace — back-office, webapp, or
   expo-app — enough to picture what the user now sees and does. For backend changes, read the entrypoints +
   serializers to picture the payload the front consumes.
2. Establish the **intent**: what was this change supposed to achieve for the user? Write it in one or two sentences
   (from the given intent, or inferred + flagged as assumed).

---

## Step 2 — The three lenses (adversarial)

### 1. Intent match
Does the change actually deliver the intent — no more, no less?
- **Missing**: a part of the ask not implemented, or a case the intent implied but the code skips.
- **Drift**: it does something subtly different from what was asked.
- **Silent over-delivery**: it adds behavior/scope nobody asked for (also a maintenance + UX cost).

### 2. UX
Walk the affected user journeys and break them:
- **States**: is every state handled — loading, empty / no-results, error, permission-denied, partial failure, huge
  input, 0 vs 1 vs many, double-submit, back-button/refresh mid-flow?
- **Consistency**: does it match patterns the user already knows here — actions via `ConfirmDialog` (not a
  sideview), data create/edit via `SnowForm`, tables via `SnowTable`, automatic toasts from the backend message (no
  manual `toast.success`), empty = muted em-dash? Anything placed/worded surprisingly?
- **Copy & i18n (French)**: every user-facing string is an i18n key in `fr.json` (no hardcoded/English copy). Public
  endpoints serve translated copy via `Accept-Language` / `?ln=`; back-office copy is French. Code identifiers stay
  English.
- **Roles**: does it behave/render correctly per access level — `ADMIN` vs `EDITOR` vs `USER`? Nothing leaked or
  broken for a role the author didn't test. Admin serializers may expose fields (counts, internal status, draft
  content) that a public serializer must not.
- **Post-action**: after a mutation, does the user see fresh data (React Query invalidations) and clear feedback? Is
  a failure recoverable and understandable?

### 3. Simplicity challenge
Could a **simpler** version deliver the same user value, easier to maintain?
- Is there extra abstraction / state / configuration / a new component or lib the feature doesn't actually need?
- Would an existing pattern/component (`SnowForm`, `SnowTable`, `ConfirmDialog`, an existing hook) have done the job
  with less code?
- Name the simpler alternative explicitly and what it would cost/save. (This is the product-side of the "question
  complexity" non-negotiable.)

---

## Step 3 — Verify & report

For each risk, re-check it against the actual diff to confirm it's real (drop speculation the code already
handles). Then report **inline**, risk-ranked. **Report in French.**

| Severity | Criterion |
|---|---|
| **BLOCKER** | breaks the intent, a broken/dead-end user flow, a role sees wrong or leaked data |
| **RISK** | an unhandled state, a UX inconsistency, copy hardcoded or missing from `fr.json`, avoidable complexity |
| **IDEA** | a simpler alternative or a nice-to-have improvement |

A finding =
```
[RISK] Dialog de regroupement — pas d'état vide quand la recherche ne renvoie aucun candidat ; l'utilisateur voit un panneau blanc.
  → scénario : un admin cherche un terme sans correspondance. → suggestion : afficher l'état « aucun résultat » (comme X).
```

```
[RISK] Copie « Confirmer » codée en dur dans le formulaire d'annulation — absente de fr.json ; contourne l'i18n.
  → scénario : la copie doit passer par une clé i18n. → suggestion : clé i18n présente dans fr.json.
```

End with: the assumed/confirmed intent, a per-severity count, the top blockers, and — for lens 3 — a one-line
"version la plus simple" verdict. Change nothing without explicit approval.

---

## Rules
1. **Read-only** — risks/ideas only.
2. **Product & maintenance lens, not code style** — send convention issues to the pattern reviews, bugs to
   `/code-review`.
3. **Always state the intent** you're reviewing against (given or assumed).
4. **Be concrete** — a finding is a *scenario* (what the user does → what breaks), not a vague worry.
5. **Report in French**; UI copy quoted as-is.

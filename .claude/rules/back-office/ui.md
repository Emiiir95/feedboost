---
paths: ["back-office/**"]
---

# Back-Office UI — design system & display components

## shadcn primitives & the Button

- Vendored shadcn primitives live under **`@/components/shadcn/*`** (NOT the upstream default `@/components/ui`).
  Always import from `@/components/shadcn/...`.
- Thin **`atoms/`** wrappers add project defaults over raw primitives — `atoms/Select`, `atoms/Tooltip`,
  `atoms/NumberInput`, `atoms/PasswordInput`, `atoms/InfoRow`. Prefer the atom when one exists.
- `Button` (`shadcn/button.tsx`) extends stock shadcn with project variants `success` / `warning` / `info` /
  `danger` (plus `destructive` / `outline` / `ghost` / `secondary` / `link`), sizes `icon` / `iconSm`, and a
  **`loading` prop**: `<Button loading={mut.isPending}>` shows a spinner and disables (it sets `disabled` internally).

## Cards & detail sections

Detail / section cards use the shadcn **`Card`** (`@/components/shadcn/card`) with its header / content / footer
subcomponents — it is the canonical container. Don't hand-roll a `rounded-xl border` shell.

## Theming (Tailwind v4) & `cn()`

- **No `tailwind.config.*`** — Tailwind v4 is configured in `styles/main.css` via `@import 'tailwindcss'` +
  `@theme inline` + CSS variables (OKLCh). Use the semantic tokens, not raw hex: `--primary` /
  `--primary-foreground`, `--secondary`, `--muted` / `--muted-foreground`, `--accent`, `--destructive`, `--border`,
  `--ring`, `--sidebar-*`, `--chart-1…5`. Env classes (`env-local` / `env-staging`) may tint the sidebar.
- Merge class names with **`cn()` from `@/utils`** (`twMerge(clsx(...))`). Wrapper atoms take a `className` prop
  merged through `cn`.
- Never hardcode a brand hex in a component (`bg-[#…]`, `style={{ color: '#…' }}`) — rely on the semantic token.
- Muted / secondary text uses the semantic token **`text-muted-foreground`**, never raw `text-gray-*` /
  `text-neutral-*` / `text-slate-*`.

## Status / enum badges

An enum value (blogpost status, editorial status, user role…) is rendered by a dedicated `Status*` component in
`components/organisms/business/` (e.g. `StatusBlogpost`, `RoleBadge`), **never** inline. The recipe: a shadcn
**outline** `Badge` + a lucide **`Circle`** dot coloured via `cn(...)` (`fill-<color>`), and the label from
`t('<domain>.status.<enum>')` (FR i18n). The component takes a plain `status` / `role` enum — it never receives
pre-computed classes. Drive the dot colors from a `Record<enum, string>` map (not chained inline conditionals), and
fall back to a neutral dot for an unknown value.

## Empty values — the muted em-dash

An empty inline value renders as a **muted em-dash `—`**, not nothing. `atoms/InfoRow` uses `{value ?? '—'}`; table
`render` functions use the same `{item.x ?? '—'}`. Keep it consistent — prefer `—` (em-dash) over `-` (hyphen),
styled `text-muted-foreground` when in a data cell.

## i18n in display

Back-office UI copy is **French** via i18next (`locales/fr.json`); all code identifiers stay English. Admin
serializers return French-only labels; a public serializer (consumed by the webapp) may translate — don't assume a
field is already localized for display. Never hardcode a user-facing string in JSX — route it through
`useTranslation()` keyed by domain.

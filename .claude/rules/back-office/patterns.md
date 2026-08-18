# Patterns Back-Office

## Stack

- **React 19 + Vite** + TypeScript
- **React Query** (données serveur)
- **React Hook Form + Zod** (formulaires via SnowForm)
- **Shadcn/UI + Tailwind** (UI)
- **i18next** (FR)

---

## Pattern: ConfirmDialog pour les Actions

**Règle** :
- ✅ **Dialog** : Actions (validation, annulation, changement statut)
- ✅ **Sideview** : Création/Modification de données

```typescript
import { useConfirm } from '@/components/molecules/ConfirmDialog/ConfirmDialogProvider';
import { tryToCloseDialog } from '@/components/molecules/ConfirmDialog/ConfirmDialog';

const { confirm } = useConfirm();

const handleAction = async () => {
  await confirm({
    title: t('action.title'),
    content: (
      <MyActionForm
        onSuccess={() => {
          tryToCloseDialog();  // Ferme le dialog
        }}
      />
    ),
    hideButtons: true,  // Le formulaire gère ses propres boutons
  });
};
```

---

## Pattern: Hooks API

Organisation dans `api/hooks/` :

```typescript
// api/hooks/useBlogpostApi.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AdminApi } from '@/configs/api';
import { CacheKeys } from '@/configs/cacheKeys';

// Query (GET)
export const useBlogposts = () => {
  return useQuery({
    queryKey: CacheKeys.BLOGPOSTS(),
    queryFn: async () => {
      const { data } = await AdminApi.adminBlogpostGetAll();
      return data.blogposts;
    },
  });
};

// Mutation (POST/PUT/DELETE)
export const useCreateBlogpost = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body) => {
      const { data } = await AdminApi.adminBlogpostCreate(body);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CacheKeys.BLOGPOSTS() });
    },
  });
};
```

---

## i18n

Clés organisées par domaine dans `locales/{fr,tr}.json` :

```json
{
  "reservation": {
    "cancellation": {
      "title": "Annulation de réservation",
      "confirmCancellation": "Confirmer l'annulation"
    }
  }
}
```

```typescript
const { t } = useTranslation();
<h1>{t('reservation.cancellation.title')}</h1>

// Interpolation
{t('hint', { defaultAmount: formatPrice(amount) })}
```

---

## Toasts (Gestion Automatique)

**Tous les toasts sont gérés automatiquement par l'interceptor axios.**

- **Erreurs** : Toast automatique avec message traduit par le backend
- **Succès** : Toast automatique si le backend renvoie un message de succès

```typescript
// ❌ PAS BESOIN de gérer les toasts manuellement
try {
  await mutation.mutateAsync(data);
  toast.success('Créé avec succès');  // INUTILE
} catch (e) {
  toast.error(e.message);  // INUTILE
}

// ✅ L'interceptor gère tout
await mutation.mutateAsync(data);
// Toast affiché automatiquement (succès ou erreur)
```

**Référence** → `@.claude/back-office/api-integration.md` (section Gestion des Erreurs)

---

## Règles ESLint

| Pattern interdit | Alternative |
|------------------|-------------|
| `<form>` | `SnowForm` |
| `axios` direct | SDK (`AdminApi.xxx()`) |

---

## Composants Abstraits

| Composant | Doc | Usage |
|-----------|-----|-------|
| **SnowForm** | `@.claude/back-office/form.md` | Formulaires auto-générés depuis Zod |
| **SnowDataTable** | `@.claude/back-office/datatable.md` | Tables avec CRUD |

---

## Anti-patterns

```typescript
// ❌ Sideview pour une action
sideViewActions.openRequest('cancellation', 'Annulation');

// ✅ Dialog pour une action
await confirm({ title: 'Annulation', content: <Form />, hideButtons: true });

// ❌ Oublier tryToCloseDialog()
await mutation.mutateAsync({ id });
onSuccess();  // Dialog reste ouvert !

// ✅ Fermer le dialog
await mutation.mutateAsync({ id });
tryToCloseDialog();
onSuccess();

// ❌ Oublier hideButtons: true
await confirm({ title: 'Action', content: <MyForm /> });

// ✅ Avec hideButtons
await confirm({ title: 'Action', content: <MyForm />, hideButtons: true });
```

---

## Ressources

- **API Integration** : `@.claude/back-office/api-integration.md`
- **Testing** : `@.claude/back-office/testing.md`

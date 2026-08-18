# SnowDataTable - Back-Office

Abstraction au-dessus de DataTable + React Table avec chargement automatique et actions CRUD.

---

## Props Principales

| Prop | Type | Description |
|------|------|-------------|
| `queryKey` | `string[]` | Clé React Query |
| `fetchAllItemsEndpoint` | `() => Promise` | Endpoint de chargement |
| `columnConfig` | `SnowColumnConfig[]` | Configuration des colonnes |
| `actions` | `TableAction[]` | Actions sur chaque ligne |
| `enableGlobalSearch` | `boolean` | Recherche globale |
| `enablePagination` | `boolean` | Pagination |
| `enableSorting` | `boolean` | Tri des colonnes |

---

## Colonnes

```typescript
const columnConfig: SnowColumnConfig<MyType>[] = [
  { key: 'title' },
  { key: 'status', label: 'Statut' },
  { key: 'createdAt', render: item => formatDate(item.createdAt) },
  {
    key: '_extra_fullName',  // Colonne calculée
    label: 'Nom complet',
    render: item => `${item.firstName} ${item.lastName}`,
    searchableValue: item => `${item.firstName} ${item.lastName}`,
  },
  { key: 'id', meta: { defaultHidden: true } },
];
```

---

## Actions

### Click (navigation/callback)

```typescript
{
  type: 'click',
  icon: Edit,
  label: 'Modifier',
  onClick: item => onEditClick(item),
}
```

### Endpoint (mutation API)

```typescript
{
  type: 'endpoint',
  icon: Trash2,
  label: 'Supprimer',
  endpoint: item => MyApi.delete(item.id),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['myData'] }),
  confirm: {
    title: 'Confirmer la suppression',
    confirmDestructive: true,
  },
}
```

### Avec Formulaire

```typescript
{
  type: 'click',
  icon: Podcast,
  label: 'Changer le statut',
  onClick: () => undefined,
  confirm: {
    content: <StatusChangeForm itemId={item.id} />,
    hideButtons: true,
  },
}
```

---

## Exemple

```typescript
<SnowDataTable
  queryKey={CacheKeys.BLOGPOSTS()}
  fetchAllItemsEndpoint={() => getAllBlogposts(domain)}
  columnConfig={columnConfig}
  actions={[
    { type: 'click', icon: Edit, label: t('common.edit'), onClick: onEditClick },
    {
      type: 'endpoint',
      icon: Trash2,
      label: t('common.delete'),
      endpoint: item => AdminApi.adminBlogpostDelete(item.id),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: CacheKeys.BLOGPOSTS() }),
      confirm: { title: t('common.deleteConfirmTitle'), confirmDestructive: true },
    },
  ]}
  enableGlobalSearch
  enablePagination
  enableSorting
/>
```

---

## Bonnes Pratiques

1. **Toujours définir `queryKey`**
2. **`searchableValue`** pour colonnes avec `render` personnalisé
3. **`hideButtons: true`** quand le formulaire dans `confirm.content` gère ses boutons
4. **Invalider les queries** dans `onSuccess`

---

## Fichiers de Référence

- **Source** : `components/nuclei/SnowDataTable/`
- **Exemples** : `components/organisms/dataTables/BlogpostTable.tsx`

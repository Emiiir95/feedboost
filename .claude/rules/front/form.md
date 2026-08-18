---
paths: ["back-office/**","webapp/**"]
---

# SnowForm - Frontend

Automatic form generation from a Zod schema with `@snowpact/snowform`. Used in the **back-office**.

---

## Setup

`configs/setupSnowForm.tsx` wires SnowForm to the Shadcn/UI components; it is initialized in `App.tsx`. The Zod
schema drives which widget renders; `overrides` refine per field.

---

## Complete Example

```typescript
import { zodAdminBlogpostCreateBody } from '@packages/sdk/src';
import { SnowForm } from '@snowpact/snowform';

export const BlogpostForm = ({ blogpostId, onSuccess }: Props) => {
  const queryClient = useQueryClient();

  return (
    <SnowForm
      schema={zodAdminBlogpostCreateBody}
      // Edit mode: load existing values
      // fetchDefaultValues={async () => {
      //   const { data } = await AdminApi.adminBlogpostGetOne(blogpostId);
      //   return data.blogpost;
      // }}
      onSubmit={async values => {
        await AdminApi.adminBlogpostCreate(values);
      }}
      onSuccess={() => {
        queryClient.invalidateQueries({ queryKey: CacheKeys.BLOGPOSTS() });
        onSuccess();
      }}
      onSubmitError={(setManualFormErrors, error) => {
        setManualFormErrors(getErrorsFromAPI(error));
      }}
      overrides={{
        content: { type: 'rich-text' },
        imageUrl: { type: 'media-library', emptyAsNull: true },
      }}
    />
  );
};
```

SDK schema exports are `zod{Scope}{Entity}{Action}Body` (`zodAdminBlogpostCreateBody`, `zodPublicAuthLoginBody`,
…). Pick the scope that matches the endpoint you POST to; never hand-build a body schema that mirrors the API.

---

## Main Props

| Prop                 | Type                         | Description                    |
| -------------------- | ---------------------------- | ------------------------------ |
| `schema`             | `z.ZodSchema`                | Zod schema (from SDK)          |
| `onSubmit`           | `(values) => Promise`        | Submit handler                 |
| `onSuccess`          | `() => void`                 | Callback after success         |
| `onSubmitError`      | `(setErrors, error) => void` | Callback for API errors        |
| `fetchDefaultValues` | `() => Promise`             | Default values (edit mode)     |
| `defaultValues`      | `object`                     | Static default values          |
| `overrides`          | `Record<string, Override>`   | Field customization            |

---

## Mapping Zod → Component

| Zod type / Override     | Component         |
| ----------------------- | ----------------- |
| `z.string()`            | Input (text)      |
| `z.string().email()`    | Input (email)     |
| `z.number()`            | NumberInput       |
| `z.boolean()`           | Switch            |
| `z.date()`              | DatePicker        |
| `z.enum()`              | Select            |
| `type: 'password'`      | PasswordInput     |
| `type: 'textarea'`      | Textarea          |
| `type: 'rich-text'`     | RichTextEditor    |
| `type: 'media-library'` | SelectImageButton |
| `type: 'hidden'`        | input hidden      |

---

## Overrides

```typescript
overrides={{
  password: { type: 'password' },
  description: { type: 'textarea' },
  content: { type: 'rich-text' },
  imageUrl: { type: 'media-library', emptyAsNull: true },

  // Select with a small static enum
  status: {
    type: 'select',
    options: [
      { value: 'draft', label: 'Brouillon' },
      { value: 'published', label: 'Publié' },
    ],
  },

  // Custom render → reusable domain selector
  categoryId: {
    render: ({ value, onChange, error }) => (
      <CategorySelector value={value} onChange={onChange} error={error} />
    ),
  },
}}
```

`emptyAsNull` / `emptyAsUndefined` normalize empty inputs to the shape the SDK schema expects (nullable vs
optional) — pair them with a matching default (`defaultValues={{ imageUrl: null }}`). A field backed by a domain
entity never inlines a raw `<Select>`; its `render` mounts a **reusable selector** and reconciles the
null↔undefined mismatch (`value ?? undefined` in, `onChange(v ?? null)` out).

---

## Shape the SDK Zod schema — don't hand-build

A form's `schema` is the SDK body schema narrowed to the fields it exposes:

- **`.pick({...})`** to expose a subset.
- **`.merge(...)` + `.omit({...})`** to drop server-supplied fields and add display-only ones.
- **Keep the full schema, hide fields** via `{ type: 'hidden' }` when a field is required by the API but set
  elsewhere.

A standalone `z.object({...})` is acceptable **only** when no SDK schema fits, with a one-line comment saying why.

---

## `children` render-prop (custom chrome)

Omit `children` to auto-render every field + a default submit. When a form needs **custom surrounding UI**
(heading, explicit field ordering, custom submit label) pass a render-prop:

```typescript
<SnowForm schema={zodPublicAuthLoginBody} onSubmit={...}>
  {({ renderField, renderSubmitButton }) => (
    <div className="flex flex-col gap-6">
      <h1>{t('authentication.login')}</h1>
      {renderField('email', 'password')}
      {renderSubmitButton({ children: t('authentication.loginButtonLabel') })}
    </div>
  )}
</SnowForm>
```

---

## Best Practices

1. **Use SDK schemas** (`zodXxxBody`) for consistency with the API.
2. **`onSubmitError` + `getErrorsFromAPI`** (`@/api/utils`) to surface backend errors on the right fields.
3. **`emptyAsNull` / `emptyAsUndefined`** for optional/nullable fields.
4. **`fetchDefaultValues`** for edit mode.
5. **Labels auto-translated** via `input.${key}` (i18n).
6. Toasts (success + error) are emitted by the axios interceptor — never toast manually in `onSubmit`.

---

## References

- **Setup**: `configs/setupSnowForm.tsx`
- **Examples**: `components/organisms/forms/`
- **getErrorsFromAPI**: `@/api/utils`

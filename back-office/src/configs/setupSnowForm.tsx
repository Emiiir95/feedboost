/**
 * SnowForm Configuration for Back-Office
 *
 * This file configures SnowForm with:
 * - Shadcn/UI components
 * - Custom business components (RichTextEditor, MediaLibrary, etc.)
 * - i18next translations
 * - Error behavior (scroll + toast)
 *
 * Import this file once at app initialization (e.g., in main.tsx or App.tsx)
 */

import { normalizeDateToISO, setupSnowForm } from '@snowpact/snowform';
import { toast } from 'sonner';

import { NumberInput } from '@/components/atoms/NumberInput';
import { PasswordInput } from '@/components/atoms/PasswordInput';
import { Select } from '@/components/atoms/Select';
import { DatePicker } from '@/components/molecules/DatePicker';
import { SelectImageButton } from '@/components/molecules/MediaLibrary/SelectImageButton';
import { RichTextEditor } from '@/components/molecules/RichTextEditor';
import { Button } from '@/components/shadcn/button';
import { Input } from '@/components/shadcn/input';
import { Switch } from '@/components/shadcn/switch';
import { Textarea } from '@/components/shadcn/textarea';
import i18n from '@/configs/i18n';
import { cn } from '@/utils/common';

// =============================================================================
// Setup Function
// =============================================================================

let isSetup = false;

/**
 * Initialize SnowForm with all components and translations
 * Call this once at app startup
 */
export function setupSnowFormConfig(): void {
  if (isSetup) {
    return;
  }

  setupSnowForm({
    translate: (key: string) => i18n.t(`input.${key}`),

    // Register components
    components: {
      // Text input
      text: ({ value, onChange, onBlur, name, disabled, placeholder, className }) => (
        <Input
          id={name}
          name={name}
          type="text"
          value={value ?? ''}
          onChange={e => onChange(e.target.value)}
          onBlur={onBlur}
          disabled={disabled}
          placeholder={placeholder}
          className={className}
        />
      ),

      // Email input
      email: ({ value, onChange, onBlur, name, disabled, placeholder, className }) => (
        <Input
          id={name}
          name={name}
          type="email"
          value={value ?? ''}
          onChange={e => onChange(e.target.value)}
          onBlur={onBlur}
          disabled={disabled}
          placeholder={placeholder}
          className={className}
        />
      ),

      // Password input - uses dedicated atom component (has internal state for show/hide)
      password: props => <PasswordInput {...props} />,

      // Textarea
      textarea: ({ value, onChange, onBlur, name, disabled, placeholder, className }) => (
        <Textarea
          id={name}
          name={name}
          value={value ?? ''}
          onChange={e => onChange(e.target.value)}
          onBlur={onBlur}
          disabled={disabled}
          placeholder={placeholder}
          className={className}
        />
      ),

      // Select - uses atom component
      select: ({ value, onChange, disabled, placeholder, options }) => (
        <Select
          options={options ?? []}
          value={value ?? undefined}
          onChange={v => onChange(!v || v === '' ? (undefined as unknown as string) : v)}
          disabled={disabled}
          placeholder={placeholder}
          clearable
        />
      ),

      // Checkbox (rendered as Switch)
      checkbox: ({ value, onChange, name, disabled }) => (
        <Switch id={name} checked={value ?? false} onCheckedChange={onChange} disabled={disabled} />
      ),

      // Number input - uses atom component
      number: ({ value, onChange, disabled, placeholder, componentProps }) => (
        <NumberInput
          value={value}
          onChange={onChange}
          emptyValue={null}
          suffix={componentProps?.suffix as string}
          placeholder={placeholder}
          disabled={disabled}
          min={componentProps?.min as number}
          max={componentProps?.max as number}
        />
      ),

      // Date picker
      date: ({ value, onChange, disabled }) => (
        <DatePicker
          disabled={disabled}
          date={typeof value === 'string' ? new Date(value) : (value ?? undefined)}
          onChange={date => onChange(normalizeDateToISO(date))}
          className="w-full"
        />
      ),

      // Rich text editor
      // NOTE: We intentionally don't pass disabled to avoid TipTap's non-reactive editable issue
      'rich-text': ({ value, onChange, placeholder }) => (
        <RichTextEditor value={value ?? ''} onChange={onChange} placeholder={placeholder} />
      ),

      // Media library (image selector)
      'media-library': ({ value, onChange, componentProps }) => {
        const maxSelection = (componentProps?.maxSelection as number) ?? 1;
        const values = Array.isArray(value) ? value : value ? [value] : [];
        return (
          <SelectImageButton
            defaultValue={values}
            maxSelection={maxSelection}
            onSelected={urls => {
              const arr = Array.isArray(urls) ? urls : [urls];
              onChange(maxSelection === 1 ? ((arr[0] ?? null) as unknown as string | string[]) : arr);
            }}
          />
        );
      },
    },

    // Submit button
    submitButton: ({ children, loading, disabled, className }) => (
      <Button type="submit" loading={loading} disabled={disabled} className={cn(className, 'w-full')}>
        {children}
      </Button>
    ),

    // Form styles
    styles: {
      form: 'space-y-4',
      formItem: 'grid gap-2',
      label: 'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
      description: 'text-sm text-muted-foreground',
      errorMessage: 'text-sm font-medium text-destructive',
    },

    // Error behavior (scroll to top on form validation errors + toast)
    onError: (formRef: HTMLFormElement | null) => {
      // Scroll to form top if available, otherwise scroll window
      if (formRef) {
        formRef.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      // Show toast with translated error message
      toast.error(i18n.t('common.formValidationErrors'));
    },
  });

  isSetup = true;
}

// NOTE: Do NOT auto-setup here - let the app call setupSnowFormConfig() explicitly
// This avoids circular dependencies and allows tests to run without the full app context

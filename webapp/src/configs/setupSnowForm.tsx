/**
 * SnowForm Configuration for Webapp
 *
 * Simplified setup for webapp with basic form components.
 */

import { setupSnowForm } from '@snowpact/snowform';
import toast from 'react-hot-toast';

import { Button } from '@/components/shadcn/button';
import { Input } from '@/components/shadcn/input';
import { Textarea } from '@/components/shadcn/textarea';
import { cn } from '@/lib/utils';

let isSetup = false;

/**
 * Initialize SnowForm with webapp components
 * Call this once at app startup
 */
export function setupSnowFormConfig(translate: (key: string) => string): void {
  if (isSetup) {
    return;
  }

  setupSnowForm({
    translate: (key: string) => translate(`input.${key}`),

    components: {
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

      tel: ({ value, onChange, onBlur, name, disabled, placeholder, className }) => (
        <Input
          id={name}
          name={name}
          type="tel"
          value={value ?? ''}
          onChange={e => onChange(e.target.value)}
          onBlur={onBlur}
          disabled={disabled}
          placeholder={placeholder}
          className={className}
        />
      ),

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
    },

    submitButton: ({ children, loading, disabled, className }) => (
      <Button type="submit" loading={loading} disabled={disabled} className={cn(className, 'w-full')}>
        {children}
      </Button>
    ),

    styles: {
      form: 'space-y-6',
      formItem: 'grid gap-2',
      label: 'text-sm font-medium text-foreground',
      description: 'text-sm text-muted-foreground',
      errorMessage: 'text-sm font-medium text-destructive',
    },

    onError: (formRef: HTMLFormElement | null) => {
      if (formRef) {
        formRef.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      toast.error(translate('common.formValidationErrors'));
    },
  });

  isSetup = true;
}

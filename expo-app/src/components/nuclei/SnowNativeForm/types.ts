import type { ReactNode } from 'react';
import type { z } from 'zod';

// ---------------------------------------------------------------------------
// Field component contract
// ---------------------------------------------------------------------------

export interface NativeFieldComponentProps {
  name: string;
  value: unknown;
  onChange: (value: unknown) => void;
  onBlur: () => void;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  componentProps?: Record<string, unknown>;
}

export type NativeFieldRenderer = (props: NativeFieldComponentProps) => ReactNode;

// ---------------------------------------------------------------------------
// Per-field override (consumer-facing)
// ---------------------------------------------------------------------------

export interface FieldOverrideInterface {
  type?: string;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  emptyAsNull?: boolean;
  hidden?: boolean;
  componentProps?: Record<string, unknown>;
  /** Escape hatch: fully custom render bypassing the registry */
  render?: NativeFieldRenderer;
}

// ---------------------------------------------------------------------------
// SnowNativeForm props
// ---------------------------------------------------------------------------

export interface SnowNativeFormProps<
  TSchema extends z.ZodObject<z.ZodRawShape>,
  TResponse = unknown,
> {
  schema: TSchema;
  overrides?: Partial<Record<string, FieldOverrideInterface>>;
  defaultValues?: Partial<z.infer<TSchema>>;
  fetchDefaultValues?: () => Promise<Partial<z.infer<TSchema>>>;
  onSubmit: (values: z.infer<TSchema>) => Promise<TResponse>;
  onSuccess?: (response: TResponse) => void;
  onSubmitError?: (
    setManualFormErrors: (errors: Record<string, string> | null) => void,
    error: unknown,
  ) => void;
  submitLabel?: string;
}

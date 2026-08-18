import React from 'react';
import { TextInput, type TextInputProps } from 'react-native';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const inputVariants = cva('rounded-xl px-4 py-3.5 text-base text-foreground bg-card border', {
  variants: {
    state: {
      default: 'border-border',
      error: 'border-destructive',
      disabled: 'opacity-50 border-border',
    },
  },
  defaultVariants: {
    state: 'default',
  },
});

type InputProps = TextInputProps &
  VariantProps<typeof inputVariants> & {
    error?: boolean;
  };

function Input({ className, state, error, editable, ...props }: InputProps) {
  const resolvedState = error ? 'error' : editable === false ? 'disabled' : (state ?? 'default');

  return (
    <TextInput
      className={cn(inputVariants({ state: resolvedState }), className)}
      placeholderTextColor="#8E99A4"
      editable={editable}
      {...props}
    />
  );
}

export { Input, inputVariants };
export type { InputProps };

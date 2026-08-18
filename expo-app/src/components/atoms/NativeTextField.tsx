import React from 'react';

import { Input } from '@/components/ui/input';
import type { NativeFieldComponentProps } from '@/components/nuclei/SnowNativeForm/types';

export function NativeTextField({
  value,
  onChange,
  onBlur,
  placeholder,
  disabled,
  error,
  componentProps,
}: NativeFieldComponentProps) {
  const keyboardType = (componentProps?.keyboardType as string) ?? 'default';

  return (
    <Input
      value={(value as string) ?? ''}
      onChangeText={(text: string) => onChange(text)}
      onBlur={onBlur}
      editable={!disabled}
      placeholder={placeholder}
      error={error}
      keyboardType={keyboardType as 'default' | 'email-address' | 'numeric' | 'phone-pad'}
      autoCapitalize="none"
      autoCorrect={false}
    />
  );
}

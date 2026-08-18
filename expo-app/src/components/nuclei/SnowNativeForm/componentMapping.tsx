import React from 'react';

import type { NativeFieldRenderer } from './types';
import { NativeTextField } from '@/components/atoms/NativeTextField';
import { NativePasswordField } from '@/components/atoms/NativePasswordField';

// ---------------------------------------------------------------------------
// Field registry
//
// To add a new field type:
//   1. Create a component in components/atoms/ implementing NativeFieldComponentProps
//   2. Register it here with registerField() or add it to defaultRegistry
// ---------------------------------------------------------------------------

const defaultRegistry: Record<string, NativeFieldRenderer> = {
  text: (props) => <NativeTextField {...props} />,
  email: (props) => <NativeTextField {...props} componentProps={{ ...props.componentProps, keyboardType: 'email-address' }} />,
  password: (props) => <NativePasswordField {...props} />,
};

const customRegistry: Record<string, NativeFieldRenderer> = {};

/**
 * Register a custom field renderer.
 * Call this at app startup (e.g. in configs/) to extend the form.
 *
 * @example
 * registerField('switch', (props) => <NativeSwitchField {...props} />);
 */
export function registerField(type: string, renderer: NativeFieldRenderer): void {
  customRegistry[type] = renderer;
}

/**
 * Lookup a field renderer by type.
 * Custom registrations take priority over defaults.
 */
export function getFieldRenderer(type: string): NativeFieldRenderer | undefined {
  return customRegistry[type] ?? defaultRegistry[type];
}

import { useState } from 'react';

import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@/components/shadcn/input-group';

interface NumberInputProps {
  value: number | null | undefined;
  onChange: (value: number | null) => void;
  /** Value to use when input is empty. Defaults to null. */
  emptyValue?: number | null;
  /** If set, treat null as this value for display purposes. */
  nullAs?: number;
  suffix?: string;
  placeholder?: string;
  disabled?: boolean;
  min?: number;
  max?: number;
  className?: string;
}

/**
 * A controlled number input that properly handles:
 * - Typing 0 (not confused with empty)
 * - Erasing to empty (shows placeholder while editing)
 * - Converting empty to a configured value on blur
 * - Optional suffix display (e.g., €)
 *
 * Uses internal state only during active editing to allow
 * temporary empty state while typing.
 */
export function NumberInput({
  value,
  onChange,
  emptyValue = null,
  nullAs,
  suffix,
  placeholder,
  disabled,
  min,
  max,
  className,
}: NumberInputProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState('');

  // Effective value: if null and nullAs is set, use nullAs for display
  const effectiveValue = value === null && nullAs !== undefined ? nullAs : value;

  // When not editing, derive display value directly from props
  // This ensures we always show the correct value after data loads
  const isEditEmpty = effectiveValue === null || effectiveValue === undefined;
  const displayValue = isEditing ? editValue : isEditEmpty ? '' : String(effectiveValue);

  const handleFocus = () => {
    setIsEditing(true);
    // Initialize edit value from effective value (respects nullAs)
    setEditValue(effectiveValue === null || effectiveValue === undefined ? '' : String(effectiveValue));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    setEditValue(rawValue);

    // Update parent immediately for valid numbers (responsive UX)
    // but allow empty during editing
    if (rawValue !== '') {
      const numericValue = Number(rawValue);
      if (!Number.isNaN(numericValue)) {
        onChange(numericValue);
      }
    }
  };

  const handleBlur = () => {
    setIsEditing(false);

    if (editValue === '') {
      // Empty field: apply emptyValue
      onChange(emptyValue);
    } else {
      // Ensure final value is a valid number
      const numericValue = Number(editValue);
      if (!Number.isNaN(numericValue)) {
        onChange(numericValue);
      }
    }
  };

  return (
    <InputGroup>
      <InputGroupInput
        type="number"
        value={displayValue}
        onFocus={handleFocus}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        disabled={disabled}
        min={min}
        max={max}
        className={className}
      />
      {suffix && (
        <InputGroupAddon align="inline-end">
          <InputGroupText>{suffix}</InputGroupText>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}

import { useTranslation } from 'react-i18next';

import {
  Select as ShadcnSelect,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/shadcn/select';
import { cn } from '@/utils/common';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

const CLEAR_VALUE = '__clear__';

interface SelectProps {
  value?: string | null;
  onChange?: (value: string | undefined) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  clearable?: boolean;
}

export function Select({ value, onChange, options, placeholder, className, disabled, clearable = false }: SelectProps) {
  const { t } = useTranslation();
  const normalizedValue = value === null ? undefined : value;

  const optionsWithClear = clearable
    ? [{ value: CLEAR_VALUE, label: t('common.selectDefaultNone') }, ...options]
    : options;

  const handleValueChange = (selectedValue: string) => {
    if (selectedValue === CLEAR_VALUE) {
      onChange?.(undefined);
    } else {
      onChange?.(selectedValue);
    }
  };

  const selectValue = normalizedValue || (clearable ? CLEAR_VALUE : '');
  const selectPlaceholder = placeholder || t('common.selectPlaceholder');

  return (
    <ShadcnSelect value={selectValue} onValueChange={handleValueChange} disabled={disabled}>
      <SelectTrigger className={cn('w-full', className)}>
        <SelectValue placeholder={selectPlaceholder} />
      </SelectTrigger>
      <SelectContent>
        {optionsWithClear.map(option => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </ShadcnSelect>
  );
}

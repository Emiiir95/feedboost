import { Label } from '@/components/shadcn/label';

export interface CheckboxOption<T extends string> {
  value: T;
  label: string;
  id?: string;
}

interface CheckboxGroupProps<T extends string> {
  options: CheckboxOption<T>[];
  value: T[];
  onChange: (value: T[]) => void;
  className?: string;
}

export const CheckboxGroup = <T extends string>({
  options,
  value,
  onChange,
  className = '',
}: CheckboxGroupProps<T>) => {
  const handleToggle = (optionValue: T) => {
    const newValue = value?.includes(optionValue)
      ? value.filter(v => v !== optionValue)
      : [...(value || []), optionValue];
    onChange(newValue);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {options.map(option => {
        const checkboxId = option.id || `checkbox-${option.value}`;
        return (
          <div key={option.value} className="flex items-center space-x-2">
            <input
              type="checkbox"
              id={checkboxId}
              checked={value?.includes(option.value) || false}
              onChange={() => handleToggle(option.value)}
              className="h-4 w-4 rounded border-gray-300"
            />
            <Label htmlFor={checkboxId} className="font-normal cursor-pointer">
              {option.label}
            </Label>
          </div>
        );
      })}
    </div>
  );
};

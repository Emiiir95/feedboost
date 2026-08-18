import { Minus, Plus } from 'lucide-react';
import React from 'react';

import { Button } from '@/components/shadcn/button';
import { Input } from '@/components/shadcn/input';
import { Label } from '@/components/shadcn/label';

interface CounterInputProps {
  label: string;
  id: string;
  value: number;
  onChange: (newValue: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
}

export const CounterInput: React.FC<CounterInputProps> = ({
  label,
  id,
  value,
  onChange,
  min = 0,
  max,
  disabled = false,
}) => {
  const handleDecrement = () => {
    const newValue = Math.max(value - 1, min);
    onChange(newValue);
  };

  const handleIncrement = () => {
    const newValue = value + 1;
    if (max !== undefined && newValue > max) {
      return;
    }
    onChange(newValue);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let newValue = Number(e.target.value);

    if (isNaN(newValue)) {
      newValue = min;
    }
    if (max !== undefined && newValue > max) {
      newValue = max;
    }
    if (newValue < min) {
      newValue = min;
    }
    onChange(newValue);
  };

  return (
    <div>
      <Label htmlFor={id} className="block text-xs text-gray-600">
        {label}
      </Label>
      <div className="flex items-center gap-2 mt-1">
        <Button
          type="button"
          size="icon"
          variant="outline"
          onClick={handleDecrement}
          disabled={disabled || value <= min}
          className="h-9 w-9"
        >
          <Minus className="h-4 w-4" />
        </Button>
        <Input
          id={id}
          type="number"
          value={value}
          onChange={handleChange}
          min={min}
          max={max}
          disabled={disabled}
          className="text-center h-9"
        />
        <Button
          type="button"
          size="icon"
          variant="outline"
          onClick={handleIncrement}
          disabled={disabled || (max !== undefined && value >= max)}
          className="h-9 w-9"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

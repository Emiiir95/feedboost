import { Input } from '../shadcn/input';

import { Button } from '@/components/shadcn/button';
import { cn } from '@/utils/common';

interface InputArrayFileProps {
  values: (File | null)[];
  onChange?: (values: (File | null)[]) => void;
  className?: string;
  disabled?: boolean;
}

export function InputArrayFile({ values, onChange, className, disabled }: InputArrayFileProps) {
  return (
    <div className={cn('space-y-2', className)}>
      {values.map((v, i) => (
        <div key={i} className="flex items-center gap-2">
          <Input
            type="file"
            disabled={disabled}
            onChange={e => {
              const file = e.target.files?.[0] || null;
              const newArr = [...values];
              newArr[i] = file;
              onChange?.(newArr);
            }}
          />
          {v instanceof File && <span className="truncate max-w-xs">{v.name}</span>}
          {values.length > 1 && (
            <Button
              type="button"
              variant="destructive"
              size="icon"
              onClick={() => {
                if (values.length > 1) {
                  const newArr = [...values];
                  newArr.splice(i, 1);
                  onChange?.(newArr);
                }
              }}
            >
              ×
            </Button>
          )}
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          onChange?.([...values, null]);
        }}
      >
        +
      </Button>
    </div>
  );
}

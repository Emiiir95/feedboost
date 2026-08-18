import { t } from 'i18next';
import { Trash } from 'lucide-react';

import { Input } from '../shadcn/input';

import { Button } from '@/components/shadcn/button';
import { cn } from '@/utils/common';

interface InputArrayProps<T = string | number> {
  values: T[];
  onChange?: (values: T[]) => void;
  className?: string;
  disabled?: boolean;
  placeholder?: string;
  type?: 'number' | 'text';
}

export function InputArray<T = string | number>({
  values,
  onChange,
  className,
  disabled,
  placeholder,
  type = 'text',
}: InputArrayProps<T>) {
  return (
    <div className={cn('space-y-2', className)}>
      {values.map((v, i) => (
        <div key={i} className="flex items-center gap-2">
          <Input
            type={type}
            value={type === 'number' ? (v as number) : (v as string)}
            onChange={e => {
              const newArr = [...values];
              newArr[i] = type === 'number' ? (Number(e.target.value) as T) : (e.target.value as T);
              onChange?.(newArr);
            }}
            onFocus={e => {
              if (type === 'number' && e.target.value === '0') {
                e.target.select();
              }
            }}
            disabled={disabled}
            placeholder={placeholder}
          />
          {values.length > 1 && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => {
                if (values.length > 1) {
                  const newArr = [...values];
                  newArr.splice(i, 1);
                  onChange?.(newArr);
                }
              }}
            >
              <Trash className="w-4 h-4" />
            </Button>
          )}
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          if (type === 'number') {
            onChange?.([...values, 0 as T]);
          } else {
            onChange?.([...values, '' as T]);
          }
        }}
      >
        + {t('common.add')}
      </Button>
    </div>
  );
}

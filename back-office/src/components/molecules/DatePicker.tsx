import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Calendar as CalendarIcon, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/shadcn/button';
import { Calendar } from '@/components/shadcn/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/shadcn/popover';
import { cn } from '@/utils/common';

interface DatePickerProps {
  date?: Date;
  onChange?: (date?: Date) => void;
  className?: string;
  disabled?: boolean;
}

export function DatePicker({ date, onChange, className, disabled }: DatePickerProps) {
  const { t } = useTranslation();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={'outline'}
          className={cn(
            'w-[280px] justify-start text-left font-normal relative group',
            !date && 'text-muted-foreground',
            disabled && 'opacity-50 cursor-not-allowed',
            className
          )}
          disabled={disabled}
        >
          <div className="flex items-center">
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date ? format(date, 'PPP', { locale: fr }) : <span>{t('common.pickADate')}</span>}
          </div>
          {date && !disabled && (
            <div
              className="absolute right-2 opacity-70 hover:opacity-100 cursor-pointer inline-flex items-center justify-center h-6 w-6 rounded hover:bg-gray-100"
              onClick={e => {
                e.stopPropagation();
                onChange?.(undefined);
              }}
            >
              <X className="h-4 w-4" />
            </div>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          mode="single"
          selected={date}
          onSelect={selectedDate => {
            onChange?.(selectedDate);
          }}
          initialFocus
          disabled={disabled}
          locale={fr}
        />
      </PopoverContent>
    </Popover>
  );
}

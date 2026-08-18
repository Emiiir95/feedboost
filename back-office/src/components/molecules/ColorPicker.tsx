import { Palette, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/shadcn/button';
import { Input } from '@/components/shadcn/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/shadcn/popover';
import { cn } from '@/utils/common';

interface ColorPickerProps {
  value?: string;
  onChange?: (color?: string) => void;
  className?: string;
  disabled?: boolean;
}

const PRESET_COLORS = [
  { name: 'Bleu', value: '#3B82F6' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Jaune', value: '#EAB308' },
  { name: 'Vert', value: '#22C55E' },
  { name: 'Rose', value: '#EC4899' },
  { name: 'Cyan', value: '#06B6D4' },
];

export function ColorPicker({ value, onChange, className, disabled }: ColorPickerProps) {
  const { t } = useTranslation();
  const [customColor, setCustomColor] = useState(value || '#000000');

  const handleColorChange = (newColor: string) => {
    setCustomColor(newColor);
    onChange?.(newColor);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'w-[280px] justify-start text-left font-normal relative group',
            !value && 'text-muted-foreground',
            disabled && 'opacity-50 cursor-not-allowed',
            className
          )}
          disabled={disabled}
        >
          <div className="flex items-center">
            {value ? (
              <>
                <div className="mr-2 h-5 w-5 rounded border border-gray-300" style={{ backgroundColor: value }} />
                <span className="font-mono text-sm">{value.toUpperCase()}</span>
              </>
            ) : (
              <>
                <Palette className="mr-2 h-4 w-4" />
                <span>{t('colorPicker.chooseColor')}</span>
              </>
            )}
          </div>
          {value && !disabled && (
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
      <PopoverContent className="w-[280px] p-4" align="start">
        <div className="space-y-4">
          <label className="text-sm font-medium mb-2 block">{t('colorPicker.customColor')}</label>
          <div className="flex">
            <Input
              type="color"
              value={customColor}
              onChange={e => handleColorChange(e.target.value)}
              className="cursor-pointer border-0 shadow-none flex-1 h-10.5"
              disabled={disabled}
            />
            <Input
              type="text"
              value={customColor}
              onChange={e => {
                const value = e.target.value;
                if (/^#[0-9A-Fa-f]{0,6}$/.test(value)) {
                  setCustomColor(value);
                  if (value.length === 7) {
                    handleColorChange(value);
                  }
                }
              }}
              className="w-24 h-7 mt-1.5 font-mono text-sm"
              placeholder="#000000"
              disabled={disabled}
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">{t('colorPicker.definedColors')}</label>
            <div className="grid grid-cols-6 gap-2">
              {PRESET_COLORS.map(preset => (
                <button
                  key={preset.value}
                  type="button"
                  className={cn(
                    'h-8 rounded ring-2 border border-white transition-all',
                    value === preset.value ? 'ring-neutral-400' : 'ring-neutral-50 hover:ring-neutral-400'
                  )}
                  style={{ backgroundColor: preset.value }}
                  onClick={() => handleColorChange(preset.value)}
                  disabled={disabled}
                  title={preset.name}
                  aria-label={preset.name}
                />
              ))}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

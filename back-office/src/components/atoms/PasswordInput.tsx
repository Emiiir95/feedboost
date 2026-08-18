import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

import { Input } from '@/components/shadcn/input';
import { cn } from '@/utils/common';

interface PasswordInputProps {
  value: string | null | undefined;
  onChange: (value: string) => void;
  onBlur?: () => void;
  name?: string;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

/**
 * Password input with show/hide toggle button.
 * Reusable component for authentication forms.
 */
export function PasswordInput({ value, onChange, onBlur, name, disabled, placeholder, className }: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative">
      <Input
        id={name}
        name={name}
        type={showPassword ? 'text' : 'password'}
        value={value ?? ''}
        onChange={e => onChange(e.target.value)}
        onBlur={onBlur}
        disabled={disabled}
        placeholder={placeholder}
        className={cn('pr-10', className)}
      />
      <button
        type="button"
        onClick={() => setShowPassword(prev => !prev)}
        disabled={disabled}
        tabIndex={-1}
        className={cn(
          'absolute right-3 top-1/2 -translate-y-1/2',
          'text-muted-foreground hover:text-foreground',
          'focus:outline-none',
          disabled && 'cursor-not-allowed opacity-50'
        )}
      >
        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

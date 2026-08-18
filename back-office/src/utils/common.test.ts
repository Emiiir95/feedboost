import { describe, expect, it } from 'vitest';

import { cn } from './common';

describe('cn', () => {
  it('should return an empty string with no arguments', () => {
    expect(cn()).toBe('');
  });

  it('should join multiple class strings with a single space', () => {
    expect(cn('flex', 'items-center', 'gap-2')).toBe('flex items-center gap-2');
  });

  it('should ignore falsy values (undefined, null, false, empty string)', () => {
    expect(cn(undefined, null, false, '', 'text-sm')).toBe('text-sm');
    expect(cn(undefined, null, false, '')).toBe('');
  });

  it('should keep only the truthy branch of a conditional expression', () => {
    const isActive = false;
    const isDisabled = true;
    expect(cn('base', isActive && 'active', isDisabled && 'disabled')).toBe('base disabled');
  });

  it('should resolve object syntax (clsx) keeping keys whose value is truthy', () => {
    expect(cn({ 'text-red-500': true, hidden: false, block: true })).toBe('text-red-500 block');
  });

  it('should flatten nested arrays of classes', () => {
    expect(cn(['flex', 'flex-col'], ['gap-4'])).toBe('flex flex-col gap-4');
  });

  it('should let the last conflicting tailwind utility win (twMerge padding)', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });

  it('should let the last conflicting tailwind utility win (twMerge text color)', () => {
    expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
  });

  it('should keep non-conflicting tailwind utilities from the same axis prefix', () => {
    // px and py do not conflict, so both survive alongside the resolved padding
    expect(cn('px-2', 'py-4')).toBe('px-2 py-4');
  });

  it('should merge a base class list with conditional overrides (real cn usage)', () => {
    const result = cn('rounded-md border p-2', 'p-4', { 'border-destructive': true });
    expect(result).toBe('rounded-md border p-4 border-destructive');
  });
});

import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { zodOmit, zodPick } from './zod';

const baseSchema = z.object({
  id: z.string(),
  name: z.string(),
  age: z.number(),
});

describe('zodPick', () => {
  it('should keep only a single picked key in the shape', () => {
    const picked = zodPick(baseSchema, 'id');
    expect(Object.keys(picked.shape)).toEqual(['id']);
  });

  it('should keep only the picked keys in the shape', () => {
    const picked = zodPick(baseSchema, 'id', 'name');
    expect(Object.keys(picked.shape).sort()).toEqual(['id', 'name']);
  });

  it('should strip non-picked keys when parsing', () => {
    const picked = zodPick(baseSchema, 'id');
    expect(picked.parse({ id: 'abc', name: 'ignored', age: 42 })).toEqual({ id: 'abc' });
  });

  it('should still enforce validation on the picked key', () => {
    const picked = zodPick(baseSchema, 'age');
    expect(picked.safeParse({ age: 'not-a-number' }).success).toBe(false);
    expect(picked.safeParse({ age: 30 }).success).toBe(true);
  });

  it('should not require the non-picked keys', () => {
    const picked = zodPick(baseSchema, 'id');
    // name and age are absent yet parsing succeeds because they were dropped
    expect(picked.safeParse({ id: 'abc' }).success).toBe(true);
  });

  it('should return an empty object schema when no keys are provided', () => {
    const picked = zodPick(baseSchema);
    expect(Object.keys(picked.shape)).toEqual([]);
    expect(picked.parse({ id: 'abc', age: 1 })).toEqual({});
  });

  it('should return a ZodObject instance', () => {
    expect(zodPick(baseSchema, 'id')).toBeInstanceOf(z.ZodObject);
  });
});

describe('zodOmit', () => {
  it('should drop a single omitted key from the shape', () => {
    const omitted = zodOmit(baseSchema, 'age');
    expect(Object.keys(omitted.shape).sort()).toEqual(['id', 'name']);
  });

  it('should drop several omitted keys from the shape', () => {
    const omitted = zodOmit(baseSchema, 'age', 'name');
    expect(Object.keys(omitted.shape)).toEqual(['id']);
  });

  it('should strip the omitted key when parsing', () => {
    const omitted = zodOmit(baseSchema, 'age');
    expect(omitted.parse({ id: 'abc', name: 'john', age: 42 })).toEqual({ id: 'abc', name: 'john' });
  });

  it('should still enforce validation on the remaining keys', () => {
    const omitted = zodOmit(baseSchema, 'age');
    expect(omitted.safeParse({ id: 'abc' }).success).toBe(false);
    expect(omitted.safeParse({ id: 'abc', name: 'john' }).success).toBe(true);
  });

  it('should keep all keys when no key is omitted', () => {
    const omitted = zodOmit(baseSchema);
    expect(Object.keys(omitted.shape).sort()).toEqual(['age', 'id', 'name']);
  });

  it('should return a ZodObject instance', () => {
    expect(zodOmit(baseSchema, 'age')).toBeInstanceOf(z.ZodObject);
  });
});

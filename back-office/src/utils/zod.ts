/* eslint-disable @typescript-eslint/no-explicit-any */
import { z } from 'zod';

/**
 * Extracts specific properties from a Zod object schema
 * @param schema - The source Zod object schema
 * @param keys - The keys to extract
 * @returns A new Zod schema with only the selected properties
 */
export function zodPick<T extends z.ZodRawShape, K extends keyof T>(
  schema: z.ZodObject<T>,
  ...keys: K[]
): z.ZodObject<Pick<T, K>> {
  const pickObject: Record<string, true> = {};
  keys.forEach(key => {
    pickObject[key as string] = true;
  });
  return schema.pick(pickObject as any);
}

/**
 * Excludes specific properties from a Zod object schema
 * @param schema - The source Zod object schema
 * @param keys - The keys to exclude
 * @returns A new Zod schema without the specified properties
 */
export function zodOmit<T extends z.ZodRawShape, K extends keyof T>(
  schema: z.ZodObject<T>,
  ...keys: K[]
): z.ZodObject<Omit<T, K>> {
  const omitObject: Record<string, true> = {};
  keys.forEach(key => {
    omitObject[key as string] = true;
  });
  return schema.omit(omitObject as any) as z.ZodObject<Omit<T, K>>;
}

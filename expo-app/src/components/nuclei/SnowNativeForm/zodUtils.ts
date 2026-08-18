import { z } from 'zod';

export function unwrapZod(field: z.ZodTypeAny): z.ZodTypeAny {
  if (field instanceof z.ZodOptional || field instanceof z.ZodNullable) {
    return unwrapZod(field.unwrap());
  }
  if (field instanceof z.ZodDefault) {
    return unwrapZod(field._def.innerType);
  }
  return field;
}

export function isZodEmail(field: z.ZodTypeAny): boolean {
  const inner = unwrapZod(field);
  if (inner instanceof z.ZodString) {
    return inner._def.checks?.some((c: { kind: string }) => c.kind === 'email') ?? false;
  }
  return false;
}

export function inferFieldType(field: z.ZodTypeAny): string {
  if (isZodEmail(field)) return 'email';

  const inner = unwrapZod(field);
  if (inner instanceof z.ZodBoolean) return 'switch';
  if (inner instanceof z.ZodNumber) return 'number';

  return 'text';
}

export function buildDefaults(shape: Record<string, z.ZodTypeAny>): Record<string, unknown> {
  const defaults: Record<string, unknown> = {};
  for (const [key, field] of Object.entries(shape)) {
    const inner = unwrapZod(field);
    if (inner instanceof z.ZodString) defaults[key] = '';
    else if (inner instanceof z.ZodNumber) defaults[key] = 0;
    else if (inner instanceof z.ZodBoolean) defaults[key] = false;
    else defaults[key] = undefined;
  }
  return defaults;
}

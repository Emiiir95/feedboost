/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { it, expect } from 'vitest';
import { z } from 'zod';

type ValidationRule = {
  type: 'required' | 'min' | 'max' | 'pattern' | 'enum';
  field: string;
  value?: number;
  message?: string;
};

export function testZodSchemaWithValidData<T extends z.ZodType, U extends z.infer<T>>(
  schema: T,
  validData: U,
  options: {
    describeName?: string;
  } = {},
) {
  const { describeName = 'Schema validation with valid data' } = options;

  it(describeName, () => {
    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });
}

export function testZodSchemaValidationRules<T extends z.ZodType>(
  schema: T,
  validData: Record<string, unknown>,
  rules: ValidationRule[],
  options: {
    testName?: string;
  } = {},
) {
  const { testName = 'should validate all schema rules correctly' } = options;

  it(testName, () => {
    rules.forEach((rule) => {
      const testData = { ...validData };
      let testDescription = '';

      switch (rule.type) {
        case 'required':
          delete testData[rule.field];
          testDescription = `${rule.field} should be required`;
          break;
        case 'min':
          testData[rule.field] = 'a'.repeat((rule.value ?? 0) - 1);
          testDescription = `${rule.field} should have minimum length of ${rule.value}`;
          break;
        case 'max':
          testData[rule.field] = 'a'.repeat((rule.value ?? 0) + 1);
          testDescription = `${rule.field} should have maximum length of ${rule.value}`;
          break;
        case 'enum':
          testData[rule.field] = 'INVALID_VALUE';
          testDescription = `${rule.field} should only accept valid enum values`;
          break;
      }

      const result = schema.safeParse(testData);
      expect(result.success, testDescription).toBe(false);
      if (!result.success) {
        const errorPath = result.error.issues[0].path;
        expect(errorPath, testDescription).toContain(rule.field);
      }
    });
  });
}

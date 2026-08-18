import { merge, omit, omitBy, unset, cloneDeep } from 'lodash';

/**
 * Removes all keys with undefined values from an object
 * @param obj The object to process
 * @returns A new object with all undefined values removed
 */
export const removeUndefinedKeys = (obj: Record<string, unknown>): Record<string, unknown> => {
  const result: Record<string, unknown> = {};
  Object.keys(obj).forEach((key) => {
    if (obj[key] !== undefined) {
      result[key] = obj[key];
    }
  });
  return result;
};

/**
 * Deeply merges multiple objects into a new object using lodash
 * @param target The target object to merge into
 * @param sources The source objects to merge from
 * @returns A new object with all properties merged deeply
 */
export const deepMerge = <T extends Record<string, unknown>>(target: T, ...sources: Array<Partial<T>>): T => {
  return merge(cloneDeep(target), ...sources) as T;
};

/**
 * Deeply removes specified keys from an object using lodash
 * @param obj The object to process
 * @param keysToRemove Array of key paths to remove (supports dot notation)
 * @returns A new object with specified keys removed
 */
export const deepRemoveKeys = (obj: Record<string, unknown>, keysToRemove: string[]): Record<string, unknown> => {
  const result = cloneDeep(obj);

  keysToRemove.forEach((keyPath) => {
    unset(result, keyPath);
  });

  return result;
};

/**
 * Deeply removes keys based on a predicate function using lodash
 * @param obj The object to process
 * @param predicate Function that returns true for keys to remove
 * @returns A new object with matching keys removed
 */
export const deepRemoveBy = (
  obj: Record<string, unknown>,
  predicate: (value: unknown, key: string) => boolean,
): Record<string, unknown> => {
  const isPlainObject = (val: unknown): val is Record<string, unknown> => {
    return val !== null && typeof val === 'object' && val.constructor === Object;
  };

  const deepOmitBy = (obj: Record<string, unknown>): Record<string, unknown> => {
    const result = omitBy(obj, predicate);

    Object.keys(result).forEach((key) => {
      const value = result[key];
      if (isPlainObject(value)) {
        result[key] = deepOmitBy(value);
      }
    });

    return result;
  };

  return deepOmitBy(cloneDeep(obj));
};

/**
 * Removes specified keys from an object (shallow) using lodash
 * @param obj The object to process
 * @param keysToRemove Array of keys to remove
 * @returns A new object with specified keys removed
 */
export const removeKeys = (obj: Record<string, unknown>, keysToRemove: string[]): Record<string, unknown> => {
  return omit(obj, keysToRemove);
};

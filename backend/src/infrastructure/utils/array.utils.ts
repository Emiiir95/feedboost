/**
 * Converts an array to a comma-separated string for TypeORM simple-array
 * @param array The array to be converted
 * @returns The comma-separated string
 */
export const arrayToSimpleArray = <T>(array: T[]): string => {
  if (!array || !Array.isArray(array)) {
    return '';
  }

  // Escape commas in array items to prevent parsing issues
  return array.map((item) => String(item).replace(/,/g, '\\,')).join(',');
};

/**
 * Converts a comma-separated string from TypeORM simple-array to an array
 * @param str The comma-separated string
 * @returns The array
 */
export const simpleArrayToArray = (str: string): string[] => {
  if (!str) {
    return [];
  }

  // Handle escaped commas properly
  const result: string[] = [];
  let temp = '';
  let escaped = false;

  for (let i = 0; i < str.length; i++) {
    const char = str[i];

    if (escaped) {
      temp += char;
      escaped = false;
      continue;
    }

    if (char === '\\') {
      escaped = true;
      continue;
    }

    if (char === ',') {
      result.push(temp);
      temp = '';
      continue;
    }

    temp += char;
  }

  if (temp) {
    result.push(temp);
  }

  return result;
};

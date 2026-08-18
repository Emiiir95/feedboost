/**
 * Convertit un tableau JavaScript en format de tableau PostgreSQL
 * Format attendu par PostgreSQL: {valeur1,valeur2,valeur3}
 * @param array Le tableau à convertir
 * @returns Une chaîne formatée pour PostgreSQL
 */
export const arrayToPostgresArray = (array: string[]): string => {
  return `{${array.map((item) => `"${item.replace(/"/g, '\\"')}"`).join(',')}}`;
};

/**
 * Convertit une chaîne PostgreSQL en format de tableau JavaScript
 * @param str La chaîne à convertir
 * @returns Un tableau JavaScript
 */
export const postgresArrayToArray = (str: string): string[] => {
  return str
    .replace(/^\{/, '')
    .replace(/\}$/, '')
    .split(',')
    .map((item) => item.replace(/"/g, ''));
};

export const isPostgresArray = (str: string | null | number): boolean => {
  if (str && typeof str === 'string') {
    return str.startsWith('{') && str.endsWith('}');
  }
  return false;
};

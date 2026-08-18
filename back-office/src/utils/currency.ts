/**
 * Currency conversion utilities
 * Backend stores amounts in cents, frontend displays in euros
 */

/**
 * Convert cents to euros
 * @param cents - Amount in cents
 * @returns Amount in euros with precision
 */
export const centsToEuros = (cents: number): number => {
  return cents / 100;
};

/**
 * Convert euros to cents
 * @param euros - Amount in euros
 * @returns Amount in cents (rounded)
 */
export const eurosToCents = (euros: number): number => {
  return Math.round(euros * 100);
};

/**
 * Format amount in euros for display
 * @param cents - Amount in cents
 * @returns Formatted string (e.g., "19.99 €")
 */
export const formatCentsAsEuros = (cents: number): string => {
  const euros = centsToEuros(cents);
  return `${euros.toFixed(2)} €`;
};

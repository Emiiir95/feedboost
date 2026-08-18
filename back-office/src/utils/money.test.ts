import { describe, expect, it } from 'vitest';

import { convertToCents } from './money';

describe('convertToCents', () => {
  // The API rejects non-integer amounts, so every two-decimal input must land on a whole cent
  // even when the float multiplication drifts (19.99 * 100 = 1998.9999999999998).
  it.each([
    [19.99, 1999],
    [8.2, 820],
    [1.1, 110],
    [0.29, 29],
    [100.1, 10010],
    [1024.09, 102409],
    [2000, 200000],
    [0, 0],
  ])('should convert %s € to %s cents', (euros, cents) => {
    expect(convertToCents(euros)).toBe(cents);
  });

  it('should always return an integer for two-decimal amounts', () => {
    for (let euros = 0.01; euros < 50; euros += 0.13) {
      expect(Number.isInteger(convertToCents(Number(euros.toFixed(2))))).toBe(true);
    }
  });
});

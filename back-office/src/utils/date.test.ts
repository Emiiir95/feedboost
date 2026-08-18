import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import {
  computeAgeFromBirthday,
  formatDate,
  formatDateOnly,
  formatDateRangeWithTime,
  formatDateWithTime,
  parseDateOnly,
  toDatetime,
  toISOString,
} from './date';

// Inputs use local wall-clock strings (no trailing Z) so the fr-FR display output
// is stable regardless of the runner's timezone.

describe('formatDate', () => {
  it('formats a date as DD/MM/YYYY (fr-FR)', () => {
    expect(formatDate('2026-02-05T12:00:00')).toBe('05/02/2026');
  });

  it('zero-pads day and month', () => {
    expect(formatDate('2026-01-09T12:00:00')).toBe('09/01/2026');
  });
});

describe('formatDateWithTime', () => {
  it('appends 2-digit hour and minute after the date', () => {
    expect(formatDateWithTime('2026-02-05T14:30:00')).toBe('05/02/2026 14:30');
  });

  it('zero-pads the time components', () => {
    expect(formatDateWithTime('2026-02-05T09:05:00')).toBe('05/02/2026 09:05');
  });
});

describe('toDatetime', () => {
  it('returns a 16-char datetime-local string (YYYY-MM-DDTHH:mm)', () => {
    const out = toDatetime('2026-02-05T14:30:00.000Z');
    expect(out).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    expect(out).toHaveLength(16);
  });

  it('round-trips back to the original UTC instant through toISOString (timezone-agnostic)', () => {
    expect(toISOString(toDatetime('2026-02-05T14:30:00.000Z'))).toBe('2026-02-05T14:30:00.000Z');
  });
});

describe('toISOString', () => {
  it('serializes a UTC instant unchanged', () => {
    expect(toISOString('2026-02-05T14:30:00.000Z')).toBe('2026-02-05T14:30:00.000Z');
  });

  it('parses a date-only string as UTC midnight', () => {
    expect(toISOString('2026-02-05')).toBe('2026-02-05T00:00:00.000Z');
  });
});

describe('formatDateOnly', () => {
  it('returns null for null', () => {
    expect(formatDateOnly(null)).toBeNull();
  });

  it('returns null for undefined', () => {
    expect(formatDateOnly(undefined)).toBeNull();
  });

  it('formats local date components as YYYY-MM-DD', () => {
    expect(formatDateOnly(new Date(2026, 1, 5))).toBe('2026-02-05');
  });

  it('zero-pads single-digit month and day', () => {
    expect(formatDateOnly(new Date(2026, 0, 9))).toBe('2026-01-09');
  });

  it('handles December (month index 11)', () => {
    expect(formatDateOnly(new Date(2026, 11, 25))).toBe('2026-12-25');
  });
});

describe('parseDateOnly', () => {
  it.each([null, undefined, ''])('returns undefined for %s', input => {
    expect(parseDateOnly(input)).toBeUndefined();
  });

  it('parses YYYY-MM-DD into a local Date without UTC shift', () => {
    const date = parseDateOnly('2026-02-05');
    expect(date).toBeInstanceOf(Date);
    expect(date?.getFullYear()).toBe(2026);
    expect(date?.getMonth()).toBe(1);
    expect(date?.getDate()).toBe(5);
  });

  it('uses the date prefix of a full ISO string, ignoring the time', () => {
    const date = parseDateOnly('2026-02-05T23:30:00.000Z');
    expect(date?.getFullYear()).toBe(2026);
    expect(date?.getMonth()).toBe(1);
    expect(date?.getDate()).toBe(5);
  });

  it('accepts a valid leap day', () => {
    const date = parseDateOnly('2024-02-29');
    expect(date?.getMonth()).toBe(1);
    expect(date?.getDate()).toBe(29);
  });

  it('rejects an impossible date instead of silently overflowing', () => {
    expect(parseDateOnly('2026-02-31')).toBeUndefined();
    expect(parseDateOnly('2025-02-29')).toBeUndefined();
  });

  it('returns undefined for an unparseable non-matching string', () => {
    expect(parseDateOnly('not-a-date')).toBeUndefined();
  });
});

describe('computeAgeFromBirthday', () => {
  beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 7, 5, 12, 0, 0));
  });

  afterAll(() => {
    vi.useRealTimers();
  });

  it.each([null, undefined, '', 'not-a-date'])('returns null for invalid input %s', input => {
    expect(computeAgeFromBirthday(input)).toBeNull();
  });

  it('computes full years when the birthday already passed this year', () => {
    expect(computeAgeFromBirthday('2000-01-01')).toBe(26);
  });

  it('subtracts a year when the birthday is later this year', () => {
    expect(computeAgeFromBirthday('2000-12-31')).toBe(25);
  });

  it('counts the birthday as reached on the exact day', () => {
    expect(computeAgeFromBirthday('2000-08-05')).toBe(26);
  });

  it('does not count a birthday falling tomorrow', () => {
    expect(computeAgeFromBirthday('2000-08-06')).toBe(25);
  });

  it('accepts a Date instance directly', () => {
    expect(computeAgeFromBirthday(new Date(2010, 7, 5))).toBe(16);
  });

  it('clamps a future birthday to 0', () => {
    expect(computeAgeFromBirthday('2030-01-01')).toBe(0);
  });
});

describe('formatDateRangeWithTime', () => {
  it('returns null when start is empty', () => {
    expect(formatDateRangeWithTime('', '2026-02-07T18:45:00')).toBeNull();
  });

  it('returns null when end is empty', () => {
    expect(formatDateRangeWithTime('2026-02-05T14:30:00', '')).toBeNull();
  });

  it('joins the two formatted datetimes with an em-dash (default fr-FR)', () => {
    expect(formatDateRangeWithTime('2026-02-05T14:30:00', '2026-02-07T18:45:00')).toBe(
      'jeu. 05/02/2026 14:30 — sam. 07/02/2026 18:45'
    );
  });

  it('honors an explicit locale', () => {
    expect(formatDateRangeWithTime('2026-02-05T14:30:00', '2026-02-07T18:45:00', 'en-US')).toBe(
      'Thu, 02/05/2026, 02:30 PM — Sat, 02/07/2026, 06:45 PM'
    );
  });
});

export const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const formatDateWithTime = (date: string) => {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const toDatetime = (isoString: string): string => {
  const date = new Date(isoString);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
};

export const toISOString = (datetimeLocal: string): string => {
  return new Date(datetimeLocal).toISOString();
};

/**
 * Format a `Date` as `YYYY-MM-DD` (date only, no timezone). Use for date-only fields
 * like `birthday` to avoid an off-by-one-day shift when the value is serialized as UTC.
 */
export const formatDateOnly = (date: Date | undefined | null): string | null => {
  if (!date) return null;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

/**
 * Parse a `YYYY-MM-DD` (or full ISO) string into a local `Date`, without UTC interpretation of the
 * date part. Returns `undefined` for invalid values, including impossible dates like `2026-02-31`
 * that the `Date` constructor would silently normalize into March.
 */
export const parseDateOnly = (input: string | null | undefined): Date | undefined => {
  if (!input) return undefined;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(input);
  if (!match) {
    const fallback = new Date(input);
    return Number.isNaN(fallback.getTime()) ? undefined : fallback;
  }
  const [, ys, ms, ds] = match;
  const y = Number(ys);
  const m = Number(ms);
  const d = Number(ds);
  const date = new Date(y, m - 1, d);
  // Strict validation: if JS absorbed an overflow (e.g. 2026-02-31 → 2026-03-03),
  // the resulting Date won't have the expected components.
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return undefined;
  }
  return date;
};

/**
 * Compute the age in years from a birthday, based on local components (year/month/day).
 * No timezone dependency. Returns `null` if the value is not a valid date.
 */
export const computeAgeFromBirthday = (birthday: string | Date | null | undefined): number | null => {
  const date = typeof birthday === 'string' ? parseDateOnly(birthday) : (birthday ?? undefined);
  if (!date || Number.isNaN(date.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - date.getFullYear();
  const m = today.getMonth() - date.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < date.getDate())) age -= 1;
  return Math.max(0, age);
};

export const formatDateRangeWithTime = (start: string, end: string, locale = 'fr-FR'): string | null => {
  if (!start || !end) return null;
  const fmt = (s: string) =>
    new Date(s).toLocaleString(locale, {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  return `${fmt(start)} — ${fmt(end)}`;
};

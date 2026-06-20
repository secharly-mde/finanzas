export const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

/**
 * Safely converts any date-like value to a native JS Date.
 * Handles: Firestore Timestamps (.seconds / .toDate()), Date objects, strings, numbers.
 */
export function toSafeDate(date) {
  if (!date) return null;
  if (date instanceof Date) return date;
  if (typeof date.toDate === 'function') return date.toDate();
  if (typeof date.seconds === 'number') return new Date(date.seconds * 1000);
  const parsed = new Date(date);
  return isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Returns the current local date as 'YYYY-MM-DD' string.
 * Uses local timezone to avoid the day-shift bug caused by toISOString() in negative UTC offsets.
 */
export function getLocalDateString(date) {
  const d = date ? toSafeDate(date) : new Date();
  if (!d) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats a number as currency.
 * UYU: $1.234,56 (es-UY locale)
 * USD: US$1,234.56 (en-US locale)
 */
export function formatCurrency(amount, currency = 'UYU') {
  if (amount == null || isNaN(amount)) return currency === 'USD' ? 'US$0.00' : '$0,00';

  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      currencyDisplay: 'narrowSymbol',
    })
      .format(amount)
      .replace('$', 'US$');
  }

  return new Intl.NumberFormat('es-UY', {
    style: 'currency',
    currency: 'UYU',
    currencyDisplay: 'narrowSymbol',
  }).format(amount);
}

/**
 * Formats a Date as dd/mm/yyyy.
 */
export function formatDate(date) {
  const d = toSafeDate(date);
  if (!d) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Formats a Date as 'dd MMM' (e.g., '04 Jun').
 */
export function formatDateShort(date) {
  const d = toSafeDate(date);
  if (!d) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const monthShort = MONTHS[d.getMonth()].substring(0, 3);
  return `${day} ${monthShort}`;
}

/**
 * Formats a Date as 'Junio 2026'.
 */
export function formatMonth(date) {
  const d = toSafeDate(date);
  if (!d) return '';
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/**
 * Returns 'YYYY-MM' string from a Date.
 */
export function getMonthKey(date) {
  const d = toSafeDate(date);
  if (!d) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Returns the current month as 'YYYY-MM'.
 */
export function getCurrentMonthKey() {
  return getMonthKey(new Date());
}

/**
 * Parses a 'YYYY-MM' key into {year, month}.
 */
export function parseMonthKey(key) {
  const [yearStr, monthStr] = key.split('-');
  return {
    year: parseInt(yearStr, 10),
    month: parseInt(monthStr, 10),
  };
}

/**
 * Returns {start: Date, end: Date} for a given 'YYYY-MM' month key.
 * start = first day of month at 00:00:00
 * end = last day of month at 23:59:59.999
 */
export function getMonthRange(monthKey) {
  const { year, month } = parseMonthKey(monthKey);
  const start = new Date(year, month - 1, 1, 0, 0, 0, 0);
  const end = new Date(year, month, 0, 23, 59, 59, 999);
  return { start, end };
}

/**
 * Parses an HTML date input value (YYYY-MM-DD) to a Date object.
 */
export function getDateFromInput(inputValue) {
  if (!inputValue) return null;
  const [year, month, day] = inputValue.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Generates a random ID string.
 */
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
}

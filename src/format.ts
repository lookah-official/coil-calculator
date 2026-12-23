/**
 * Pure helpers for number parsing, formatting and temperature units
 *
 * @author imhuso
 */

/** Parse a finite number above 0; returns null for empty, non-numeric or <= 0 input */
export function parsePositiveNumber(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined)
    return null
  const text = typeof raw === 'number' ? String(raw) : raw.trim()
  if (!text)
    return null
  const value = Number(text)
  if (!Number.isFinite(value) || value <= 0)
    return null
  return value
}

/** Parse any finite number, including 0 and negatives (for example temperatures) */
export function parseFiniteNumber(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined)
    return null
  const text = typeof raw === 'number' ? String(raw) : raw.trim()
  if (!text)
    return null
  const value = Number(text)
  if (!Number.isFinite(value))
    return null
  return value
}

/** Format a calculated value without trailing zeros */
export function formatMetric(value: number, maxDecimals = 3): string {
  if (!Number.isFinite(value))
    return '—'
  if (Math.abs(value) < 1e-12)
    return '0'
  const factor = 10 ** maxDecimals
  const rounded = Math.round(value * factor) / factor
  return rounded.toFixed(maxDecimals).replace(/\.?0+$/, '')
}

/** Convert Celsius to Fahrenheit */
export function celsiusToFahrenheit(c: number): number {
  return (c * 9) / 5 + 32
}

/** Convert Fahrenheit to Celsius */
export function fahrenheitToCelsius(f: number): number {
  return ((f - 32) * 5) / 9
}

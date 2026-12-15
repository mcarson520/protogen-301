const DAY_MS = 86_400_000

// Dates are ISO yyyy-mm-dd strings. Math is done in UTC so local time zones don't shift the day.
export function shiftDate(iso: string, days: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)
}

// Sunday on or before the given date.
export function startOfWeek(iso: string): string {
  return shiftDate(iso, -new Date(`${iso}T00:00:00Z`).getUTCDay())
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS)
}

export function formatDay(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

/** A backend timestamp as a local date, e.g. "Dec 10, 2026". SQLite's `YYYY-MM-DD HH:MM:SS` has no zone and is UTC. */
export function formatDate(value: string): string {
  const iso = /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(value) ? `${value.replace(' ', 'T')}Z` : value
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { dateStyle: 'medium' })
}

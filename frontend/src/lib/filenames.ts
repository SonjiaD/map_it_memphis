import { MEMPHIS_TZ } from './dateFormat'

// Filename convention for downloaded maps: {n}_{researcher}_{yyyy-mm-dd}_{hhmm}ct,
// e.g. 1_sonja_deng_2026-07-22_1430ct. Date/time in Memphis local time.
export function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'unknown'
}

export function shapefileFilename(num: number, collectorName: string, startedAt: string | null): string {
  const d = startedAt ? new Date(startedAt) : new Date()
  // en-CA gives YYYY-MM-DD; extract HH and MM in Memphis time for the suffix.
  const date = d.toLocaleDateString('en-CA', { timeZone: MEMPHIS_TZ })
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: MEMPHIS_TZ, hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(d)
  const hh = parts.find(p => p.type === 'hour')?.value ?? '00'
  const mm = parts.find(p => p.type === 'minute')?.value ?? '00'
  return `${num}_${slugify(collectorName)}_${date}_${hh}${mm}ct`
}

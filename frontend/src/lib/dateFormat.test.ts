import { describe, it, expect } from 'vitest'
import { fmtDate, fmtDateCT, fmtTimeCT } from './dateFormat'

describe('null handling', () => {
  it('returns an em dash for null input on all three formatters', () => {
    expect(fmtDate(null)).toBe('—')
    expect(fmtDateCT(null)).toBe('—')
    expect(fmtTimeCT(null)).toBe('—')
  })
})

describe('fmtDateCT / fmtTimeCT (America/Chicago)', () => {
  it('renders a summer (CDT, UTC-5) timestamp in local Memphis time', () => {
    // 2026-07-22T19:30:00Z -> 2:30 PM CDT
    expect(fmtTimeCT('2026-07-22T19:30:00Z')).toBe('2:30 PM')
    expect(fmtDateCT('2026-07-22T19:30:00Z')).toBe('Jul 22, 2026')
  })

  it('renders a winter (CST, UTC-6) timestamp in local Memphis time', () => {
    // 2026-01-15T19:30:00Z -> 1:30 PM CST
    expect(fmtTimeCT('2026-01-15T19:30:00Z')).toBe('1:30 PM')
    expect(fmtDateCT('2026-01-15T19:30:00Z')).toBe('Jan 15, 2026')
  })

  it('rolls back to the previous Memphis-local day near UTC midnight', () => {
    // 2026-01-15T04:00:00Z is 2026-01-14 10:00 PM CST — previous day locally.
    expect(fmtDateCT('2026-01-15T04:00:00Z')).toBe('Jan 14, 2026')
  })

  it('handles the spring-forward DST boundary without an off-by-one hour', () => {
    // 2026-03-08 07:30 UTC = 2:30 AM DST-skipped hour in Chicago; just after the
    // 2 AM -> 3 AM jump, so this should read 3:30 AM CDT, not 2:30.
    expect(fmtTimeCT('2026-03-08T08:30:00Z')).toBe('3:30 AM')
  })
})

describe('fmtDate (machine-local, non-CT)', () => {
  it('returns a non-dash string for a valid ISO date', () => {
    const result = fmtDate('2026-07-22T19:30:00Z')
    expect(result).not.toBe('—')
    expect(result).toMatch(/2026/)
  })
})

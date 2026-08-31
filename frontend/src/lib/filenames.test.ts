import { describe, it, expect } from 'vitest'
import { slugify, shapefileFilename } from './filenames'

describe('slugify', () => {
  it('lowercases and replaces punctuation/spaces with underscores', () => {
    expect(slugify('Sonja Deng!')).toBe('sonja_deng')
  })

  it('strips leading and trailing underscores', () => {
    expect(slugify('  --Test--  ')).toBe('test')
  })

  it.each(['', '   ', '!!!'])('falls back to "unknown" for %j', (input) => {
    expect(slugify(input)).toBe('unknown')
  })
})

describe('shapefileFilename', () => {
  it('builds the expected filename for a CDT (summer) timestamp', () => {
    // 2026-07-22T19:30:00Z -> 2026-07-22, 14:30 CDT
    expect(shapefileFilename(1, 'Sonja Deng', '2026-07-22T19:30:00Z')).toBe('1_sonja_deng_2026-07-22_1430ct')
  })

  it('builds the expected filename for a CST (winter) timestamp', () => {
    // 2026-01-15T19:30:00Z -> 2026-01-15, 13:30 CST
    expect(shapefileFilename(2, 'Test', '2026-01-15T19:30:00Z')).toBe('2_test_2026-01-15_1330ct')
  })

  it('falls back to the current time when startedAt is null, keeping the stable parts', () => {
    const result = shapefileFilename(3, 'Sonja Deng', null)
    expect(result).toMatch(/^3_sonja_deng_\d{4}-\d{2}-\d{2}_\d{4}ct$/)
  })
})

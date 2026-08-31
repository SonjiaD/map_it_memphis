import { describe, it, expect } from 'vitest'
import type { Polygon, FeatureCollection } from 'geojson'
import { computeHeatmap, computeAverageShape, computeShapeOverlapStat } from './consensusHeatmap'

// Small squares inside GRID_BBOX ([-90.12, 35.02, -89.92, 35.19]), sized well above
// one grid cell (CELL_SIZE_KM = 0.08) so intersection behavior is unambiguous.
function square(swLng: number, swLat: number, size: number): Polygon {
  return {
    type: 'Polygon',
    coordinates: [[
      [swLng, swLat],
      [swLng + size, swLat],
      [swLng + size, swLat + size],
      [swLng, swLat + size],
      [swLng, swLat],
    ]],
  }
}

describe('computeHeatmap', () => {
  it('returns an empty collection for no boundaries', () => {
    const result = computeHeatmap([])
    expect(result.features).toHaveLength(0)
  })

  it('gives every intersecting cell full agreement for a single boundary', () => {
    const a = square(-90.0, 35.1, 0.02)
    const result = computeHeatmap([a])
    expect(result.features.length).toBeGreaterThan(0)
    for (const f of result.features) {
      expect(f.properties.agreementCount).toBe(1)
      expect(f.properties.agreementPct).toBe(1)
    }
  })

  it('marks the overlap of two boundaries at full agreement and the rest at half', () => {
    const a = square(-90.0, 35.1, 0.02)
    const b = square(-89.99, 35.1, 0.02) // shifted east, partially overlapping
    const result = computeHeatmap([a, b])
    const counts = result.features.map(f => f.properties.agreementCount)
    expect(counts).toContain(2)
    expect(counts).toContain(1)
    for (const f of result.features) {
      expect(f.properties.agreementPct).toBe(f.properties.agreementCount / 2)
    }
  })
})

describe('computeAverageShape', () => {
  it('returns null for no boundaries', () => {
    expect(computeAverageShape([])).toBeNull()
  })

  it('returns null when nothing meets the threshold', () => {
    // Three disjoint squares: every covered cell has exactly 1/3 agreement, which
    // never reaches the 0.5 threshold (unlike 2 disjoint boundaries, where a single-
    // coverage cell is already exactly at 0.5 and would incorrectly pass).
    const a = square(-90.10, 35.1, 0.02)
    const b = square(-90.06, 35.1, 0.02)
    const c = square(-90.02, 35.1, 0.02)
    const result = computeAverageShape([a, b, c], 0.5)
    expect(result).toBeNull()
  })

  it('returns the qualifying shape with the right sourceCount', () => {
    const a = square(-90.0, 35.1, 0.02)
    const b = square(-90.0, 35.1, 0.02) // identical, 100% agreement everywhere
    const result = computeAverageShape([a, b], 0.5)
    expect(result).not.toBeNull()
    expect(result!.sourceCount).toBe(2)
    expect(['Polygon', 'MultiPolygon']).toContain(result!.geometry.type)
  })
})

describe('computeShapeOverlapStat', () => {
  const shape = square(-90.0, 35.1, 0.02)

  it('returns null when there is no official layer', () => {
    expect(computeShapeOverlapStat(shape, null)).toBeNull()
  })

  it('returns null when the official layer has no polygon features', () => {
    const official: FeatureCollection = {
      type: 'FeatureCollection',
      features: [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [-90.0, 35.1] } }],
    }
    expect(computeShapeOverlapStat(shape, official)).toBeNull()
  })

  it('returns 100 when fully contained in the official boundary', () => {
    const official: FeatureCollection = {
      type: 'FeatureCollection',
      features: [{ type: 'Feature', properties: {}, geometry: square(-90.05, 35.05, 0.1) }],
    }
    expect(computeShapeOverlapStat(shape, official)).toBe(100)
  })

  it('returns 0 when there is no overlap', () => {
    const official: FeatureCollection = {
      type: 'FeatureCollection',
      features: [{ type: 'Feature', properties: {}, geometry: square(-89.5, 35.1, 0.02) }],
    }
    expect(computeShapeOverlapStat(shape, official)).toBe(0)
  })
})

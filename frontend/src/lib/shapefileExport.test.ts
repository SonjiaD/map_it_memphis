import { describe, it, expect } from 'vitest'
import type { Polygon, MultiPolygon } from 'geojson'
import { toPolygonFeatures } from './shapefileExport'

const square: Polygon = {
  type: 'Polygon',
  coordinates: [[[-90.0, 35.1], [-89.98, 35.1], [-89.98, 35.12], [-90.0, 35.12], [-90.0, 35.1]]],
}

describe('toPolygonFeatures', () => {
  it('wraps a Polygon as a single feature, keeping properties and geometry intact', () => {
    const properties = { num: 1, collector: 'Sonja' }
    const features = toPolygonFeatures(square, properties)
    expect(features).toHaveLength(1)
    expect(features[0].type).toBe('Feature')
    expect(features[0].geometry.type).toBe('Polygon')
    expect(features[0].geometry).toEqual(square)
    expect(features[0].properties).toEqual(properties)
  })

  it('splits a MultiPolygon into one Polygon feature per part', () => {
    const multi: MultiPolygon = {
      type: 'MultiPolygon',
      coordinates: [square.coordinates, square.coordinates],
    }
    const properties = { num: 2 }
    const features = toPolygonFeatures(multi, properties)
    expect(features).toHaveLength(2)
    for (const f of features) {
      // Every part must come back as a literal "Polygon" — shp-write silently
      // drops anything else, so leaking "MultiPolygon" through here is the bug
      // this whole function exists to prevent.
      expect(f.geometry.type).toBe('Polygon')
      expect(f.properties).toEqual(properties)
    }
  })

  it('still returns an array for a single-part MultiPolygon', () => {
    const multi: MultiPolygon = { type: 'MultiPolygon', coordinates: [square.coordinates] }
    const features = toPolygonFeatures(multi, {})
    expect(features).toHaveLength(1)
    expect(features[0].geometry.type).toBe('Polygon')
  })
})

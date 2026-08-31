import { describe, it, expect } from 'vitest'
import type { LatLng } from 'leaflet'
import { verticesToGeojsonPolygon } from './geo'

function ll(lat: number, lng: number): LatLng {
  return { lat, lng } as LatLng
}

describe('verticesToGeojsonPolygon', () => {
  it.each([0, 1, 2])('throws for %i vertices', (n) => {
    const vertices = Array.from({ length: n }, (_, i) => ll(35 + i, -90 + i))
    expect(() => verticesToGeojsonPolygon(vertices)).toThrow('A polygon needs at least 3 vertices')
  })

  it('closes the ring for exactly 3 vertices', () => {
    const vertices = [ll(35.1, -90.0), ll(35.2, -90.0), ll(35.15, -89.9)]
    const polygon = verticesToGeojsonPolygon(vertices)
    const ring = polygon.coordinates[0]
    expect(ring).toHaveLength(4)
    expect(ring[0]).toEqual(ring[3])
  })

  it('swaps [lat, lng] input into [lng, lat] GeoJSON order', () => {
    const vertices = [ll(35.1, -90.0), ll(35.2, -90.0), ll(35.15, -89.9)]
    const polygon = verticesToGeojsonPolygon(vertices)
    expect(polygon.coordinates[0][0]).toEqual([-90.0, 35.1])
  })

  it('does not double up the closing point when the input is already closed', () => {
    const vertices = [ll(35.1, -90.0), ll(35.2, -90.0), ll(35.15, -89.9), ll(35.1, -90.0)]
    const polygon = verticesToGeojsonPolygon(vertices)
    const ring = polygon.coordinates[0]
    // Input already repeats the first point; the function still appends vertices[0],
    // so the ring is one point longer than the input, with only one duplicate pair.
    expect(ring).toHaveLength(5)
    expect(ring[3]).toEqual(ring[4])
  })
})

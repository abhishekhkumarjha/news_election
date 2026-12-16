import raw from '../data/india-states.json'

type Ring = number[][]
interface Feature {
  properties: { name: string }
  geometry: { type: 'Polygon'; coordinates: Ring[] } | { type: 'MultiPolygon'; coordinates: Ring[][] }
}

const features = (raw as unknown as { features: Feature[] }).features

// Equirectangular projection corrected for India's mid-latitude.
const K = Math.cos((22 * Math.PI) / 180)
let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
for (const f of features) {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  for (const poly of polys) for (const [lon, lat] of poly[0]) {
    minX = Math.min(minX, lon * K); maxX = Math.max(maxX, lon * K)
    minY = Math.min(minY, -lat); maxY = Math.max(maxY, -lat)
  }
}

export const MAP_W = 1000
const SCALE = MAP_W / (maxX - minX)
export const MAP_H = Math.round((maxY - minY) * SCALE)

export function project(lon: number, lat: number): [number, number] {
  return [(lon * K - minX) * SCALE, (-lat - minY) * SCALE]
}

function ringPath(r: Ring) {
  let d = ''
  for (let i = 0; i < r.length; i++) {
    const [x, y] = project(r[i][0], r[i][1])
    d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1)
  }
  return d + 'Z'
}

function ringArea(r: Ring) {
  let a = 0
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1])
  return Math.abs(a / 2)
}

function ringCentroid(r: Ring): [number, number] {
  let x = 0, y = 0, a = 0
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const f = r[j][0] * r[i][1] - r[i][0] * r[j][1]
    x += (r[j][0] + r[i][0]) * f
    y += (r[j][1] + r[i][1]) * f
    a += f
  }
  if (Math.abs(a) < 1e-9) return [r[0][0], r[0][1]]
  return [x / (3 * a), y / (3 * a)]
}

export interface StateShape {
  name: string
  d: string
  cx: number
  cy: number
  /** projected area, used to decide whether to show labels */
  area: number
}

export const SHAPES: StateShape[] = features.map((f) => {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  let d = ''
  let best: Ring = polys[0][0]
  let bestA = 0
  let total = 0
  for (const poly of polys) {
    for (const ring of poly) d += ringPath(ring)
    const a = ringArea(poly[0])
    total += a
    if (a > bestA) { bestA = a; best = poly[0] }
  }
  const [lon, lat] = ringCentroid(best)
  const [cx, cy] = project(lon, lat)
  return { name: f.properties.name, d, cx, cy, area: total * SCALE * SCALE }
})

export const SHAPE_BY_NAME = new Map(SHAPES.map((s) => [s.name, s]))

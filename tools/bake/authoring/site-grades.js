import clipping from 'polygon-clipping'
import { ShapeUtils, Vector2 } from 'three'
import { inside } from './geometry.js'
import { opened } from './paving.js'

// Road surfaces, roots, static fixtures and the walking mesh must all
// interpolate along the same diagonals. Supply nested closed contours
// in campus coordinates. Stations of each sloping strip correspond.
export function grading(toe) {
  const xs = toe.map((p) => p[0]),
    zs = toe.map((p) => p[1])
  const xmin = Math.min(...xs) - 0.01,
    xmax = Math.max(...xs) + 0.01
  const zmin = Math.min(...zs) - 0.01,
    zmax = Math.max(...zs) + 0.01
  const regions = []
  function level(polygon, lift) {
    regions.push({ polygon, lift: () => lift, dx: 0, dz: 0 })
  }
  // A shoreline can change altitude along its length as well as across
  // it. Each vertex pairs its plan position with the ground datum.
  function triangle([p, base], [q, second], [r, third]) {
    const u = q[0] - p[0],
      v = q[1] - p[1],
      s = r[0] - p[0],
      t = r[1] - p[1]
    const det = u * t - v * s
    if (Math.abs(det) < 1e-8) throw Error('Degenerate grade at ' + p)
    const a = (second - base) / det,
      b = (third - base) / det
    const dx = t * a - v * b,
      dz = u * b - s * a
    regions.push({
      polygon: [[p, q, r]],
      lift: (x, z) => base + dx * (x - p[0]) + dz * (z - p[1]),
      dx,
      dz,
    })
  }
  function strip(a, b, high, low) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length
      triangle([a[i], high], [a[j], high], [b[j], low])
      triangle([b[j], low], [b[i], low], [a[i], high])
    }
  }
  function at(x, z) {
    if (x < xmin || x > xmax || z < zmin || z > zmax) return 0
    const p = [x, z]
    for (const {
      polygon: [rim, ...holes],
      lift,
    } of regions)
      if (inside(p, rim) && !holes.some((h) => inside(p, h))) return lift(x, z)
    // A point sampled exactly on an oblique joint can round outside
    // both triangles. Resolve the side a fraction of a micron away,
    // but still evaluate its plane at the requested point.
    if (inside(p, toe)) {
      const nearby = [x + 1e-7, z + 0.37e-7]
      for (const {
        polygon: [rim, ...holes],
        lift,
      } of regions)
        if (inside(nearby, rim) && !holes.some((h) => inside(nearby, h))) return lift(x, z)
    }
    return 0
  }

  // A polygon with holes needs a triangle cover for the support index.
  // It stays one polygon for clipping roads, so long seams do not run
  // diagonally across the entire paved court.
  function supports(g) {
    for (const { polygon, lift, dx, dz } of regions) {
      const record = (ring) => g.landings.push([[lift(...ring[0]) + 0.083, dx, dz], ring])
      if (polygon.length === 1) record(polygon[0])
      else {
        const [rim, ...holes] = polygon.map((r) => r.map((p) => new Vector2(...p)))
        const points = polygon.flat()
        for (const t of ShapeUtils.triangulateShape(rim, holes)) record(t.map((i) => points[i]))
      }
    }
  }

  function nearby([ring]) {
    return (
      ring.some(([x]) => x >= xmin) &&
      ring.some(([x]) => x <= xmax) &&
      ring.some(([, z]) => z >= zmin) &&
      ring.some(([, z]) => z <= zmax)
    )
  }

  // Split all surface layers at the same breaks. Lifting the vertices of
  // an unsplit road would cut straight through an embankment on a bend.
  function over(draw) {
    return (g, material, polygons, y, color) => {
      const local = [],
        rest = []
      for (const p of polygons) (nearby(p) ? local : rest).push(p)
      const cut = local.length ? clipping.intersection(local, [toe]) : []
      if (!cut.length) return draw(g, material, polygons, y, color)
      draw(g, material, rest, y, color)
      draw(g, material, opened(clipping.difference(local, [toe])), y, color)
      for (const { polygon, lift } of regions) {
        const part = opened(clipping.intersection(cut, polygon))
        if (part.length) draw(g, material, part, (x, z) => y + lift(x, z), color)
      }
    }
  }

  return { level, strip, triangle, at, supports, over }
}

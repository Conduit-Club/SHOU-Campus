import clipping from 'polygon-clipping'
import { ShapeUtils, Vector2 } from 'three'
import { offset, arc, TAU, len, inside } from './geometry.js'
import { ribbon } from './faculty-plan.js'
import { parkBridge } from './paths.js'

// The atlas contains both road centrelines and the old merged pavement.
// Rebuild only where the centrelines changed, including the footprint of
// deleted roads. A crossing can share one polygon with streets kilometres
// away, so removing the entire old polygon would open unrelated gaps.
const round = ([x, z]) => [Math.round(x * 1000) / 1000, Math.round(z * 1000) / 1000]
const closed = (p) => len(p[0], p.at(-1)) < 0.001
export function strip(line, radius) {
  if (!closed(line)) return [ribbon(line, 2 * radius).map(round)]
  const ring = line.slice(0, -1)
  const area = ring.reduce(
    (a, [x, z], i) => a + x * ring[(i + 1) % ring.length][1] - z * ring[(i + 1) % ring.length][0],
    0
  )
  const out = area > 0 ? -radius : radius
  return [offset(ring, out, true).map(round), offset(ring, -out, true).map(round)]
}
function sweep(rows, margin) {
  const shapes = []
  for (const [, , , width, line] of rows) {
    const radius = width / 2 + margin
    shapes.push(strip(line, radius))
    if (!closed(line))
      for (const p of [line[0], line.at(-1)])
        shapes.push([
          arc(...p, radius, 0, TAU, 12)
            .slice(0, -1)
            .map(round),
        ])
  }
  return clipping.union(...shapes)
}
// The geometry builder closes rings itself. Do not leave repeated vertices
// or tiny zero-width edges after boolean operations at street corners.
function opened(polygons) {
  return polygons
    .map((poly) =>
      poly
        .map((ring) => ring.slice(0, -1).filter((p, i) => len(p, ring[i + 1]) > 0.002))
        .filter((ring) => ring.length > 2)
    )
    .filter((p) => p.length)
}
const snap = (polys) => polys.map((poly) => poly.map((ring) => ring.map(round)))
function repave(base, before, after, margin, water, ground) {
  const oldLines = new Set(before.map((row) => row[4]))
  const newLines = new Set(after.map((row) => row[4]))
  // The original teaching ponds had rectangular cutouts under these
  // three walks. Refill their ends to meet the new stone edges.
  const refill = new Set([376532795, 376546165, 376547053])
  const changed = before
    .filter((row) => !newLines.has(row[4]))
    .concat(after.filter((row) => !oldLines.has(row[4]) || refill.has(row[0])))
  if (!changed.length) return base
  const mask = snap(sweep(changed, margin + 0.62))
  const keep = snap(clipping.difference(base, mask))
  const replacement = snap(clipping.intersection(snap(sweep(after, margin)), mask))
  return opened(clipping.difference(snap(clipping.union(keep, replacement)), water, ground))
}

// Follow the inside edge of the walk between the pool and the river.
export const riversideLawn = [
  [-359.84, 336.6],
  [-359.84, 397.65],
  [-356.26, 397.65],
  [-356.24, 424.87],
  [-359.88, 424.87],
  [-359.88, 450.3],
  [-391.44, 416.58],
  [-391.3, 412.8],
  [-372.6, 345.8],
  [-371.1, 334],
]
export function paving(source, roads, buildings, water) {
  const ground = buildings.filter((b) => !b.base).flatMap((b) => b.groundGeo ?? b.geo)
  const layers = {}
  for (const [key, types, margin] of [
    ['walk', ['path'], 0],
    ['minor', ['side'], 0],
    ['lip', ['side'], 0.78],
    ['asphalt', ['road', 'ring'], 0],
    ['edges', ['road', 'ring'], 1.85],
  ]) {
    const local = ([, , type, , , here, deck]) => here && !deck && types.includes(type)
    layers[key] = repave(
      source.surfaces[key],
      source.roads.filter(local),
      roads.filter(local),
      margin,
      water,
      ground
    )
  }
  const [, , , width, path] = parkBridge
  layers.deck = [...source.surfaces.deck, [ribbon(path, width)]]
  return layers
}

// Only fill bare ground adjoining the existing pool apron. Overlapping
// slabs at the same height would flicker in the pedestrian camera.
export function extendPlazas(plazas, pads) {
  return opened(clipping.difference(clipping.union(...pads.map((ring) => [ring])), plazas))
}

// Earcut can bridge across an entire hairpin in a long, narrow polygon.
// Check the area including holes. A quarter turn changes the sweep order
// without rounding coordinates or moving any of the rendered vertices.
export function paveLayer(g, material, polygons, y, color) {
  for (const polygon of polygons) {
    const [outer, ...holes] = polygon.map((ring) => {
      const points = ring.map(([x, z]) => new Vector2(x, z))
      if (points[0].equals(points.at(-1))) points.pop()
      return points
    })
    const points = [...outer, ...holes.flat()]
    const area = (ring) => Math.abs(ShapeUtils.area(ring))
    const expected = area(outer) - holes.reduce((sum, ring) => sum + area(ring), 0)
    const valid = (faces) =>
      Math.abs(expected - faces.reduce((sum, [a, b, c]) => sum + area([points[a], points[b], points[c]]), 0)) <
      0.001
    let faces = ShapeUtils.triangulateShape(outer, holes)
    if (!valid(faces)) {
      const turn = (ring) => ring.map(({ x, y }) => new Vector2(-y, x))
      faces = ShapeUtils.triangulateShape(turn(outer), holes.map(turn))
      if (!valid(faces)) throw Error('Invalid pavement area near ' + outer[0].toArray())
    }
    for (const [a, b, c] of faces)
      g.face(
        material,
        [a, c, b].map((i) => [points[i].x, y, points[i].y]),
        color
      )
  }
}

export function clearTrunks(trees, roads, bounds) {
  const lanes = [],
    ends = []
  for (const [, , t, width, line, local] of roads) {
    // The main avenue and gate drive have planted medians.
    if (!local || !['path', 'side', 'road'].includes(t)) continue
    const polygon = strip(line, width / 2 + (t === 'side' ? 0.94 : 0.31))
    lanes.push({ ...bounds(polygon[0]), polygon })
    // The path surface also has round ends. A trunk on the outside of a
    // right-angle joint can still obstruct the turn between the two strips.
    if (t === 'path' && !closed(line))
      for (const p of [line[0], line.at(-1)]) ends.push([...p, (width / 2 + 0.22) ** 2])
  }
  return trees.filter(
    ([x, z]) =>
      !ends.some(([u, v, r2]) => (x - u) ** 2 + (z - v) ** 2 < r2) &&
      !lanes.some(
        ({ xmin, xmax, zmin, zmax, polygon }) =>
          x > xmin &&
          x < xmax &&
          z > zmin &&
          z < zmax &&
          inside([x, z], polygon[0]) &&
          (!polygon[1] || !inside([x, z], polygon[1]))
      )
  )
}

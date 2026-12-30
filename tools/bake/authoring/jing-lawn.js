import clipping from 'polygon-clipping'
import { ShapeUtils, Vector2 } from 'three'
import { opened, strip } from './paving.js'
import { inside, meshPoint, plantOnGrade, mix2, tint } from './geometry.js'
import {
  grid,
  lawnHeight,
  northBanks,
  northField,
  fromWest,
  fromFifth,
  toBridge,
  toArch,
  pavingBlend,
} from './jing-lawn-plan.js'

const at = ([x, z], h) => [x, h, z]

// Intersect the paths and turf with the same triangular lattice.
// Cutting a nearly collinear path edge after the height interpolation
// keeps even a very thin piece on its parent plane.
function drape(polygons, lift) {
  const triangles = []
  for (let x = 40; x < 241; x += grid) {
    const column = clipping.intersection(polygons, [
      [
        [x, -270],
        [x + grid, -270],
        [x + grid, -100],
        [x, -100],
      ],
    ])
    if (!column.length) continue
    for (let z = -264; z < -103; z += grid) {
      const b = [x + grid, z],
        c = [x, z + grid]
      for (const a of [
        [x, z],
        [x + grid, z + grid],
      ]) {
        const cells = opened(clipping.intersection(column, [[a, b, c]]))
        for (const cell of cells) {
          const [shell, ...holes] = cell.map((r) => r.map((p) => new Vector2(...meshPoint(p))))
          const vertices = [...shell, ...holes.flat()].map((v) => {
            const p = v.toArray()
            return at(p, lawnHeight(p) + lift)
          })
          for (const face of ShapeUtils.triangulateShape(shell, holes))
            triangles.push(face.map((i) => vertices[i]))
        }
      }
    }
  }
  return triangles
}

// Insert each cut vertex on the upper lip of the steeper bank too.
// Otherwise a diagonal tile boundary would leave a thin open wedge.
function lip(a, b) {
  const stops = [0, 1]
  for (const [dx, dz] of [
    [1, 0],
    [0, 1],
    [1, 1],
  ]) {
    const first = a[0] * dx + a[1] * dz,
      last = b[0] * dx + b[1] * dz
    for (let x = grid * Math.ceil(Math.min(first, last) / grid); x < Math.max(first, last); x += grid) {
      const t = (x - first) / (last - first)
      if (t > 0 && t < 1) stops.push(t)
    }
  }
  return stops
    .sort((x, y) => x - y)
    .map((t) => {
      const p = meshPoint(mix2(a, b, t))
      return at(p, lawnHeight(p))
    })
}

export function cutNorthLawn(walk) {
  const area = [northField]
  // Preserve all unrelated pavement polygons, including the long
  // approach through the teaching block which shares this outline.
  const here = [],
    elsewhere = []
  for (const poly of walk) {
    const cut = poly[0].some(([x, z]) => x > 41 && x < 171 && z < -139 && z > -262 && inside([x, z], northField))
    if (cut) here.push(poly)
    else elsewhere.push(poly)
  }
  const paving = clipping.intersection(here, area)
  const lawn = drape(clipping.difference(area, paving), 0)
  const soil = []
  for (const path of northBanks) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i]
      const edge = ({ p, low }) => at(p, low)
      const toe = ({ toe, shelf }) => at(toe, shelf)
      const top = ({ back }) => at(back, lawnHeight(back))
      if (b.low) {
        soil.push([edge(a), edge(b), toe(b)])
        if (a.low) lawn.push([toe(a), toe(b), top(b)])
        else {
          const points = lip(b.back, a.back)
          for (let j = 1; j < points.length; j++) lawn.push([toe(b), points[j - 1], points[j]])
        }
      }
      if (a.low) {
        soil.push([edge(a), toe(b), toe(a)])
        const points = lip(b.back, a.back)
        for (let j = 1; j < points.length; j++) lawn.push([toe(a), points[j - 1], points[j]])
      }
    }
  }
  // Cut the narrow dark returns into the paving. Both sides share
  // the same vertices, including where the three strips merge.
  const middle = clipping.union(...[fromWest, fromFifth, toBridge, toArch].map((axis) => strip(axis, 1.094)))
  const centre = drape(clipping.intersection(paving, middle), 0.031)
  const border = drape(clipping.difference(paving, middle), 0.031)
  return {
    level: [...elsewhere, ...opened(clipping.difference(here, area))],
    lawn,
    soil,
    paving: [...centre, ...border],
    centre: centre.length,
  }
}

export function northTree(tree, meadow) {
  const [x, z] = tree
  if (x < 43 || x > 241 || z < -256 || z > -102) return tree
  return plantOnGrade(tree, meadow.lawn)
}
export function northLawn(g, meadow) {
  for (const t of meadow.lawn) g.grade('lawn', t, 0x9bac75)
  for (const t of meadow.soil) g.grade('soil', t, 0x81785d)
  // Keep the cap 31 mm above the grass, matching the flat walks.
  // Close the exposed perimeter only, including at the Y junction.
  const edges = new Map()
  const fade = (hex) => {
    const light = tint(0xd1c6b5, 1),
      dark = tint(hex, 1)
    return (p) => {
      const t = pavingBlend(p)
      return light.map((c, i) => c + (dark[i] - c) * t)
    }
  }
  const middle = fade(0xa4a19e),
    border = fade(0x737272)
  for (const [index, t] of meadow.paving.entries()) {
    g.grade('paving', t, index < meadow.centre ? middle : border)
    for (const [i, a] of t.entries()) {
      const b = t[(i + 1) % 3]
      const id = [a.join(), b.join()].sort().join('|')
      if (edges.has(id)) edges.delete(id)
      else edges.set(id, [a, b])
    }
  }
  for (const [a, b] of edges.values()) {
    const down = ([x, y, z]) => [x, y - 0.064, z]
    g.face('stone', [a, b, down(b), down(a)], 0x847f79)
  }
}

import { PI, arc, sin, cos } from './geometry.js'
import { clippedHedge } from './hedges.js'
import { edges, course } from './architecture.js'
import { roomGlass } from './classroom-windows.js'
import { arcCentre, quadrant } from './west-plan.js'
import { cream, grey, sill, slate, steel, outdoorUnit } from './life-details.js'

const sweep = (r, a = 0, b = PI / 2, n = 24) => arc(...arcCentre, r, a, b, n)
const sector = (outer, inner) => [...outer, ...inner.slice().reverse()]

// Six runs of four windows, separated by broad stone piers. Carry
// the low sill and the upper light around the whole quarter-circle.
function windows(g) {
  course(g, quadrant, -0.02, 0.736, 0.278, grey, false)
  course(g, quadrant, 0.699, 0.519, 0.25, sill, false)
  course(g, quadrant, 1.181, 0.161, 0.444, cream, false)
  course(g, quadrant, 3.184, 0.351, 0.402, cream, false)
  edges(
    g,
    quadrant,
    (w, i) => {
      g.pane(0, 1.332, 0.064, w + 0.04, 1.87, 0.14, 0x3c535c)
      roomGlass(g, 0, 1.37, w - 0.041, 1.78, 0.151)
      g.trim(0, 2.766, 0.166, w + 0.021, 0.08, 0.087, steel)
      if (i % 4) g.trim(-w / 2, 1.332, 0.161, 0.08, 1.87, 0.087, steel)
    },
    false
  )
  for (let i = 0; i <= 24; i += 4) {
    const [x, z] = quadrant[i]
    g.frame(x, z, (i * PI) / 48, () => {
      g.trim(0, 0.068, 0.044, 0.344, 3.479, 0.416, cream)
      g.trim(0, -0.02, 0.072, 0.4, 0.725, 0.421, sill)
    })
  }
}

function tileBrow(g, inner) {
  const eave = sweep(16.92),
    lip = sweep(14.28)
  const deck = sector(sweep(15.66), inner)
  g.prism('stone', deck, 3.495, 0.495, sill, 'concrete', 0xded9cc)
  course(g, inner, 3.98, 0.563, 0.193, sill, false)
  course(g, inner, 4.53, 0.112, 0.247, cream, false)
  g.surface('stone', sector(eave, quadrant), 3.48, cream, [], true)
  course(g, eave, 3.425, 0.301, 0.199, cream, false)
  course(g, eave, 3.704, 0.094, 0.14, steel, false)
  course(g, lip, 3.97, 0.823, 0.178, slate, false)
  const at = ([x, z], y) => [x, y, z]
  for (let i = 1; i < eave.length; i++) {
    g.face(
      'tile',
      [at(eave[i - 1], 3.74), at(eave[i], 3.74), at(lip[i], 4.76), at(lip[i - 1], 4.76)],
      slate,
      [0, 0, 1.11, 0, 1.11, 2.83, 0, 2.83]
    )
    if (i % 4 === 0) g.beam('metal', at(eave[i], 3.79), at(lip[i], 4.81), 0.078, 0.069, steel)
  }
}

// Taper the ends of the planting beds towards the wall. The breaks
// under the piers leave space for the external units and downpipes.
function beds(g) {
  const [x, z] = arcCentre
  const radial = (a, r, draw) => g.frame(x + r * sin(a), z + r * cos(a), a, draw)
  const step = PI / 12
  for (let j = 0; j < 6; j++) {
    const a = j * step + 0.029,
      b = (j + 1) * step - 0.029
    const outer = sweep(17.875, a, b, 4),
      inside = sweep(16.61, a, b, 4)
    const ring = sector(outer, inside)
    g.prism('stone', ring, -0.02, 0.536, 0xb4ac9f, 'concrete', 0x746353)
    course(g, ring, 0.482, 0.114, 0.124, cream)
    clippedHedge(
      g,
      sweep(17.243, a + 0.009, b - 0.009, 4),
      0.963,
      j === 2 ? 0.758 : 1.008,
      j === 5 ? 0x764e43 : 0x77853c,
      0.504,
      0x515e32
    )
    g.blockArea(ring)
    if (!j) continue
    radial(j * step, 16.46, () => {
      g.trim(0, 0.129, 0.038, 0.08, 3.377, 0.092, sill)
      if (j % 2) {
        g.frame(0, 0.391, 0, () => outdoorUnit(g, 0))
      }
    })
  }
}

export function nutritionCurve(g, { ring, inner }) {
  g.prism('stone', ring, -0.02, 3.53, 0xc1bbb0)
  windows(g)
  tileBrow(g, inner)
  // The terrace stops at the inner arc. Its windows face the small
  // open court, with the wall and sill on the concave side.
  const inside = inner.slice().reverse()
  edges(
    g,
    inside,
    (w, i) => {
      g.pane(0, 0.915, 0.044, w + 0.021, 2.284, 0.087, 0x354d53)
      if (i % 2 === 0) g.trim(-w / 2, 0.915, 0.091, 0.055, 2.29, 0.069, steel)
    },
    false
  )
  course(g, inner, 0.819, 0.161, 0.29, cream, false)
  course(g, inner, 2.697, 0.074, 0.198, steel, false)
  // A small planted corner inside the light well, visible from
  // above. Keep the stone floor separate from the outer lawn.
  g.prism('stone', [arcCentre, ...inner], -0.02, 0.173, sill, 'pavers', 0xa89e91)
  clippedHedge(
    g,
    [
      [7.75, -2.44],
      [6.742, -1.942],
      [5.937, -2.853],
    ],
    1.713,
    2.37,
    0x5d823d,
    0.143,
    0x4e6d30
  )
  beds(g)
}

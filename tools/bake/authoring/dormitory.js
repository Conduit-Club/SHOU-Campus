import { PI } from './geometry.js'
import { planting, paveLayer } from './paving.js'
import { atlas, bounds, shape } from './layout.js'

const sides = [-1, 1]
const plaster = 0xf1eee6,
  white = 0xf5f4ee,
  grey = 0x908f8d,
  frame = 0x596367
// The base map splits a continuous A row into individually numbered
// sections, but keeps both B staircases in one footprint. Only the true
// ends of a row have a gable wall, a tank and an exposed service shaft.
const rows = atlas.buildings.filter((b) => b.eaves).map((b) => bounds(b.geo.flat(2)))
function exposed(x, z) {
  return !rows.some((row) => Math.abs(row.z - z) < 2.3 && x > row.xmin && x < row.xmax)
}

export function stairDoor(g) {
  g.trim(0, 0.08, 0.18, 3.1, 3.36, 0.62, plaster)
  g.pane(0, 0.392, 0.535, 2.37, 2.33, 0.113, 0x3e5254)
  for (const s of sides) {
    g.trim(s * 1.36, 0.18, 0.47, 0.29, 2.88, 0.54, white)
    g.trim(s * 0.109, 1.04, 0.621, 0.036, 0.68, 0.047, 0xb7b6aa)
  }
  g.trim(0, 0.367, 0.61, 0.065, 2.36, 0.07, frame)
  g.trim(0, 2.4, 0.603, 2.46, 0.079, 0.086, frame)
  g.trim(0, 2.77, 0.46, 3.11, 0.16, 1.73, white)
  g.trim(0, 2.89, 1.19, 3.37, 0.593, 0.28, plaster)
  g.pane(0, 3.58, 0.274, 2.42, 0.52, 0.18, 0x4c5554)
  g.trim(0, 4.16, 0.315, 2.84, 0.145, 0.76, white)
  for (let i = 0; i < 3; i++) g.tread(0, 0.04, 1.24 - 0.17 * i, 3.12, 0.13 * (i + 1), 1.71 - 0.34 * i, 0xb9b9b4)
}

function approach(g) {
  // The ramp returns parallel to the brick wall in the repair film.
  const a = 1.56,
    b = 5.95
  g.ramp(a, b, 1.142, 1.085, 0.43, 0.083, 0xbabbb6)
  for (const z of [0.645, 1.64]) {
    g.guard([a + 0.08, z], [b - 0.08, z])
    for (const dy of [0.52, 0.86]) g.beam('metal', [a, 0.43 + dy, z], [b, 0.083 + dy, z], 0.041, 0.049, 0xa6a49b)
    for (const t of [0, 0.5, 1]) g.trim(a + t * (b - a), 0.425 - 0.347 * t, z, 0.052, 0.88, 0.058, 0x9c9d97)
  }
}

// The two openings of a middle-row unit lead into the same undercroft.
// The stair door is in its side wall. A solid ground floor, or a continuous
// balcony texture across the portal, would close the route again.
const soffit = 2.86
const setback = 1.49
function wall(g, width, depth, z, top, gap) {
  if (!gap) return g.trim(0, 0.09, z, width, top - 0.09, depth, plaster)
  for (const s of sides) g.trim((s * (width + gap)) / 4, 0.09, z, (width - gap) / 2, top - 0.09, depth, plaster)
  g.trim(0, soffit, z, gap, top - soffit, depth, plaster)
}
function passage(g, b, d) {
  const gap = b.passage
  const side = b.number < 70 ? 1 : -1
  g.surface('paving', shape(0, 0, gap, d + 0.6), 0.097, 0xbcb8ab)
  g.trim(0, soffit, 0, gap, 0.18, d, white)
  for (const s of sides) {
    g.frame(0, (s * d) / 2, s > 0 ? 0 : PI, () => {
      // The back wall of a recessed balcony is further in on the south.
      // Extend the jamb to meet the solid side of the passage there.
      const extra = s > 0 ? setback : 0
      for (const a of sides) {
        g.trim(a * (gap / 2 + 0.144), 0.08, -0.44 - extra / 2, 0.31, soffit, 1.9 + extra, white)
        g.trim(a * (gap / 2 + 0.144), 0.08, 0.54, 0.34, 0.52, 0.1, grey)
      }
      g.trim(0, soffit, 0.18, 3.42, 0.46, 0.77, plaster)
      g.trim(0, soffit + 0.4, 0.18, 3.6, 0.12, 0.95, white)
    })
    g.frame((s * gap) / 2, 0, (-s * PI) / 2, () => {
      g.trim(0, 0.09, 0.018, d - 0.1, 0.34, 0.06, grey)
      if (s === side) {
        g.pane(0, 0.1, 0.051, 2.27, 2.37, 0.12, 0x344951)
        for (const t of [-1, 0, 1]) g.trim(t * 1.15, 0.09, 0.13, 0.064, 2.42, 0.09, frame)
        for (const t of sides) g.trim(t * 0.113, 0.91, 0.158, 0.04, 0.68, 0.06, 0xc6bba5)
        g.trim(0, 2.11, 0.12, 2.33, 0.06, 0.05, grey)
      } else {
        g.trim(0, 0.86, 0.053, 2.01, 1.3, 0.14, 0x204148)
        for (const t of sides) g.trim(t * 0.476, 0.98, 0.13, 0.81, 1.06, 0.021, 0xe6dfcd)
      }
    })
  }
  for (const t of [-1, 0, 1]) g.unit('illuminated', 0, soffit - 0.079, t * d * 0.32, 0.81, 0.08, 0.24, 0xffefd8)
}

function windowBay(g, x, y, z, w, k) {
  g.unit(k % 13 === 0 ? 'hot' : 'pane', x, y, z, w, 1.46, 0.09, k % 3 === 0 ? 0x546161 : 0x475357)
  g.trim(x, y - 0.06, z + 0.051, w + 0.12, 0.083, 0.244, 0xd4d2c9)
  g.trim(x + 0.072, y, z + 0.051, 0.045, 1.46, 0.046, 0x777c7a)
}

// Front elevation of the stair hall and brick returns. Local +Z is north.
function stairs(g, b, w, h, step) {
  const span = w * 0.333,
    inner = w * 0.098
  wall(g, span * 2, 1.21, -0.66, h - 0.01, b.passage)
  for (const s of sides) {
    const width = span - inner
    g.box('brick', s * (inner + width / 2), 0.12, -0.007, width, step * 5 - 0.11, 0.12, grey)
    g.trim(s * (inner + 0.38 * width), step + 0.12, 0.058, 0.763 * width, step * 3.85, 0.097, plaster)
    g.trim(s * (span + 0.051), 0.07, 0.053, 0.25, h + 0.35, 0.62, white)
    g.trim(s * 1.42, 0.14, 0.08, 0.22, h + 0.21, 0.53, white)
    for (let k = 0; k < b.f; k++) {
      const y = 1.16 + step * k
      for (const t of [0.15, 0.57])
        windowBay(g, s * (inner + width * t), y, 0.122, 1.08, b.id + k + (s > 0 ? 4 : 1) + (t < 0.5 ? 0 : 7))
      windowBay(g, s * w * 0.411, y, -1.21, 1.27, b.id + k + 5 * s)
    }
  }
  g.pane(0, 4.21, 0.234, 2.68, h - 6.68, 0.29, 0x57727c)
  for (const s of sides) g.trim(s * 0.44, 4.24, 0.389, 0.052, h - 6.71, 0.07, 0xb5bbba)
  for (let i = 0; i <= 8; i++)
    g.trim(0, 4.25 + (i * (h - 6.7)) / 8, 0.393, 2.75, i % 2 ? 0.062 : 0.17, 0.096, 0xb2b9b9)
  g.trim(0, h - 2.5, 0.187, 2.85, 4.86, 0.48, white)
  if (b.passage) return
  if (b.entryNorth) stairDoor(g)
  else {
    g.pane(0, 0.47, 0.234, 2.68, 3.74, 0.29, 0x57727c)
    for (const s of sides) g.trim(s * 0.44, 0.47, 0.389, 0.052, 3.74, 0.07, 0xb5bbba)
    for (const y of [0.45, 1.88, 2.65, 3.36]) g.trim(0, y, 0.393, 2.75, 0.1, 0.096, 0xb2b9b9)
  }
}

// Two blocks of setback in the save between neighbouring staircases.
// Keep one recessed bay on either side of the party wall. At a true
// gable the last balcony stays flush with the rest of the row.
function balcony(g, b, w, h, step, hasEnd) {
  const n = Math.round(w / 3.49),
    pitch = (w - 0.42) / n,
    half = (w - 0.42) / 2
  const u = b.id % 8,
    v = b.id % 4
  const opening = b.passage || (!b.entryNorth ? 3.12 : 0)
  const first = hasEnd(-1) ? 0 : 1
  const last = hasEnd(1) ? n : n - 1
  const at = (i) => (i - n / 2) * pitch
  const bays = (a, c, y, top) =>
    g.face(
      'brickDorm',
      [
        [a, y, -1.1],
        [c, y, -1.1],
        [c, top, -1.1],
        [a, top, -1.1],
      ],
      0xfffdfb,
      [a, c, c, a].flatMap((x, i) => [u + (x + half) / pitch, v + (b.f * ((i < 2 ? y : top) - 0.18)) / (h - 0.18)])
    )
  function run(from, to, gap) {
    const left = at(from),
      right = at(to)
    if (gap) {
      bays(left, -gap / 2, 0.18, step)
      bays(gap / 2, right, 0.18, step)
      bays(left, right, step, h)
    } else bays(left, right, 0.18, h)
    for (let k = 0; k < b.f; k++) {
      const y = 0.17 + k * step
      const iron = k === 0 || k === b.f - 1
      const split = k === 0 && gap
      for (const [a, c] of split
        ? [
            [left, -gap / 2],
            [gap / 2, right],
          ]
        : [[left, right]]) {
        const x = (a + c) / 2,
          width = c - a
        g.trim(x, y, -0.49, width + 0.13, 0.227, 1.41, k ? white : 0xb1afa7)
        if (iron) {
          for (const dy of [0.51, 0.834, 1.16]) g.trim(x, y + dy, 0.073, width, 0.052, 0.078, frame)
        } else {
          g.trim(x, y + 1.07, 0.064, width, 0.205, 0.181, white)
          g.trim(x, y + 0.23, 0.054, width, 0.18, 0.19, white)
          g.trim(x, y + 0.72, 0.024, width, 0.036, 0.068, frame)
        }
      }
      for (let i = from; i < to; i++) {
        const x = at(i + 0.5)
        if (split && Math.abs(x) < gap / 2 + 0.18) continue
        if (iron) g.trim(x, y + 0.23, 0.068, 0.041, 0.96, 0.077, frame)
        else {
          g.trim(x, y + 0.39, 0.061, 0.283, 0.69, 0.177, white)
          if (i % 2) g.trim(x + 0.514, y + 0.39, 0.061, 0.22, 0.69, 0.177, white)
        }
      }
    }
  }
  run(first, last, opening)
  if (first) g.frame(0, -setback, 0, () => run(0, 1, 0))
  if (last < n) g.frame(0, -setback, 0, () => run(last, n, 0))
  for (let i = 0; i <= n; i++) {
    const x = at(i)
    const wide = i % 2 === 0 || i === first || i === last
    const joint = (i === 0 && first) || (i === n && last < n)
    const entry = opening && Math.abs(x) < opening / 2 + 0.63
    const y = entry ? 3.29 : 0.13
    const front = joint ? 0.28 - setback : 0.28
    const back = -1.2 - setback
    g.trim(x, y, (front + back) / 2, wide ? 0.51 : 0.304, h - y, front - back, white)
    if (wide && !entry && !joint) {
      g.trim(x, 0.08, 0.22, 0.59, 0.48, 0.84, 0xcccac0)
      if (!opening || x < 0 || x > 6.34) {
        // Roll about local Z after turning the long axis out to the
        // lawn. Keep the splayed foot clear of a south entrance ramp.
        g.trim(x, 0.88, 0.27, 1.48, 0.54, 0.52, white, PI / 2, 1.24)
      }
    }
  }
  if (!b.entryNorth) {
    g.trim(0, 0.1, -0.59, 3.1, 3.29, 1.23, plaster)
    stairDoor(g)
  }
}
function roof(g, w, d, h, hasEnd) {
  const front = d / 2 + 0.15,
    back = -d / 2 - 0.14,
    rise = 2.02
  const edge = w * 0.334
  const slope = (z) => h + 0.11 + rise * (1 - z / front)
  const a = front * 0.073,
    c = front * 0.968
  const roofColor = 0x58585b
  // A short roof over the north windows, cut by the staircase, and
  // one longer collector plane facing the lawn.
  g.trim(0, h - 0.11, 0, w - 0.04, 0.236, d - 0.21, 0x74706b)
  for (const s of sides) {
    const x = s * 1.41,
      end = s * edge
    g.face(
      'roof',
      [
        [x, h + rise + 0.11, 0],
        [end, h + rise + 0.11, 0],
        [end, h + 0.11, back],
        [x, h + 0.11, back],
      ],
      roofColor
    )
    g.trim((end + x) / 2, h - 0.048, back, edge - 1.41, 0.211, 0.27, white)
    const peak = [end, h + rise + 0.23, 0]
    const gable = [[end, h + 0.1, back], peak, [end, h + 0.1, front]]
    g.face('solid', s > 0 ? gable : gable.reverse(), white)
    for (const z of [front, back]) g.beam('solid', peak, [end, h + 0.23, z], 0.192, 0.24, white)
    // A low return and rail screen between adjacent solar roofs.
    const limit = hasEnd(s) ? w * 0.484 : w * 0.5
    const u = s * (limit + edge) * 0.5,
      t = limit - edge
    g.trim(u, h + 0.1, 0, t, 0.35, d - 0.58, white)
    g.trim(u, h + 0.45, 0, t - 0.31, 0.04, d - 0.93, 0x7b7f7b)
    for (const dir of sides) g.trim(u, h + 0.48, dir * (d * 0.5 - 0.51), t, 0.32, 0.15, white)
    if (hasEnd(s)) {
      g.trim(s * (limit - 0.068), h + 0.5, 0, 0.15, 0.65, d - 0.75, white)
      g.cyl('metal', u, h + 0.5, 0, 1.07, 1.64, 0xb8bfc2, 12)
      g.cyl('metal', u, h + 2.14, 0, 1.13, 0.105, 0xe4e2df, 12)
      g.trim(u, h + 2.26, 0, 0.55, 0.134, 0.55, frame)
    } else {
      for (const v of [-1.18, 1.18]) {
        g.trim(u, h + 0.49, v, t * 0.73, 0.53, 1.24, 0x9a9b94)
        g.trim(u, h + 1.02, v, t * 0.64, 0.076, 1.08, frame)
      }
    }
  }
  g.trim(0, h - 0.15, back / 2, 2.85, 2.55, -back, plaster)
  g.trim(0, h + 2.4, back / 2, 2.97, 0.15, -back, white)
  g.trim(0, h + 2.48, back / 2, 2.64, 0.083, -back - 0.34, 0x787979)
  g.face(
    'roof',
    [
      [-edge, slope(front), front],
      [edge, slope(front), front],
      [edge, slope(0), 0],
      [-edge, slope(0), 0],
    ],
    roofColor
  )
  g.trim(0, h - 0.038, front, edge * 2 + 0.26, 0.24, 0.32, white)
  const n = Math.max(5, Math.round((edge * 2) / 1.61))
  const pitch = (2 * edge - 0.87) / n
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * pitch
    for (const j of [0, 1]) {
      const z0 = a + 0.5 * j * (c - a),
        z1 = z0 + 0.5 * (c - a) - 0.082
      const p = (s, z) => [x + s * (pitch / 2 - 0.048), slope(z) + 0.094, z]
      g.face('glass', [p(-1, z1), p(1, z1), p(1, z0), p(-1, z0)], i % 3 === 1 ? 0x516c80 : 0x475d72)
    }
  }
  for (const z of [a, (a + c) / 2, c]) g.trim(0, slope(z) + 0.025, z, n * pitch + 0.11, 0.097, 0.134, 0xc4c5bf)
  for (let j = 0; j <= n; j++) {
    const x = (j - n / 2) * pitch
    g.beam('metal', [x, slope(a) + 0.07, a], [x, slope(c) + 0.07, c], 0.072, 0.065, 0xacb3b4)
  }
}

export function studentGardens(g, beds) {
  for (const tint of [0x869a50, 0x899855]) {
    const rings = beds.filter(({ color }) => color === tint).map(({ ring }) => ring)
    paveLayer(g, 'garden', planting(rings, atlas.surfaces), 0.083, tint)
  }
}

export function studentSection(g, b, { x, z, w, d }, beds) {
  const count = b.northUnits?.length ?? 1
  const h = b.eaves,
    step = h / b.f,
    width = w / count
  for (let j = 0; j < count; j++) {
    const cx = x + width * (j + 0.5 - count / 2)
    const hasEnd = (s) => exposed(cx + s * (width / 2 + 0.43), z)
    g.frame(cx, z, 0, () => {
      wall(g, width - 0.021, d - 2.56 - setback, -setback / 2, h - 0.03, b.passage)
      for (const s of sides) {
        if (!hasEnd(s)) continue
        g.frame(s * (width * 0.5 - 0.09), 0, (s * PI) / 2, () => {
          g.trim(0, 0.11, 0, d - 2.1, h + 0.65, 0.164, plaster)
          g.box('brick', 0, 0.107, 0.12, 2.26, h - 0.11, 0.124, grey)
          for (let k = 0; k < b.f; k++) {
            g.pane(0, 1.52 + k * step, 0.208, 1.41, 0.593, 0.083, frame)
            for (const t of sides) windowBay(g, t * d * 0.255, 1.14 + step * k, 0.089, 1.1, b.id + k)
          }
          for (const t of sides) g.trim(t * 1.2, 0.12, 0.168, 0.131, h + 0.49, 0.21, white)
        })
      }
      g.frame(0, -d / 2, PI, () => stairs(g, b, width, h, step))
      g.frame(0, d / 2, 0, () => balcony(g, b, width, h, step, hasEnd))
      if (b.passage) passage(g, b, d)
      const ramp = b.kind === 'dorm' && !b.passage && hasEnd(-1)
      const face = b.entryNorth ? -1 : 1
      if (ramp) g.frame(0, (face * d) / 2, b.entryNorth ? PI : 0, () => approach(g))
      if (b.kind === 'dorm') {
        for (const dir of sides) {
          const v = dir * (d / 2 + 0.719)
          if (!b.passage && dir !== face) {
            beds.push({ ring: shape(cx, z + v, width - 0.044, 1.31), color: 0x869a50 })
            continue
          }
          for (const s of sides) {
            const inner = ramp && s === face ? 6.41 : 1.86
            const run = width / 2 - inner - 0.04
            beds.push({ ring: shape(cx + s * (inner + run / 2), z + v, run, 1.26), color: 0x899855 })
          }
        }
      }
      roof(g, width, d, h, hasEnd)
    })
  }
}

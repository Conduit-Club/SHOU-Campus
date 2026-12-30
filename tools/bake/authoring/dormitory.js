import { westCourtDoor } from './a32-entrance.js'
import { hasSideRamp, inDoubleCourt } from './living-courts-plan.js'
import { apartmentRoof } from './dormitory-roof.js'
import { PI } from './geometry.js'
import { planting, paveLayer } from './paving.js'
import { atlas, shape, dormPlans } from './layout.js'

const sides = [-1, 1]
const plaster = 0xf1eee6,
  white = 0xf5f4ee,
  grey = 0x908f8d,
  frame = 0x596367
// A north stair opens out of the tiled projection, a south one from
// the break in the balcony rail. The number plate sits on the front
// of the same canopy for both orientations.
export function stairDoor(g, southCampus = false) {
  const y = 0.43
  g.trim(0, 0.014, 0.059, 3.1, 3.39, 0.53, plaster)
  g.pane(0, y, 0.343, 2.39, 2.29, 0.117, 0x38525e)
  for (const s of sides) {
    g.trim(s * 1.36, 0.108, 0.246, 0.29, 2.86, 0.52, white)
    g.trim(s * 1.36, 0.016, 0.269, 0.33, 0.41, 0.55, grey)
    g.trim(s * 1.142, y, 0.424, 0.082, 2.29, 0.097, frame)
    g.pane(s * 0.928, y + 0.104, 0.438, 0.333, 1.83, 0.051, 0x6c7e86)
    g.trim(s * 0.721, y, 0.457, 0.061, 2.29, 0.086, frame)
    g.trim(s * 0.104, 1.18, 0.553, 0.038, 0.64, 0.049, 0xd7d3c5)
    for (const t of [1.21, 1.79]) g.trim(s * 0.104, t, 0.488, 0.038, 0.046, 0.142, 0xb7bdba)
  }
  g.trim(0, y, 0.434, 0.06, 2.32, 0.075, frame)
  for (const t of [y, 2.422, 2.71]) g.trim(0, t, 0.44, 2.39, 0.089, 0.108, frame)
  g.trim(0, 2.77, 0.46, 3.11, 0.16, 1.73, white)
  g.trim(0, 2.89, 1.19, 3.37, 0.593, 0.28, plaster)
  g.pane(0, 3.58, 0.274, 2.42, 0.52, 0.18, 0x4c5554)
  g.trim(0, 4.16, 0.315, 2.84, 0.145, 0.76, white)
  if (!southCampus) {
    for (let i = 0; i < 3; i++)
      g.tread(0, 0, 1.24 - 0.17 * i, 3.12, 0.04 + 0.13 * (i + 1), 1.71 - 0.34 * i, 0xb9b9b4)
    return
  }
  // The inside of the landing meets the door, its outer edge meets
  // the low rail at the top of the ramp. Butt the risers edge to edge.
  const run = 0.31
  // Split the sill at the inboard rail. The slope, landing and
  // turning pad must share both ends of each edge after GLB export.
  g.tread(0, 0, inner / 2, 3.12, y, inner, 0xb7b5ac, 'paving')
  g.tread(0, 0, landing - rampDepth / 2, 3.12, y, rampDepth, 0xb7b5ac, 'paving')
  for (let i = 0; i < 2; i++) {
    const top = y - ((i + 1) * (0.43 - 0.083)) / 3
    const z = landing + (i + 0.5) * run
    g.tread(0, 0, z, 3.12, top, run, 0xbdbbb2, 'stone')
    g.trim(0, top - 0.041, z + run / 2, 3.12, 0.034, 0.018, 0xe1dccc)
  }
}
const landing = 1.96,
  rampDepth = 1.56,
  inner = landing - rampDepth
function approach(g) {
  const a = 1.56,
    b = 5.95,
    d = rampDepth
  g.ramp(a, b, landing - d / 2, d, 0.43, 0.083, 0xbabbb6)
  // The foot needs room to turn out to the cross aisle, beyond the
  // ends of both handrails. Terminate the planting at this pad.
  g.box('pavers', b + 0.87, 0.009, landing - d / 2, 1.74, 0.074, d, 0xbdb7ad)
  g.box('pavers', b + 0.87, 0.009, landing + 0.49, 1.74, 0.074, 0.98, 0xbdb7ad)
  for (const z of [landing - d + 0.056, landing - 0.056]) {
    g.guard([a, z], [b, z])
    for (const dy of [0.235, 0.528, 0.891])
      g.beam('metal', [a, 0.43 + dy, z], [b, 0.083 + dy, z], 0.051, 0.047, 0xa4a8a4)
    for (let i = 0; i < 5; i++) {
      const x = a + ((b - a) * i) / 4,
        y = 0.43 - (0.347 * i) / 4
      g.trim(x, y - 0.042, z, 0.056, 0.95, 0.058, 0x8b8d86)
      g.trim(x, y - 0.008, z, 0.101, 0.057, 0.097, 0x747c7a)
    }
  }
}

// The two openings of a middle-row unit lead into the same undercroft.
// The stair door is in its side wall. A solid ground floor, or a continuous
// balcony texture across the portal, would close the route again.
const soffit = 2.86
const setback = 1.49
const recess = 2.68
const balconyBack = 1.28 + setback
function wall(g, width, depth, z, top, gap) {
  if (!gap) return g.trim(0, 0.01, z, width, top - 0.01, depth, plaster)
  for (const s of sides) g.trim((s * (width + gap)) / 4, 0.01, z, (width - gap) / 2, top - 0.01, depth, plaster)
  g.trim(0, soffit, z, gap, top - soffit, depth, plaster)
}
function passage(g, b, d) {
  const gap = b.passage
  const side = b.number < 70 ? 1 : -1
  g.landing('paving', shape(0, 0, gap, d + 0.6), 0.009, 0.088, 0xbcb8ab)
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
  g.unit(k % 13 === 0 ? 'hot' : 'pane', x, y, z - 0.071, w, 1.46, 0.232, k % 3 === 0 ? 0x546161 : 0x475357)
  g.trim(x, y - 0.06, z + 0.051, w + 0.12, 0.083, 0.244, 0xd4d2c9)
  g.trim(x + 0.072, y, z + 0.051, 0.045, 1.46, 0.046, 0x777c7a)
}

// Front elevation of the stair hall and brick returns. Local +Z is north.
function stairs(g, b, h, step) {
  // At a joint the north return is almost twice as deep as the
  // balcony recess. At a gable the same bay stays on the front plane.
  const { w, pitch, west, east } = dormPlans.get(b.id)
  const span = w / 2 - pitch,
    inner = 2.58
  wall(g, 2 * span, recess + 0.045, -recess / 2 - 0.067, h - 0.01, b.passage)
  for (const s of sides) {
    const flush = s > 0 ? west : east
    const width = span - inner
    if (flush) g.trim(s * (span + pitch / 2), 0.01, -recess / 2 - 0.09, pitch, h - 0.02, recess + 0.08, plaster)
    g.box('brick', s * (inner + width / 2), 0.12, -0.007, width, step * 5 + 0.15, 0.12, grey)
    const opening = width * 0.732
    g.trim(s * (inner + 0.5 * opening), step + 0.14, 0.058, opening, step * 3.86, 0.097, plaster)
    g.trim(s * (span + 0.019), 0.07, 0.064, 0.216, h + 0.28, 0.46, white)
    g.trim(s * 1.42, 0.14, 0.08, 0.22, h + 0.21, 0.53, white)
    for (let k = 0; k < b.f; k++) {
      const y = 1.19 + step * k
      windowBay(g, s * (inner + 0.178 * width), y, 0.122, 1.12, b.id + k + (s > 0 ? 4 : 1))
      windowBay(g, s * (inner + 0.634 * width), y, 0.122, 0.88, b.id + k + (s > 0 ? 11 : 8))
      windowBay(g, s * (span + 0.5 * pitch), y, flush ? 0.006 : 0.069 - recess, 1.22, b.id + k + 5 * s)
      if (k > 0) g.trim(s * 2.046, step * k + 0.07, 0.098, 1.09, 0.33, 0.32, white)
    }
  }
  g.pane(0, 4.21, 0.234, 2.68, h - 6.68, 0.29, 0x57727c)
  for (const s of sides) g.trim(s * 0.44, 4.24, 0.389, 0.052, h - 6.71, 0.07, 0xb5bbba)
  for (let i = 0; i <= 8; i++)
    g.trim(0, 4.25 + (i * (h - 6.7)) / 8, 0.393, 2.75, i % 2 ? 0.062 : 0.17, 0.096, 0xb2b9b9)
  g.trim(0, h - 2.49, 0.19, 2.86, 0.42, 0.47, white)
  if (b.passage) return
  if (b.entryNorth) stairDoor(g, true)
  else {
    g.pane(0, 0.47, 0.234, 2.68, 3.74, 0.29, 0x57727c)
    for (const s of sides) g.trim(s * 0.44, 0.47, 0.389, 0.052, 3.74, 0.07, 0xb5bbba)
    for (const y of [0.45, 1.88, 2.65, 3.36]) g.trim(0, y, 0.393, 2.75, 0.1, 0.096, 0xb2b9b9)
  }
}

// Two blocks of setback in the save between neighbouring staircases.
// Keep one recessed bay on either side of the party wall. At a true
// gable the last balcony stays flush with the rest of the row.
function balcony(g, b, h, step) {
  const { n, pitch, first, last, bay: at, w } = dormPlans.get(b.id)
  const half = (w - 0.42) / 2,
    u = b.id % 8,
    v = b.id % 4
  const opening = b.passage || (!b.entryNorth ? 3.12 : 0)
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
      const recessed = to - from === 1
      const top = k === b.f - 1 && !recessed
      const iron = k === 0 || recessed
      const split = k === 0 && gap
      for (const [a, c] of split
        ? [
            [left, -gap / 2],
            [gap / 2, right],
          ]
        : [[left, right]]) {
        const x = (a + c) / 2,
          width = c - a
        g.trim(x, y, -0.598, width + 0.13, 0.227, 1.65, k ? white : 0xb1afa7)
        if (!k) g.trim(x, 0.012, -0.651, width + 0.11, 0.169, 1.42, 0x8b8780)
        if (top) {
          g.trim(x, y + 0.222, 0.063, width, 0.86, 0.257, 0x928b81)
          g.trim(x, y + 1.074, 0.071, width, 0.101, 0.304, 0xe6ded0)
        } else if (iron) {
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
        if (top) g.trim(x, y + 0.604, 0.199, 0.533, 0.562, 0.136, 0xe0cda6)
        else if (iron) g.trim(x, y + 0.23, 0.068, 0.041, 0.96, 0.077, frame)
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
    const y = entry ? 3.29 : 0.016
    // A single pier sits on the shared grid line. Two posts inset
    // from the ends by 21 cm could leave daylight in a recessed bay.
    if (joint && i === 0) continue
    const front = joint ? 0.28 - setback : 0.28
    const back = -1.36 - setback
    if (joint) {
      g.trim(w / 2, 0.012, (front + back) / 2, 0.62, h - 0.012, front - back, white)
      continue
    }
    const reveal = (first === 0 && i === 1) || (last === n && i === n - 1)
    const width = wide ? 0.51 : 0.304
    g.trim(x, y, (front + back) / 2, reveal ? 0.68 : width, h - y, front - back, reveal ? 0x968e84 : white)
    if (i > first && i < last) g.trim(x, step * 5 - 0.24, 0.31, 0.261, step + 0.246, 0.146, 0xe3d1a9)
    if (wide && !entry) {
      g.trim(x, 0.011, 0.22, 0.59, 0.549, 0.84, 0xcccac0)
      if (!opening || x < 0 || x > 6.34) {
        // Roll about local Z after turning the long axis out to the
        // lawn. Keep the splayed foot clear of a south entrance ramp.
        g.trim(x, 0.88, 0.27, 1.48, 0.54, 0.52, white, PI / 2, 1.24)
      }
    }
  }
  if (b.number === 32) westCourtDoor(g)
  else if (!b.entryNorth) {
    g.trim(0, 0.01, -0.592, 3.12, 3.29, 1.23, plaster)
    for (const s of sides) g.trim(s * 1.562, 0.011, -0.49, 0.167, 3.29, 1.398, plaster)
    stairDoor(g, true)
  }
}
export function studentGardens(g, beds) {
  for (const tint of [0x869a50, 0x899855]) {
    const rings = beds.filter(({ color }) => color === tint).map(({ ring }) => ring)
    paveLayer(g, 'garden', planting(rings, atlas.surfaces), 0.083, tint)
  }
}

export function studentSection(g, b, beds) {
  const { x, z, w: width, d, yaw, west, east } = dormPlans.get(b.id)
  const hasEnd = (s) => (s < 0 ? west : east)
  const h = b.eaves,
    step = h / b.f
  g.frame(x, z, yaw, () => {
    // One continuous core, from the surveyed party wall to the next.
    // The projections overlap the core by a few cm at both faces.
    wall(g, width, d - recess - balconyBack, (recess - balconyBack) / 2, h - 0.03, b.passage)
    if (!east) g.trim(width / 2, 0.012, -d / 2 + recess, 0.26, h + 0.05, 0.26, white)
    for (const s of sides) {
      if (!hasEnd(s)) continue
      g.frame(s * (width * 0.5 - 0.09), 0, (s * PI) / 2, () => {
        g.trim(0, 0.11, 0, d - 2.1, h + 0.116, 0.164, plaster)
        g.box('brick', 0, 0.107, 0.12, 2.26, h - 0.11, 0.124, grey)
        for (let k = 0; k < b.f; k++) {
          g.pane(0, 1.52 + k * step, 0.208, 1.41, 0.593, 0.083, frame)
          for (const t of sides) windowBay(g, t * d * 0.255, 1.14 + step * k, 0.089, 1.1, b.id + k)
        }
        for (const t of sides) g.trim(t * 1.2, 0.12, 0.168, 0.131, h + 0.104, 0.21, white)
      })
    }
    g.frame(0, -d / 2, PI, () => stairs(g, b, h, step))
    g.frame(0, d / 2, 0, () => balcony(g, b, h, step))
    if (b.passage) passage(g, b, d)
    const face = b.entryNorth ? -1 : 1
    const ramp = hasSideRamp(b, dormPlans.get(b.id))
    if (ramp) g.frame(0, (face * d) / 2, b.entryNorth ? PI : 0, () => approach(g))
    // Use these same local axes for the strips of grass. Stop at the
    // ramp foot and leave a break on both sides of every passage.
    for (const dir of sides) {
      // The facing lawns of courts four and five are edged in stone
      // and end on the wall, ramp and footway of each actual door.
      if (inDoubleCourt(b.number) && dir === face) continue
      const v = dir * (d / 2 + 0.719)
      const add = (u, w, depth, color) => beds.push({ ring: g.footprint(shape(u, v, w, depth)), color })
      if (!b.passage && dir !== face) {
        add(0, width, 1.31, 0x869a50)
        continue
      }
      for (const s of sides) {
        const opening = ramp && s === face ? 7.69 : 1.86
        const run = width / 2 - opening
        add(s * (opening + run / 2), run, 1.26, 0x899855)
      }
    }
    apartmentRoof(g, dormPlans.get(b.id), h)
  })
}

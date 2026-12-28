import { span } from './fabric.js'
import { PI } from './geometry.js'
import { sixthGallery } from './layout.js'
import { well, wellFloor, wellOpening } from './stand-west-plan.js'
import { doorway, ribbonWindow } from './stand-classrooms.js'
import { stairSlab, straightStair } from './stand-trim.js'

const sides = [-1, 1]
const white = 0xeae8df,
  ash = 0xc8c2b7,
  dark = 0x505b5f,
  silver = 0x898f8f,
  brown = 0x958c7d
const { inner, outer, nose, turn, end, steps, going, rise } = well
const run = steps * going,
  top = inner + run

// This wall separates the red track from the lower aisle. Its
// railing returns in front of the windows on both ends of the stand.
function rim(g, a, b) {
  g.guard(a, b)
  span(g, a, b, (w) => {
    g.trim(0, wellFloor - 0.08, 0, w + 0.095, 0.193 - wellFloor, 0.186, 0xaca99e)
    g.trim(0, 0.151, 0, w + 0.083, 0.095, 0.209, ash)
    const n = Math.ceil(w / 1.72)
    for (let k = 0; k <= n; k++) {
      const x = (k / n - 0.5) * w
      g.trim(x, 0.18, 0, 0.049, 0.981, 0.058, silver)
      g.trim(x, 0.23, 0, 0.093, 0.089, 0.127, dark)
      if (k < n) for (const j of [1, 2, 3]) g.trim(x + (j * w) / (n * 4), 0.38, 0, 0.023, 0.723, 0.022, silver)
    }
    for (const y of [0.365, 0.88, 1.117]) g.trim(0, y, 0, w + 0.059, 0.05, 0.061, silver)
  })
}

// X runs up the flight, Z along the nose. All five flights share
// the same depth and step size. The uppermost tread meets paving.
function flight(g, width) {
  for (let i = 0; i < steps; i++) {
    const y = wellFloor + (i + 1) * rise
    const h = y - wellFloor + 0.085
    g.tread((i + 0.5) * going, y - h, 0, going, h, width, ash)
    g.trim(i * going + 0.028, y - 0.002, 0, 0.036, 0.01, width - 0.067, brown)
  }
  for (const s of sides) {
    const z = (s * width) / 2
    g.guard([0, z], [run, z])
    stairSlab(g, straightStair, 0, run, wellFloor, 0.083, z, 0.14, 0.16, 0.294, ash)
    g.beam('metal', [0, wellFloor + 0.985, z], [run, 1.068, z], 0.063, 0.064, dark)
    for (const t of [0.01, 0.32, 0.65, 0.987])
      g.trim(t * run, wellFloor + 0.218 + t * steps * rise, z, 0.057, 0.773, 0.052, silver)
  }
}
function lowerPath(g) {
  g.group('西看台 · 看台下沉通道', () => {
    g.landing('stone', wellOpening, wellFloor - 0.15, 0.15, brown, 'paving', 0xb7b2a9)
    rim(g, [-turn, nose], [turn, nose])
    for (const s of sides) {
      rim(g, [s * (turn - run), outer], [s * end, outer])
      rim(g, [s * end, outer], [s * end, inner])
      g.frame(s * (turn - run), (outer + nose) / 2, s > 0 ? 0 : PI, () => flight(g, outer - nose))
      g.trim(s * turn, wellFloor - 0.04, (outer + nose) / 2, 0.12, 0.112 - wellFloor, outer - nose, ash)
    }
    for (const { u, half } of sixthGallery.mouths) g.frame(u, inner, -PI / 2, () => flight(g, half * 2))
    // Low drainage strip along the retaining wall. Leave the openings
    // for the central stair and the two side approaches clear.
    for (const s of sides) g.trim(s * (turn + end) * 0.5, wellFloor, outer + 0.215, end - turn, 0.01, 0.113, dark)
  })
}

function passage(g, { u, half, back }) {
  const depth = back[1][1] - top
  const start = top + 0.02
  const slab = [[u - half, top], ...back, [u + half, top]]
  g.prism('concrete', slab, 0.024, 0.059, brown, 'pavers', 0xc8c2b7)
  const n = Math.ceil((depth - 2) / 6.9)
  for (let j = 0; j < n; j++) {
    const v = start + ((depth - 2) * (j + 0.5)) / n
    g.unit('illuminated', u, 3.196, v, 1.342, 0.088, 0.248, 0xf5ebd8)
    g.trim(u, 3.228, v - 0.61, 2 * half, 0.111, 0.17, 0xd1cec3)
  }
  for (const s of sides) {
    const x = u + s * half
    const stop = back.at(s === 1 ? -1 : 0)[1]
    const length = stop - start
    g.trim(x, 0.072, (stop + start) / 2, 0.119, 0.21, length, 0x7e7b73)
    g.trim(x, 3.086, (stop + start) / 2, 0.193, 0.201, length, 0xd3d1cc)
    g.frame(x - s * 0.014, (stop + start) / 2, (-s * PI) / 2, () => {
      for (const t of [-1, 1]) doorway(g, t * length * 0.263, 0.083, 1.512)
      if (u === 0) for (const sign of sides) ribbonWindow(g, sign * 4.26, 2.462, 1.158, 1.463)
    })
    g.trim(x, 0.081, top + 0.058, 0.216, 3.17, 0.236, white)
    g.trim(x, 0.08, stop, 0.248, 3.79, 0.326, white)
  }
}

function lowerWindows(g, front, half) {
  const [, middle, last] = sixthGallery.mouths
  for (const side of sides) {
    for (const [a, b, n, v] of [
      [middle.half, last.u - last.half, 13, inner],
      [last.u + last.half, end, 3, inner],
      [end, half, 3, front],
    ]) {
      const length = b - a,
        pitch = length / n
      g.frame((side * (a + b)) / 2, v, PI, () => {
        const low = v === inner ? wellFloor : 0.081
        g.trim(0, low, 0.057, length, 0.266, 0.145, 0x998d7e)
        for (let j = 0; j < n; j++) {
          const x = (j + 0.5 - n / 2) * pitch
          if (a > last.u) ribbonWindow(g, x, 1.59, 1.68, 0.726)
          else ribbonWindow(g, x, 1.95, 0.94, 1.58)
          if (j % 3 === 1 && a !== end) {
            g.trim(x + 0.197, 0.021, 0.255, 0.97, 0.745, 0.445, 0xe1ded4)
            g.trim(x + 0.164, 0.071, 0.474, 0.782, 0.589, 0.041, 0x777e7e)
            for (let k = 0; k < 8; k++) g.trim(x + 0.164, 0.102 + k * 0.072, 0.496, 0.781, 0.026, 0.026, 0xbfbfb9)
          }
        }
        if (v === inner) {
          g.trim(0, 2.798, 0.287, length, 0.123, 0.112, 0xc3bdb0)
          for (let j = 0; j < n; j += 2) {
            const x = j * pitch - length / 2 + 0.28
            g.trim(x, low + 0.067, 0.12, 0.127, 2.846 - low, 0.13, 0xd8d1bf)
            g.trim(x, 2.77, 0.092, 0.186, 0.176, 0.425, 0xd1cabc)
          }
        }
      })
    }
  }
}

export function westBase(g, plan, base, deck) {
  const { front, half } = plan
  g.prism('concrete', base, deck - 0.35, 0.35, white, 'stone', 0xb0a598)
  let bay = 0
  for (const { ring, back } of sixthGallery.wallParts) {
    g.prism('concrete', ring, wellFloor - 0.05, deck - 0.3 - wellFloor, white)
    for (let i = 0; i < back.length - 1; i++, bay++) {
      const a = back[i],
        b = back[i + 1]
      span(g, a, b, (w) => {
        g.trim(-w / 2, 0.066, 0.048, 0.279, 3.94, 0.263, white)
        g.trim(0, 0.065, 0.069, w, 0.206, 0.18, 0x898074)
        if (w < 1.2) return
        if ([3, 8, 11, 14, 18, 21, 24, 28].includes(bay) && w > 2.54) doorway(g, 0, 0.091, 1.812)
        else if (Math.abs(a[0]) > 48)
          for (const s of sides) ribbonWindow(g, s * w * 0.217, Math.min(w * 0.293, 1.124), 1.744, 0.729)
        else ribbonWindow(g, 0, w - 0.86, 1.196, 1.456)
      })
    }
  }
  lowerPath(g)
  lowerWindows(g, front, half)
  for (const opening of sixthGallery.mouths) passage(g, opening)
}

import { Kit } from './fabric.js'
import { shangyuan } from './gate-six.js'
import { quay, boatRacks } from './service-plan.js'
import { theatreGround } from './theatre-grounds.js'
import { sides } from './details.js'

const cream = 0xf1eee6
const bay = quay.w / 3
// Each sail has a high centre above the eave but hangs below the
// two arches at midspan. The feet and both trusses use these seams.
function sail(i, u, v) {
  const crown = 1 - v * v,
    centre = 1 - u * u
  return [bay * (i + u / 2), 4.78 + 1.51 * centre + crown * (4.14 - 2.98 * centre), (v * quay.d) / 2]
}

function truss(g, base, head, count) {
  for (let i = 0; i < count; i++) {
    const a = i / count,
      b = (i + 1) / count
    g.beam('metal', base(a), base(b), 0.142, 0.131, cream)
    g.beam('metal', head(a), head(b), 0.108, 0.119, cream)
    g.beam('metal', base(i % 2 ? b : a), head(i % 2 ? a : b), 0.076, 0.08, cream)
  }
}
function canopy(g) {
  for (let i = -1; i <= 1; i++) {
    const pt = (u, v) => sail(i, u / 6, v / 12)
    for (let j = -6; j < 6; j++) {
      for (let k = -12; k < 12; k++)
        g.face('roof', [pt(j, k), pt(j, k + 1), pt(j + 1, k + 1), pt(j + 1, k)], 0xf9f8f2)
      for (const s of sides) g.beam('metal', pt(j, s * 12), pt(j + 1, s * 12), 0.089, 0.085, cream)
    }
  }
  for (const s of sides) {
    const low = (t) => sail(0, s, t * 2 - 1)
    const outer = (t) => sail(s, s, t * 2 - 1)
    const high = (t) => {
      const [x, y, z] = low(t)
      return [x, y + 0.86 * (1 - (2 * t - 1) ** 4) + 0.033, z]
    }
    truss(g, low, high, 24)
    for (let i = 0; i < 24; i++) g.beam('metal', outer(i / 24), outer((i + 1) / 24), 0.113, 0.092, cream)
    for (const edge of sides) {
      const joint = sail(0, s, edge)
      for (const k of sides) {
        const x = (s * 0.5 + k * 0.081) * bay,
          z = edge * (quay.d / 2 - 0.52)
        g.beam('metal', [x, 0.28, z], joint, 0.168, 0.156, cream)
        g.trim(x, 0.114, z, 0.489, 0.29, 0.514, 0xaca9a2)
        g.gateBlock(x, z, 0.46, 0.49)
      }
      for (const u of [0, 0.52, 1]) {
        const x = s * bay * (1.5 - 0.053),
          z = edge * (quay.d / 2 - 0.6)
        g.beam('metal', [x - s * 0.44 * u, 0.26, z - edge * 2.78 * u], sail(s, s, edge), 0.124, 0.133, cream)
        g.trim(x - s * 0.44 * u, 0.11, z - edge * 2.78 * u, 0.454, 0.254, 0.466, 0xb0aaa2)
      }
    }
  }
  // Tie the two crowns across the middle bay. The end bays have a
  // slightly lighter span, tapering down to each outside post.
  for (let i = -1; i <= 1; i++) {
    const chord = (t, top) => [
      (i + t - 0.5) * bay,
      8.989 + (top ? 0.823 * (i === 0 ? 1 : i === 1 ? 1 - t : t) : 0),
      0,
    ]
    truss(
      g,
      (t) => chord(t, false),
      (t) => chord(t, true),
      10
    )
  }
}

function dragonBoat(g, length, colour) {
  const shape = [
    [-1, 0.079, 0.39],
    [-0.84, 0.39, 0.12],
    [-0.57, 0.54, 0.02],
    [0, 0.565, 0],
    [0.61, 0.54, 0.023],
    [0.87, 0.35, 0.147],
    [1, 0.036, 0.49],
  ]
  const point = (i, s, rim) => {
    const [v, w, h] = shape[i]
    return [s * w * (rim ? 1 : 0.54), (rim ? 0.894 : 0.34) + h, v * length * (rim ? 0.5 : 0.478)]
  }
  for (let i = 1; i < shape.length; i++) {
    const from = (s, rim) => point(i - 1, s, rim),
      to = (s, rim) => point(i, s, rim)
    for (const s of sides) {
      g.face('paint', [from(s, false), to(s, false), to(s, true), from(s, true)], colour)
      g.beam('metal', from(s, true), to(s, true), 0.064, 0.068, 0xceae76)
    }
    g.face('paint', [from(-1, false), to(-1, false), to(1, false), from(1, false)], 0x995e39)
  }
  for (const i of [0, shape.length - 1])
    g.face('paint', [point(i, -1, false), point(i, 1, false), point(i, 1, true), point(i, -1, true)], colour)
  for (let j = -5; j <= 5; j++) g.trim(0, 0.789, j * length * 0.069, 1.061, 0.069, 0.259, 0xb78552)
}
function wharf(g) {
  const { x, z, w, d, yaw } = quay
  g.group('西体育场 · 龙舟棚', () =>
    g.frame(x, z, yaw, () => {
      g.tread(0, 0.018, 0, w + 1.66, 0.104, d + 1.04, 0xbeb9b0, 'paving')
      canopy(g)
      const colours = [0x943329, 0x276259, 0x982e22, 0xb14829, 0x256760, 0x2e5055]
      for (const [i, rack] of boatRacks.entries()) {
        const [u, v, width, depth] = rack
        g.gateBlock(...rack)
        for (const s of sides) {
          g.trim(u, 0.118, s * depth * 0.263, width, 0.269, 0.27, 0x504c43)
          g.frame(u + s * 0.841, v, 0, () => dragonBoat(g, depth - 0.14, colours[i]))
        }
      }
    })
  )
}
export function landmarks(mats) {
  const g = new Kit(mats)
  wharf(g)
  shangyuan(g)
  theatreGround(g)
  return g.finish('龙舟棚、上元路与剧场铺地')
}

import { lerp, mix2 } from './geometry.js'
import { secondDining } from './second-dining.js'
import { firstDining } from './first-dining.js'
import { shape, span } from './fabric.js'
import { thirdDining } from './third-dining.js'
import { activityCentre } from './activity.js'
import { hallBays, hallPortal, hallTrees } from './service-plan.js'
import { sign, signMaterial } from './materials.js'
import { course, shopfront } from './architecture.js'

const ivory = 0xece6dc
const sides = [-1, 1]

// In each facade frame the outward normal is local +Z.
function outside(g, ring, visit) {
  ring.forEach((p, i) => span(g, ring[(i + 1) % ring.length], p, (l) => visit(l, i)))
}

function hallShutter(g, bay) {
  const { x, z, yaw } = hallPortal(bay)
  g.frame(x, z, yaw, () => {
    const depth = bay.edge === 0 ? 6.41 : 2.16
    g.surface('paving', shape(0, depth / 2, 5.6, depth + 0.16), 0.077, 0xc9bfb1)
    g.trim(0, 0.08, 0.21, 5.47, 4.7, 0.28, 0x535758)
    g.trim(0, 0.095, 0.36, 4.8, 4.385, 0.061, 0xa6a7a4)
    g.trim(0, 1.97, 0.399, 4.63, 2.36, 0.026, 0x4e5656)
    // Solid kick plate below a slatted shutter. Blue enamel number signs
    // are visible on all four gates. Only one numeral is clear in the photo.
    for (let k = 0; k < 33; k++)
      g.trim(0, 0.19 + 0.129 * k, 0.43, 4.74, k < 14 ? 0.02 : 0.071, 0.033, k < 14 ? 0x868887 : 0xbfc0bb)
    for (let j = -6; j <= 6; j++) g.trim(0.34 * j, 1.96, 0.428, 0.062, 2.39, 0.052, 0xafb0aa)
    for (const s of sides) g.trim(s * 2.51, 0.08, 0.31, 0.17, 4.52, 0.43, 0x716f69)
    g.trim(0, 4.52, 0.28, 5.22, 0.2, 0.41, 0x807f7b)
    g.trim(0, 4.98, 0.21, 2.64, 1.19, 0.41, 0x245995)
    if (bay.number) sign(g, 'hallBay', 0, 5.11, 0.424, 2.05, 0.87)
    else for (let i = 0; i < 2; i++) g.trim(0, 5.32 + i * 0.27, 0.421, i ? 1.43 : 1.06, 0.076, 0.017, ivory)
  })
}

function fieldhouse(g, b, key) {
  const ring = b.geo[0][0],
    [p, q, r, s, t] = ring
  const y = 13.44,
    high = b.h - 0.1
  // The fold is closer to the north eave. Clip both slopes and their seams
  // to the diagonal lot line, preserving the short return by Gate 4.
  const a = mix2(p, t, 0.374)
  const c = mix2(r, s, (a[1] + 0.37 - r[1]) / (s[1] - r[1]))
  const pt = ([x, z], h = y) => [x, h, z]
  g.prism('metal', ring, 0.075, 7.12, 0x8b9caa)
  g.prism('metal', ring, 7.19, y - 7.19, 0x747f8b)
  course(g, ring, 0.094, 0.45, 0.26, 0x797c7c)
  course(g, ring, y - 0.24, 0.32, 0.62, 0xe6e6e4)
  outside(g, ring, (l, i) => {
    const n = Math.max(2, Math.round(l / 6.45))
    const mid = mix2(ring[i], ring[(i + 1) % ring.length], 0.5)
    const gates = hallBays
      .filter((bay) => bay.edge === i)
      .map((bay) => (i === 0 ? mid[0] - bay.centre : bay.centre - mid[1]))
    for (let k = 0; k < n; k++) {
      const u = (k / n - 0.5) * l
      if (gates.every((door) => Math.abs(door - u) > 2.93)) g.trim(u, 0.12, 0.136, 0.16, y - 0.23, 0.23, 0xe2e3de)
    }
    // Long horizontal folded-metal courses, with a narrow louvre above.
    for (let k = 0; k < 22; k++) {
      const yy = 0.6 + k * 0.266
      g.trim(0, yy, 0.071, l, 0.069, 0.146, 0xb1bdc4)
      g.trim(0, yy - 0.054, 0.053, l, 0.045, 0.092, 0x667884)
    }
    for (let j = 0; j < 7; j++) g.trim(0, 6.46 + j * 0.093, 0.088, l, 0.06, 0.125, 0x56606a)
    for (let k = 0; k < 5; k++) g.trim(0, 7.52 + 1.28 * k, 0.019, l, 0.048, 0.073, 0x535f69)
    if (i === 0) {
      g.frame(-42.9, 0, 0, () => {
        g.trim(0, 0.09, 0.19, 2.43, 3.21, 0.35, 0xd6d3ca)
        shopfront(g, 2.09, 0.1, 0.37, 2.8, 4)
        g.trim(0, 3.32, 0.34, 3.26, 0.89, 0.27, 0x2f618a)
        sign(g, key, 0, 3.44, 0.483, 2.52, 0.63)
        g.surface('paving', shape(0, 3.26, 3.66, 6.55), 0.077, 0xc9bfb1)
      })
    }
    if (i === 0) gates.push(-42.9)
    if (!gates.length) return
    let prev = -l / 2 + 0.69
    for (const next of [...gates.sort((x, y) => x - y).map((v) => v - 3.18), l / 2 - 0.66]) {
      if (next - prev > 1.1) {
        const u = (prev + next) / 2
        g.trim(u, 0.09, 0.83, next - prev, 0.86, 1.34, 0x496037)
        g.trim(u, 0.09, 1.68, next - prev, 0.33, 0.65, 0x779343)
      }
      prev = next + 6.36
    }
  })
  signMaterial(g.mats, 'hallBay', '4号门', '#f7f7ee', 'Microsoft YaHei,sans-serif', 8)
  for (const [x, z] of hallTrees) {
    g.box('stone', x, 0.028, z, 1.76, 0.055, 1.65, 0xbab2a6)
    g.box('garden', x, 0.082, z, 1.54, 0.012, 1.43, 0x757e46)
  }
  for (const bay of hallBays) hallShutter(g, bay)
  const east = pt(r, lerp(y, high, (r[1] - q[1]) / (c[1] - q[1])))
  g.face('roof', [pt(p), pt(a, high), pt(c, high), pt(q)], 0xe1dfdc)
  g.face('roof', [pt(q), pt(c, high), east], 0xe1dfdc)
  g.face('roof', [pt(a, high), pt(t), pt(s), pt(c, high)], 0xd9d8d8)
  g.beam('metal', pt(a, high), pt(c, high), 0.62, 0.18, ivory)
  g.face('metal', [pt(p), pt(t), pt(a, high)], 0x9fa7ac)
  g.face('metal', [pt(q), east, pt(r)], 0x9fa7ac)
  g.face('metal', [pt(r), east, pt(c, high), pt(s)], 0x9fa7ac)
  for (const [u, v] of [
    [pt(p), pt(a, high)],
    [pt(t), pt(a, high)],
    [pt(s), pt(c, high)],
    [pt(c, high), east],
    [east, pt(q)],
  ])
    g.beam('metal', u, v, 0.43, 0.32, ivory)
  for (const [u, v] of [
    [p, q],
    [t, s],
  ]) {
    g.line('metal', u, v, y - 0.2, 0.39, 0.74, 0xe1dfdb)
    for (let k = 1; k < 39; k++) {
      const end = mix2(u, v, k / 39),
        top = mix2(a, c, k / 39)
      g.beam('metal', pt(end), pt(top, high), 0.076, 0.082, 0xc9c7c2)
    }
    // Low strip vents near the western gable.
    const vent = (f) => pt(mix2(mix2(u, v, 0.06), mix2(a, c, 0.06), f), lerp(y, high, f) + 0.092)
    g.beam('metal', vent(u === p ? 0.91 : 0.61), vent(1), 1.77, 0.164, 0x61696e)
  }
}
export function campusLife(g, b) {
  const key = 'entry' + b.id
  const color = b.id === 4 ? '#e6cd9a' : b.id === 17 ? '#35373b' : '#f4ecdb'
  signMaterial(
    g.mats,
    key,
    b.name,
    color,
    'KaiTi,STKaiti,serif',
    b.id === 4 || b.id === 17 ? 100 : b.id === 16 ? 0 : 25
  )
  if (b.kind === 'union') activityCentre(g, key)
  else if (b.kind === 'fieldhouse') fieldhouse(g, b, key)
  else if (b.id === 4) thirdDining(g, key)
  else if (b.id === 16) secondDining(g, key)
  else firstDining(g, key)
}

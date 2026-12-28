import { PI, cos, sin } from './geometry.js'
import { C } from './materials.js'
import { sides } from './details.js'

const alloy = 0xdddeda
const frame = 0x858e89
const smoke = 0x526364
const flash = 0xa6ada9

// DJI_0178, 02:19–02:38. Corrugated aluminium slopes and glazed ends.
// The two small banks face across the first one, towards the tower.
function monitors(g, count, pitch, length) {
  const eave = 0.91
  const rise = pitch * 0.432
  const peak = eave + rise
  const half = length / 2
  const width = count * pitch
  g.box('stone', 0, 0, 0, width + 0.16, 0.23, length + 0.13, flash)
  g.box('glass', 0, 0.22, 0, width, eave - 0.22, length, smoke)
  g.box('metal', 0, 0.59, 0, width + 0.11, 0.15, length + 0.11, frame)
  for (let i = 0; i <= count; i++) {
    const x = i * pitch - width / 2
    for (const s of sides) g.box('metal', x, 0.09, s * half, 0.109, eave - 0.08, 0.142, flash)
    g.box('metal', x, eave - 0.065, 0, 0.104, 0.096, length + 0.17, C.zinc)
    if (i === count) break
    const centre = x + pitch / 2
    const top = (z) => [centre, peak, z]
    for (const s of sides) {
      const z = s * half
      const l = [x, eave, z]
      const r = [x + pitch, eave, z]
      g.face('glass', [l, r, top(z)], 0x52635f)
      g.box('metal', centre, 0.72, z, 0.063, peak - 0.72, 0.078, frame)
      g.box('metal', centre, eave - 0.046, z, pitch, 0.074, 0.098, 0x464d4d)
      for (const tip of [l, r]) g.beam('metal', tip, top(z), 0.142, 0.102, alloy)
      const edge = (v) => [centre + (s * pitch) / 2, eave, v]
      // Map the standing seams along the fall to the valleys.
      const span = length * 4.8
      g.face('roof', [top(z), edge(z), edge(-z), top(-z)], 0xf8faf6, [0, 0, 0, 1.64, span, 1.64, span, 0])
    }
    g.box('metal', centre, peak - 0.067, 0, 0.17, 0.104, length + 0.157, alloy)
    for (const s of sides) g.box('metal', centre, peak + 0.024, s * length * 0.263, 0.394, 0.076, 0.246, flash)
  }
}

// Rectangular intake against the clerestory, then a short tapered
// transition, blue cylinder and angled weather hood.
export function exhaust(g, x, z, yaw) {
  g.frame(x, z, yaw, () => {
    const sections = [
      [0.12, 0.59, 0.21],
      [0.96, 0.439, 0.439, flash],
      [1.07, 0.476, 0.476, alloy],
      [2.14, 0.47, 0.47, 0x8cb6c6],
      [2.19, 0.483, 0.483, flash],
      [2.68, 0.465, 0.465, 0x985344, 0.32],
      [2.74, 0.478, 0.478, alloy, 0.32],
    ]
    const tip = (i, [d, w, h, , angle = 0]) => {
      const a = (i * PI) / 6
      return [w * cos(a), 0.652 + h * sin(a), d - angle * sin(a)]
    }
    g.box('metal', 0, 0.4, 0.08, 1.23, 0.498, 0.29, frame)
    g.box('concrete', 0, 0, 1.64, 0.88, 0.24, 0.81, 0x656d6b)
    for (let i = 0; i < 12; i++) {
      let a = tip(i, sections[0]),
        b = tip(i + 1, sections[0])
      for (const row of sections.slice(1)) {
        const c = tip(i, row),
          d = tip(i + 1, row)
        g.face('metal', [a, b, d, c], row[3])
        a = c
        b = d
      }
      g.face('metal', [[0, 0.652, 2.61], a, b], 0x4f3c36)
    }
  })
}

export function condenserRow(g, x, z, count, yaw = 0) {
  g.frame(x, z, yaw, () => {
    const span = 1.31 * count
    for (const s of sides) g.box('metal', 0, 0, s * 0.293, span, 0.19, 0.108, frame)
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) * 1.31 - span / 2
      g.box('metal', u, 0.174, 0, 1.246, 1.594, 0.791, alloy)
      for (const s of sides) {
        g.box('metal', u, 0.25, s * 0.405, 1.097, 1.36, 0.043, 0x444f50)
        g.box('metal', u, 0.24, s * 0.43, 0.042, 1.37, 0.036, flash)
        g.cyl('metal', u + s * 0.296, 1.763, 0, 0.253, 0.019, 0x999e9a, 10)
      }
      for (let j = 1; j <= 6; j++) g.box('metal', u, 0.236 + 0.195 * j, 0, 1.116, 0.026, 0.868, frame)
    }
  })
}

// The west roof steps up from the eastern deck. Its equipment
// sits next to the archive link. Keep the centre of the roof clear.
export function readingLights(g) {
  g.group('阅览翼 · 九跨采光顶', () => {
    g.frame(
      -55.16,
      8.16,
      0,
      () => {
        const pitch = 2.49
        monitors(g, 9, pitch, 8.81)
        for (const s of sides) exhaust(g, s * pitch * 4.5, 0, (s * PI) / 2)
      },
      9.831
    )
    g.frame(
      0,
      0,
      0,
      () => {
        for (const x of [-40.89, -39.26]) condenserRow(g, x, 3.31, 4, PI / 2)
        condenserRow(g, -39.38, 9.68, 3, PI / 2)
        exhaust(g, -74.39, 12.81, PI)
      },
      9.831
    )
    g.frame(
      0,
      0,
      0,
      () => {
        for (const x of [-77.41, -75.76]) condenserRow(g, x, 17.57, 4, PI / 2)
        for (const x of [-45.43, -43.92]) condenserRow(g, x, 17.84, 3, PI / 2)
        g.frame(-43.91, 23.99, 0, () => {
          g.box('metal', 0, 0, 0, 2.53, 0.16, 4.16, frame)
          g.box('metal', 0, 0.15, 0, 2.43, 2.19, 4.05, alloy)
          for (const s of sides) {
            g.box('metal', s * 1.223, 0.55, 0.36, 0.063, 1.6, 3.06, C.bars)
            for (const v of [-1.02, 0, 1.02]) {
              const z = v + 0.36
              g.cyl('metal', 0.559 * s, 2.323, z, 0.438, 0.078, frame, 12)
              g.cyl('metal', 0.559 * s, 2.386, z, 0.326, 0.027, 0x9c7561, 12)
              g.beam('metal', [s * 1.264, 0.58, z - 0.48], [s * 1.264, 2.13, z + 0.48], 0.085, 0.087, flash)
            }
          }
        })
        // Duct elbow and lightweight screen beside the three paired
        // condensers. The blue elbow meets the screened return.
        g.box('metal', -48.44, 0.41, 19.54, 1.25, 0.48, 1.38, frame)
        g.box('metal', -47.51, 0.405, 19.11, 1.99, 0.495, 1.17, flash)
        exhaust(g, -48.44, 20.16, 0)
        g.box('metal', -46.81, 1.711, 20.21, 1.53, 0.078, 6.52, 0xc4bfaf)
        for (const s of sides) {
          const x = -46.81 + s * 0.669
          for (let j = 0; j <= 3; j++) {
            const z = 17.06 + 2.11 * j
            g.box('metal', x, 0, z, 0.072, 1.731, 0.071, frame)
            if (j < 3) g.beam('metal', [x, 0.21, z], [x, 1.706, z + 2.11], 0.063, 0.061, flash)
          }
        }
      },
      10.9
    )
  })
}

export function podiumLights(g) {
  g.group('门厅 · 两列采光顶', () => {
    g.frame(
      -26.17,
      -4.16,
      -PI / 2,
      () => {
        const pitch = 2.19
        for (const s of sides) {
          g.frame(s * 3.504, 0, 0, () => {
            monitors(g, 3, pitch, 7.08)
            exhaust(g, pitch, 3.54, 0)
          })
        }
        exhaust(g, -6.789, -2.31, -PI / 2)
      },
      10.54
    )
  })
}

// The entrance has four transparent radial ridges. Keep their hips,
// glazing bars and gable triangles on the same expanding fan.
export function fanLights(g) {
  g.group('门厅 · 扇形玻璃顶', () => {
    const pitch = (PI / 2 - 0.027) / 4
    const inner = 4.79
    const outer = 14.58
    const base = 11.64
    const eave = (r) => r * cos(pitch / 2)
    const half = (r) => r * sin(pitch / 2)
    const peak = (r) => base + 1.42 + r * 0.066
    const tip = (r) => [0, peak(r), eave(r)]
    const bar = (p, q, size = 0.089) => g.beam('metal', p, q, size, size, frame)
    for (let i = 0; i < 4; i++) {
      g.frame(0, 0, (i - 1.5) * pitch + 0.0135, () => {
        const edge = (r, s) => [s * half(r), base, eave(r)]
        const a = tip(inner),
          b = tip(outer)
        const apron = [edge(inner, -1), edge(outer, -1), edge(outer, 1), edge(inner, 1)]
        g.prism(
          'metal',
          apron.map(([x, , z]) => [x, z]),
          11.04,
          0.569,
          frame
        )
        g.box('glass', 0, 11.09, eave(outer) - 0.093, 2 * half(outer), 0.55, 0.19, smoke)
        g.box('stone', 0, 11.049, eave(outer) - 0.04, 2 * half(outer), 0.17, 0.23, flash)
        for (const r of [inner, outer]) {
          const l = edge(r, -1),
            t = edge(r, 1)
          g.face('skylight', [l, t, tip(r)], 0x76918c)
          bar(l, t, 0.146)
          bar([0, base, eave(r)], tip(r), 0.062)
          if (r === inner) continue
          for (const s of sides) {
            for (const u of [0.5, 0.89]) {
              g.box('metal', s * half(r) * u, 11.12, eave(r) + 0.015, 0.072, 0.5, 0.06, frame)
            }
          }
        }
        bar(a, b, 0.144)
        for (const s of sides) {
          const p = edge(inner, s),
            q = edge(outer, s)
          g.face('skylight', s > 0 ? [a, b, q, p] : [p, q, b, a], s > 0 ? 0x789a97 : 0x6f918f)
          if (i === 0 || s > 0) bar(p, q, 0.146)
          for (let j = 0; j <= 6; j++) {
            const r = inner + (j * (outer - inner)) / 6
            bar(edge(r, s), tip(r), j % 6 === 0 ? 0.113 : 0.059)
          }
        }
      })
    }
  })
}

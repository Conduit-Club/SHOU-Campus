import { span } from './fabric.js'
import { PI } from './geometry.js'
import { stands, galleryLevel } from './layout.js'
import { signMaterial, sign } from './materials.js'
import { shopfront, course } from './architecture.js'

// View from the track is along local +Z. The concourse behind the large
// stand is part of Building 6. The open rakes and vomitories follow the two
// sides of the field in the aerials, the floor offsets follow the MC sections.
const white = 0xeeeae1,
  fascia = 0xd1cec6,
  frame = 0x465256,
  glass = 0x374e56
const sides = [-1, 1],
  deck = 3.63

function windowBay(g, w, y, z, h, lit = false) {
  g.pane(0, y, z, w, h, 0.16, frame)
  const count = Math.round(w / 1.12)
  for (let i = 0; i < count; i++) {
    const x = w * ((i + 0.5) / count - 0.5)
    g.unit(
      lit && i % 3 ? 'hot' : 'pane',
      x,
      y + 0.086,
      z + 0.083,
      w / count - 0.086,
      h - 0.18,
      0.06,
      i % 3 === 0 ? 0x485d61 : glass
    )
  }
  g.trim(0, y + 0.7 * h, z + 0.132, w, 0.066, 0.063, frame)
  g.trim(0, y - 0.11, z + 0.05, w + 0.19, 0.116, 0.37, fascia)
}

function envelope(g, plan) {
  const { half, front, wall, curve, west, rise, pitch } = plan
  const shell = curve(wall),
    edge = front + 1,
    grade = rise / pitch
  const base = [[-half, front], ...shell, [half, front]]
  g.prism('concrete', base, 0.066, deck - 0.066, white, 'stone', 0xb0a598)
  const pt = ([u, v], h) => [u, h, v]
  const lip = ([u, v]) => [u, deck + (v - edge) * grade + 0.85, v]
  for (let i = 0; i < shell.length - 1; i++) {
    const p = shell[i],
      q = shell[i + 1],
      l = lip(p),
      r = lip(q)
    g.face('concrete', [pt(p, deck), pt(q, deck), r, l], white)
    g.face('solid', [[p[0], deck, edge], pt(p, l[1] - 1.23), pt(q, r[1] - 1.23), [q[0], deck, edge]], 0xa79e93)
    g.beam('metal', l, r, 0.46, 0.18, white)
    g.beam('solid', pt(p, l[1] - 0.56), pt(q, r[1] - 0.56), 0.27, 0.99, 0xe7e4dd)
    span(g, p, q, (w) => {
      const top = Math.min(l[1], r[1])
      g.trim(-w / 2, 0.08, 0.08, 0.32, l[1] - 0.27, 0.45, white)
      const middle = Math.abs(i + 1 - shell.length / 2) <= 0.5
      if (middle || i % 7 === 3) shopfront(g, w - 0.58, 0.14, 0.07, 2.94, i, true)
      else windowBay(g, w - 0.68, 1.11, 0.05, 1.81, i % 5 === 1)
      if (top > 7.94) {
        const entry = west && (i % 5 === 3 || i === 16)
        if (entry) shopfront(g, w - 0.73, 4.45, 0.09, 2.79, i, true)
        else windowBay(g, w - 0.68, 5.22, 0.066, 1.85, i % 6 === 1)
        g.trim(0, 7.35, 0.26, w + 0.14, 0.12, 0.78, 0xc0c7c8)
      }
      if (top > 11.04) windowBay(g, w - 0.42, 8.62, 0.06, 1.93, i % 7 === 4)
      if (top > 12.05) {
        const H = top - 11.42
        g.trim(0, 11.01, 0.04, w - 0.51, H, 0.11, 0xdddcd4)
        for (let j = -2; j <= 2; j++) g.trim((j * w) / 6, 11.01, 0.108, 0.05, H, 0.055, 0xcfcfc9)
      }
      if (west && top > 8) g.trim(0, 7.87, 0.04, w + 0.17, 0.21, 0.47, white)
    })
  }
  for (const s of sides) {
    const p = [s * half, wall(half)],
      t = lip(p)
    const corner = [s * half, deck, edge]
    const face = [corner, t, pt(p, deck)]
    if (s < 0) face.reverse()
    g.face('concrete', face, white)
    g.beam('solid', [s * half, deck + 0.85, edge], t, 0.39, 0.27, white)
    g.trim(s * half, 0.08, p[1], 0.33, t[1] - 0.19, 0.49, white)
    g.frame(s * half, (p[1] + front) / 2, (s * PI) / 2, () => windowBay(g, p[1] - front - 2.09, 1.21, 0.03, 1.51))
  }
  const n = west ? 26 : 16,
    panel = (half * 2) / n
  g.frame(0, front, PI, () => {
    g.trim(0, 0.09, 0, 2 * half, 0.46, 0.27, 0x797a75)
    for (let i = 0; i < n; i++) {
      g.frame((i + 0.5 - n / 2) * panel, 0, 0, () => {
        if (i % 6 === 0 || i === n - 1 || i === n / 2) shopfront(g, panel - 0.61, 0.12, 0.08, 2.86, i)
        else windowBay(g, panel - 0.66, 1.17, 0.064, 1.5, i % 3 === 0)
        g.trim(-panel / 2, 0.08, 0.14, 0.39, deck - 0.08, 0.39, fascia)
        g.trim(0, deck, 0.24, 0.064, 0.94, 0.081, frame)
      })
    }
    g.trim(0, deck - 0.35, 0, 2 * half + 0.67, 0.4, 0.91, white)
    for (const y of [0.47, 0.94]) g.trim(0, deck + y, 0.24, 2 * half, 0.055, 0.064, frame)
  })
}

// Stairs to the arcaded walkway outside the classrooms. The landings follow
// the local tangent so the feet remain on the paved side of the perimeter.
function gallery(g, plan) {
  const { wall, rear, curve } = plan
  const inside = curve(wall),
    outside = curve(rear)
  g.prism(
    'concrete',
    [...outside, ...inside.slice().reverse()],
    galleryLevel - 0.38,
    0.38,
    fascia,
    'paving',
    0xddd4c6
  )
  // Interrupt the toe board at both landings, together with the rail.
  for (const run of [outside.slice(0, 12), outside.slice(12, 21), outside.slice(21)])
    course(g, run, 4.42, 0.27, 0.31, white, false)
  for (let i = 0; i < outside.length - 1; i++) {
    const [x, z] = outside[i]
    if (i % 2 === 0 && Math.abs(x) > 3.5) {
      g.trim(x, 0.08, z - 1.26, 0.52, 4.03, 0.56, 0xccc8bd)
      g.trim(x, 3.66, z - 1.26, 0.81, 0.41, 0.91, white)
    }
    if (i === 11 || i === 20) continue
    span(g, outside[i], outside[i + 1], (w) => {
      for (const y of [4.91, 5.42]) g.trim(0, y, 0, w + 0.096, 0.065, 0.072, frame)
      for (let k = 0; k < 3; k++) g.trim(w * (k / 3 - 0.5), 4.57, 0, 0.065, 0.91, 0.073, frame)
    })
  }
  for (const s of sides) {
    const p = [s * 18, rear(18)],
      q = [s * 30, rear(30)]
    const yaw = Math.atan2(p[1] - q[1], q[0] - p[0])
    g.frame(p[0], p[1], yaw, () => {
      // Overlap the curved upper walk slightly. Keep the underside open
      // by terminating the stairs at the gallery instead of its inner wall.
      g.tread(0, galleryLevel - 0.35, 1.11 * s, 3.2, 0.35, 4.09, white)
      g.guard([-1.61, 0], [-1.61, 3.1 * s], [1.6, 3.1 * s])
      for (const side of sides) {
        const z = s * 1.68 + side * 1.42
        g.guard([1.6, z], [12.8, z])
      }
      for (const y of [4.86, 5.39]) {
        g.trim(0, y, 3.1 * s, 3.32, 0.057, 0.055, frame)
        g.trim(-1.61, y, 1.49 * s, 0.057, 0.057, 3.26, frame)
      }
      for (const a of [-1.6, 0, 1.6]) g.trim(a, 4.43, 3.1 * s, 0.06, 1.01, 0.06, frame)
      for (const k of [0, 1]) {
        const x0 = 1.6 + k * 5.6,
          y0 = galleryLevel - k * 2.18
        for (let j = 0; j < 12; j++) {
          const y = y0 - ((j + 1) * 2.18) / 12
          g.tread(x0 + (j + 0.5) * 0.32, y - 0.37, s * 1.68, 0.32, 0.37, 2.99, 0xd6cfc1)
        }
        const a = x0 + 3.84
        g.tread(a + 0.88, y0 - 2.55, s * 1.68, 1.76, 0.37, 3, white)
        for (const t of sides) {
          const z = s * 1.68 + t * 1.42
          for (const h of [0.41, 0.94]) {
            g.beam('metal', [x0, y0 + h, z], [a, y0 + h - 2.18, z], 0.056, 0.06, frame)
            g.trim(a + 0.88, y0 + h - 2.18, z, 1.77, 0.06, 0.061, frame)
          }
          for (let j = 0; j <= 4; j++)
            g.trim(x0 + j * 0.96, y0 - 0.19 - (j * 2.18) / 4, z, 0.062, 1.15, 0.061, frame)
          g.beam('concrete', [x0, y0 - 0.23, z], [a, y0 - 2.41, z], 0.19, 0.44, white)
          if (k === 0) g.trim(a + 0.93, 0.07, s * 1.68 + 1.31 * t, 0.23, 1.96, 0.33, fascia)
        }
      }
    })
  }
  signMaterial(g.mats, 'sixthTeaching', '第六教学楼', '#f8f4eb', 'Microsoft YaHei, sans-serif', 12)
  g.trim(0, 3.64, 97.24, 7.15, 1.19, 0.41, 0x215963)
  sign(g, 'sixthTeaching', 0, 3.8, 97.46, 5.18, 0.86)
  for (const s of sides) g.unit('illuminated', s * 2.8, 3.98, 93.3, 1.37, 0.1, 0.35, 0xf7eac7)
}

// The risers run level across each row. Their ends shorten as the rear wall
// curves in. Keep the aisles, intermediate walk and tunnel mouths free of seats.
function seating(g, plan) {
  const { half, front, pitch, rise, wall, west } = plan
  const panels = west ? 14 : 8,
    step = (half * 2) / panels,
    edge = front + 1
  const tunnels = west ? [-5, -3, -1, 1, 3, 5] : [-2, 0, 2]
  const walk = west ? 9 : 7
  const end = (v) => half * Math.sqrt(Math.max(0, Math.min(1, (wall(0) - v) / (wall(0) - wall(half)))))
  const color = (u) => {
    const ns = west ? u : -u
    return ns < -half * 0.29 ? 0xd46153 : ns < half * 0.29 ? 0xd8b5bf : 0xe2c0a3
  }
  const rows = Math.floor((wall(0) - edge - 0.38) / pitch)
  for (let j = 0; j < rows; j++) {
    const v = edge + j * pitch,
      h = deck + (j + 1) * rise
    const a = end(v),
      b = end(v + pitch)
    g.face(
      'concrete',
      [
        [-a, h - rise, v],
        [-a, h, v],
        [a, h, v],
        [a, h - rise, v],
      ],
      0xbcb8ab
    )
    g.face(
      'concrete',
      [
        [-a, h, v],
        [-b, h, v + pitch],
        [b, h, v + pitch],
        [a, h, v],
      ],
      0xc9c3b5
    )
    const gap = j === walk || j === walk + 1
    for (let i = -panels / 2; i <= panels / 2; i++) {
      const x = i * step,
        opening = tunnels.includes(i) && j > walk && j <= walk + 5
      if (Math.abs(x) < b - 0.95 && !opening && !gap)
        g.trim(x, h - rise * 0.5, v - 0.2, 1.16, rise * 0.5, 0.41, 0xaba69d)
      if (i === panels / 2 || gap) continue
      const adj = tunnels.includes(i + 1) && j > walk && j <= walk + 5
      let left = Math.max(x + (opening ? 1.87 : 0.67), -b + 0.29),
        right = Math.min(x + step - (adj ? 1.87 : 0.67), b - 0.29)
      if (west && j >= walk - 1 && j <= walk + 4 && (i === -1 || i === 0)) continue
      if (west && Math.abs(i + 0.5) < 1 && j >= rows - 4) {
        if (i === -1) right = -4.59
        else left = 4.59
      }
      const width = right - left
      if (width < 0.68) continue
      const c = color((left + right) / 2),
        n = Math.floor(width / 0.55)
      g.trim((left + right) / 2, h + 0.06, v + pitch * 0.58, width - 0.04, 0.2, 0.4, c)
      for (let k = 0; k < n; k++) {
        const u = left + ((k + 0.5) * width) / n
        g.trim(u, h + 0.21, v + pitch * 0.79, width / n - 0.056, 0.36, 0.11, c)
      }
    }
  }
  for (const i of tunnels) {
    const v = edge + (walk + 1) * pitch
    g.frame(step * i, v, 0, () => {
      const d = 5 * pitch,
        h = deck + rise * (walk + 2)
      g.trim(0, h + rise * 4 - 0.065, d, 3.26, 0.17, 0.35, 0x4b798b)
      for (let j = 0; j < 5; j++) g.trim(0, h - 0.11 + j * rise, (j + 0.5) * pitch, 2.73, 0.14, pitch, 0x423e3c)
      for (const s of sides) {
        g.trim(s * 1.53, h - 0.24, d / 2, 0.27, 2.51, d + 0.19, white)
        g.trim(s * 1.53, h + 2.27, d / 2, 0.32, 0.1, d + 0.22, fascia)
      }
      g.trim(0, h + 2.12, d, 3.15, 0.23, 0.29, white)
    })
  }
  if (!west) return
  const y = deck + rise * (walk + 4),
    v = edge + walk * pitch
  g.trim(0, y - 2.28, v + pitch * 2, 14.86, 2.28, 5 * pitch, 0xcec6b8)
  g.trim(0, y, v + pitch * 1.6, 14.88, 0.144, 4.66, white)
  for (const s of sides) {
    g.trim(s * 4.2, y + 0.14, v + pitch * 2.68, 5.76, 0.56, 1.14, 0xb73632)
    g.trim(s * 7.29, y + 0.14, v + pitch * 1.6, 0.16, 0.72, 4.66, white)
  }
  g.trim(0, y + 0.14, v - 0.81, 14.92, 0.73, 0.21, white)
  // Timing booth at the highest point of the west rim.
  const H = deck + rise * rows
  g.trim(0, H - 1.57, wall(0) - 1.65, 8.56, 4.91, 4.78, white)
  g.trim(0, H + 3.34, wall(0) - 1.65, 8.97, 0.24, 5.14, fascia)
  for (const s of sides)
    g.frame(0, wall(0) - 1.65 + s * 2.39, s === 1 ? 0 : PI, () => {
      for (let i = -1; i <= 1; i++) g.frame(i * 2.48, 0, 0, () => windowBay(g, 1.92, H + 0.87, 0.07, 1.5, i === 0))
    })
}

export function grandstands(g) {
  for (const plan of stands) {
    g.group(plan.west ? '东体育场 · 西看台与第六教学楼' : '东体育场 · 东看台', () =>
      g.frame(0, 0, plan.yaw, () => {
        envelope(g, plan)
        if (plan.west) gallery(g, plan)
        seating(g, plan)
      })
    )
  }
}

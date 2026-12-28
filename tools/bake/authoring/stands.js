import { span } from './fabric.js'
import { PI } from './geometry.js'
import { stands, sixthGallery } from './layout.js'
import { galleryLevel, standFlight } from './stand-plan.js'
import { classroomBay } from './stand-classrooms.js'
import { signMaterial, sign } from './materials.js'
import { shopfront } from './architecture.js'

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
    if (west) classroomBay(g, i, p, q, l, r, deck)
    else g.face('concrete', [pt(p, deck), pt(q, deck), r, l], white)
    g.face('solid', [[p[0], deck, edge], pt(p, l[1] - 1.23), pt(q, r[1] - 1.23), [q[0], deck, edge]], 0xa79e93)
    g.beam('metal', l, r, 0.46, 0.18, white)
    g.beam('solid', pt(p, l[1] - 0.56), pt(q, r[1] - 0.56), 0.27, 0.99, 0xe7e4dd)
    span(g, p, q, (w) => {
      const top = Math.min(l[1], r[1])
      g.trim(-w / 2, 0.08, 0.08, 0.32, west ? 3.99 : l[1] - 0.27, 0.45, white)
      const middle = Math.abs(i + 1 - shell.length / 2) <= 0.5
      if (middle || i % 7 === 3) shopfront(g, w - 0.58, 0.14, 0.07, 2.94, i, true)
      else windowBay(g, w - 0.68, 1.11, 0.05, 1.81, i % 5 === 1)
      if (west) return
      if (top > 7.94) {
        windowBay(g, w - 0.68, 5.22, 0.066, 1.85, i % 6 === 1)
        g.trim(0, 7.35, 0.26, w + 0.14, 0.12, 0.78, 0xc0c7c8)
      }
      if (top > 11.04) windowBay(g, w - 0.42, 8.62, 0.06, 1.93, i % 7 === 4)
      if (top > 12.05) {
        const H = top - 11.42
        g.trim(0, 11.01, 0.04, w - 0.51, H, 0.11, 0xdddcd4)
        for (let j = -2; j <= 2; j++) g.trim((j * w) / 6, 11.01, 0.108, 0.05, H, 0.055, 0xcfcfc9)
      }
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

// Behind the west stand a pair of three-run stairs descends from
// each landing. X is tangent to the gallery, positive Z faces the road.
const baluster = 0xa3a19b,
  rail = 0x686c69
function stairRail(g, x0, x1, high, low, z, middle) {
  const pieces = Math.ceil(Math.abs(x1 - x0) / (middle ? 1.23 : 0.45))
  const line = (h, w, d, c) => g.beam('metal', [x0, high + h, z], [x1, low + h, z], w, d, c)
  line(0.96, 0.076, 0.072, rail)
  if (!middle) {
    line(0.18, 0.082, 0.061, baluster)
    line(-0.22, 0.16, 0.64, 0xdfdbd0)
  }
  for (let i = 0; i <= pieces; i++) {
    const u = i / pieces
    g.trim(x0 + (x1 - x0) * u, high + (low - high) * u - 0.15, z, 0.048, 1.116, 0.054, baluster)
  }
}

function galleryStair(g, { x, z, yaw, half }) {
  const { front, inner, runs, steps, going, pause, rise } = standFlight
  const width = front - inner,
    centre = (front + inner) / 2
  const length = going * steps
  const end = half + runs * length + (runs - 1) * pause
  g.frame(x, z, yaw, () => {
    g.trim(0, galleryLevel - 1.02, front - 0.097, 2 * half + 0.025, 1.11, 0.22, white)
    // A circular blue and white medallion on the projecting fascia.
    for (const [r, d, c] of [
      [0.436, 0.041, 0xf3f1e6],
      [0.31, 0.049, 0x38617b],
    ]) {
      const rim = Array.from({ length: 28 }, (_, i) => [
        r * Math.cos((i * PI) / 14),
        galleryLevel - 0.461 + r * Math.sin((i * PI) / 14),
        front + d,
      ])
      for (let i = 0; i < rim.length; i++)
        g.face('solid', [[0, galleryLevel - 0.461, front + d], rim[i], rim[(i + 1) % rim.length]], c)
    }
    const mark = [
      [-0.26, -0.513],
      [0.02, -0.538],
      [0.25, -0.36],
      [0.1, -0.507],
      [-0.037, -0.609],
      [-0.18, -0.59],
    ].map(([a, b]) => [a, galleryLevel + b, front + 0.062])
    for (const i of [0, 1]) g.face('solid', [mark[i], mark[5 - i], mark[4 - i], mark[i + 1]], white)
    g.guard([-half, front], [half, front])
    stairRail(g, -half, half, galleryLevel, galleryLevel, front, false)
    for (const side of sides) {
      const lip = side * half
      g.trim(lip, galleryLevel - 0.59, inner / 2, 0.18, 0.91, inner + 0.1, white)
      g.trim(lip, galleryLevel + 0.921, inner / 2, 0.074, 0.07, inner + 0.08, rail)
      g.cyl('concrete', side * (half - 0.64), 0.08, 1.72, 0.195, 3.99, fascia, 12)
      for (const v of [inner, centre, front]) g.guard([lip, v], [side * end, v])
      for (let run = 0; run < runs; run++) {
        const start = half + run * (length + pause)
        const top = galleryLevel - run * steps * rise
        const next = top - steps * rise
        for (let k = 0; k < steps; k++) {
          const level = top - (k + 1) * rise
          const a = side * (start + (k + 0.5) * going)
          g.tread(a, level - 0.421, centre, going, 0.421, width, 0xd7cfc0)
          g.trim(a - side * 0.14, level - 0.048, centre, 0.059, 0.053, width - 0.174, 0xa8a399)
        }
        const foot = start + length
        const last = run === runs - 1
        if (!last) {
          g.tread(side * (foot + pause / 2), next - 0.425, centre, pause, 0.425, width, 0xd7cfc0)
          if (run === 0) g.cyl('concrete', side * (foot + pause / 2), 0.08, centre, 0.177, next - 0.49, fascia, 12)
        }
        for (const v of [inner, centre, front]) {
          stairRail(g, side * start, side * foot, top, next, v, v === centre)
          if (!last) stairRail(g, side * foot, side * (foot + pause), next, next, v, v === centre)
        }
      }
    }
  })
}

function gallery(g) {
  const { outside, posts, stairs, deck } = sixthGallery
  g.prism('concrete', deck, galleryLevel - 0.38, 0.38, fascia, 'paving', 0xddd4c6)
  for (const [x, z] of posts) {
    g.trim(x, 0.08, z, 0.52, 4.03, 0.56, 0xccc8bd)
    g.trim(x, 3.66, z, 0.81, 0.41, 0.91, white)
  }
  for (let i = 0; i < outside.length - 1; i++) {
    if (stairs.some((s) => i === s.i - 1 || i === s.i)) continue
    span(g, outside[i], outside[i + 1], (w) => {
      g.trim(0, galleryLevel - 0.84, -0.086, w + 0.079, 1.11, 0.32, white)
      g.trim(0, galleryLevel + 0.235, 0, w + 0.038, 0.085, 0.32, 0xc0bcb6)
      for (const y of [4.91, 5.42]) g.trim(0, y, 0, w + 0.096, 0.055, 0.059, rail)
      for (let k = 0; k < 4; k++) g.trim(w * (k / 4 - 0.5), 4.63, 0, 0.05, 0.81, 0.054, baluster)
    })
  }
  for (const stair of stairs) galleryStair(g, stair)

  signMaterial(g.mats, 'sixthTeaching', '第六教学楼', '#f8f4eb', 'Microsoft YaHei, sans-serif', 12)
  g.trim(0, 3.04, 88.24, 4.16, 0.77, 0.27, 0x215963)
  sign(g, 'sixthTeaching', 0, 3.13, 88.39, 3.41, 0.56)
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
  timingBooth(g, wall(0) - 2.46, deck + rise * rows)
}

// Track-facing windows below a screened service roof. The open top,
// four panels on the back and inclined braces are visible in DJI_0180.
function timingBooth(g, z, h) {
  g.frame(0, z, PI, () => {
    g.trim(0, h - 2.09, 0, 8.58, 3.87, 4.16, white)
    for (const side of sides) {
      g.frame(side * 1.32, 2.08, 0, () => windowBay(g, 2.29, h - 0.441, 0.044, 1.61))
      g.pane(side * 3.31, h - 1.26, 2.124, 0.96, 2.34, 0.113, frame)
      g.unit('pane', side * 3.31, h - 1.21, 2.198, 0.814, 2.19, 0.061, glass)
      g.trim(side * 2.97, h - 0.43, 2.24, 0.064, 0.38, 0.048, 0xeae5db)
      for (const x of [0.61, 4.08]) {
        g.trim(side * x, h + 1.05, 2.28, 0.064, 0.59, 0.42, 0x7b8586)
        g.trim(side * x, h + 0.98, 2.61, 0.27, 0.25, 0.42, fascia)
        g.trim(side * x, h + 1.011, 2.827, 0.187, 0.177, 0.06, frame)
      }
    }
    const base = h + 1.98,
      height = 2.181
    g.trim(0, base - 0.2, 0, 8.87, 0.2, 4.47, fascia)
    g.trim(0, base, -0.06, 7.87, 0.056, 3.68, 0x646e72)
    for (const s of sides) {
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 2.016
        g.trim(x, base, 1.88 * s, 1.963, height, 0.094, 0xe3e1db)
        for (let k = -3; k <= 3; k++) g.trim(x + k * 0.268, base, 1.936 * s, 0.046, height, 0.059, white)
      }
      for (let i = 0; i < 2; i++) g.trim(s * 3.992, base, (i - 0.5) * 1.846, 0.091, height, 1.81, white)
      for (let j = -4; j <= 4; j++) {
        const x = j * 0.97
        g.trim(x, base, s * 1.79, 0.063, height, 0.065, 0x7b8586)
        if (j % 2 === 0)
          g.beam('metal', [x, base, s * 0.56], [x, base + height - 0.096, s * 1.79], 0.069, 0.078, 0x7b8586)
      }
      g.trim(0, base + height - 0.047, s * 1.887, 8.086, 0.067, 0.13, white)
    }
    for (let j = -2; j <= 2; j++) g.trim(j * 1.93, base + 0.094, 0, 0.11, 0.112, 3.68, 0x7b8586)
  })
}

export function grandstands(g) {
  for (const plan of stands) {
    g.group(plan.west ? '东体育场 · 西看台与第六教学楼' : '东体育场 · 东看台', () =>
      g.frame(0, 0, plan.yaw, () => {
        envelope(g, plan)
        if (plan.west) gallery(g)
        seating(g, plan)
      })
    )
  }
}

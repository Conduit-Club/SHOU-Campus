import { PI, rng, sin, cos, spaced, offset } from './geometry.js'
import { shape } from './fabric.js'
import { course } from './architecture.js'
import { sides } from './details.js'
import { clippedHedge } from './hedges.js'
import { innerB, foodStrips, foodKerb } from './food-b-plan.js'
const coping = 0x998f86

// The slats run across two longitudinal beams. Only a few woody vines
// remain visible in the March footage, leaving most of the grid open.
function trellis(g, x0, z0, half) {
  const timber = 0x70513a
  g.frame(x0, z0, 0, () => {
    for (const z of [-2.42, 0, 2.42]) {
      if (z)
        for (const x of [-half, 0, half]) {
          g.trim(x, 0.076, z, 0.18, 2.89, 0.18, timber)
          g.trim(x, 0.078, z, 0.35, 0.29, 0.35, coping)
          for (const s of sides)
            if (Math.abs(x + 0.72 * s) <= half)
              g.beam('solid', [x, 2.37, z], [x + 0.61 * s, 2.92, z], 0.089, 0.128, timber)
        }
      g.trim(0, 2.86, z, 2 * half + 0.87, 0.23, 0.16, timber)
    }
    for (const x of [-half, 0, half]) g.trim(x, 2.68, 0, 0.18, 0.212, 5.36, timber)
    for (let j = -12; j <= 12; j++) g.trim((j * (half + 0.39)) / 12, 3.086, 0, 0.098, 0.14, 5.509, 0x946b49)
    const rand = rng(394)
    for (const u of [-half, 0, half]) {
      let p = [u, 0.14, -2.58]
      for (let k = 1; k <= 7; k++) {
        const q = [u + 0.132 * sin(k * 1.62), k * 0.47, -2.47 + 0.129 * cos(k * 1.62)]
        g.beam('solid', p, q, 0.074, 0.063, 0x5e4b39)
        p = q
      }
      for (const s of sides) {
        let q = p
        for (let j = 0; j < 6; j++) {
          const next = [q[0] + s * 0.78 * (rand() - 0.44), 3.265 + rand() * 0.11, q[2] + 0.42 + 0.36 * rand()]
          g.beam('solid', q, next, 0.051, 0.063, 0x5d4932)
          g.beam(
            'solid',
            next,
            [next[0] + 0.62 * s, next[1] + 0.14 * rand(), next[2] - 0.11],
            0.029,
            0.034,
            0x64462b
          )
          q = next
        }
      }
    }
  })
}

// The small roof on the south side remains above the curved flagstones
// in both overhead passes. Keep two opposite sides open for walking.
function shelter(g) {
  g.frame(-78.31, -137.13, 0, () => {
    const ring = (r) => Array.from({ length: 6 }, (_, i) => [cos((i * PI) / 3) * r, -sin((i * PI) / 3) * r])
    const eave = ring(1.93)
    const posts = ring(1.665)
    const centre = [0, 3.481, 0]
    g.surface('stone', ring(1.96), 0.091, 0xb4a595)
    g.surface('pavers', ring(1.71), 0.096, 0xbfaf9a)
    for (let i = 0; i < 6; i++) {
      const [u, v] = posts[i],
        [a, b] = posts[(i + 1) % 6]
      g.trim(u, 0.084, v, 0.152, 2.451, 0.152, 0x634435)
      g.trim(u, 0.089, v, 0.251, 0.293, 0.251, 0x96877a)
      g.beam('solid', [u, 2.391, v], [a, 2.391, b], 0.158, 0.163, 0x7e5037)
      const p = [eave[i][0], 2.553, eave[i][1]],
        q = [eave[(i + 1) % 6][0], 2.553, eave[(i + 1) % 6][1]]
      g.face('roof', [p, q, centre], i % 2 ? 0x85473e : 0x8c493b)
      g.face('solid', [q, p, centre], 0x734333)
      g.beam('solid', p, q, 0.127, 0.149, 0x774136)
      g.beam('metal', p, centre, 0.089, 0.088, 0x8d5c4e)
      if (i % 3 === 1) continue
      const x = (a + u) / 2,
        z = (b + v) / 2
      const yaw = Math.atan2(v - b, a - u)
      g.frame(x * 0.938, z * 0.938, yaw, () => {
        for (const s of sides) g.trim(0.46 * s, 0.09, 0, 0.127, 0.413, 0.338, 0x624932)
        for (const t of [-1, 0, 1]) g.trim(0, 0.501, t * 0.157, 1.438, 0.075, 0.139, 0x885e43)
        g.gateBlock(0, 0, 1.467, 0.435)
      })
    }
    g.cyl('metal', 0, 3.451, 0, 0.137, 0.094, darkRed, 8)
  })
}
const darkRed = 0x764138

function bed(g, ring) {
  g.prism('stone', ring, 0.056, 0.14, coping, 'garden', 0x779746)
  course(g, ring, 0.116, 0.099, 0.136, 0xb1a796)
  g.blockArea(ring)
}

function windingWalk(g) {
  const path = [
    [-95.31, -135.317],
    [-90.724, -135.317],
    [-88.81, -135.441],
    [-87.24, -135.772],
    [-86.089, -136.345],
    [-85.04, -137.125],
    [-83.811, -138.647],
    [-82.649, -139.379],
    [-81.636, -139.675],
    [-80.627, -139.749],
    [-78.31, -139.749],
  ]
  // Share the two mitres with the garden edge. The transverse dark
  // joints stop short of the continuous pale border on each side.
  bed(g, [
    ...offset(path, -0.981).slice(0, -1),
    [-80.243, -141.09],
    [-80.619, -142.267],
    [-87.446, -142.267],
    [-88.339, -145.13],
    [-95.31, -145.13],
  ])
  bed(g, [
    ...offset(path, 0.981).slice(0, -1),
    [-80.585, -133.883],
    [-89.21, -133.883],
    [-90.176, -133.976],
    [-95.31, -133.976],
  ])
  g.strip('stone', path, 1.971, 0.088, 0xc3b9a9)
  spaced(path, 0.608, ([x, z], yaw) => g.surface('pavers', shape(x, z, 1.474, 0.393, yaw), 0.093, 0x8a837b), 0.282)
  bed(g, [
    [-90.71, -131.628],
    [-80.956, -131.628],
    [-80.589, -132.86],
    [-90.71, -132.86],
  ])
  bed(g, shape(-74.951, -137.219, 1.663, 8.034))
}

function court(g) {
  g.surface('paving', innerB, 0.083, 0xc1b3a2)
  trellis(g, -88.93, -151.42, 4.821)
  trellis(g, -80.873, -145.896, 5.01)
  bed(g, [
    [-83.08, -153.804],
    [-83.08, -148.978],
    [-74.353, -148.978],
    [-74.353, -153.804],
  ])
  bed(g, shape(-96.476, -151.361, 1.35, 4.361))
  for (const x of [-93.78, -88.93, -84.109]) g.surface('pavers', shape(x, -151.42, 0.229, 5.38), 0.09, 0x998776)
  for (const x of [-85.883, -80.873, -75.863]) g.surface('pavers', shape(x, -145.896, 0.229, 5.38), 0.09, 0x998776)
  windingWalk(g)
  shelter(g)
}

function kerbParking(g) {
  for (const [start, n, pitch, cross] of foodStrips) {
    const end = start + n * pitch
    const p = (x, d) => [x, foodKerb(x, d)]
    const paint = (a, b) => g.line('stone', a, b, 0.076, 0.009, 0.098, cross ? 0xf4dda6 : 0xe4dec6)
    g.surface(
      cross ? 'paving' : 'asphalt',
      [p(start - 0.17, -0.209), p(start - 0.17, 2.768), p(end + 0.17, 2.768), p(end + 0.17, -0.209)],
      cross ? 0.074 : 0.069,
      cross ? 0x92b7c6 : 0x9a9a92
    )
    paint(p(start, 0.18), p(end, 0.18))
    paint(p(start, 2.55), p(end, 2.55))
    for (let i = 0; i <= n; i++) {
      const x = start + i * pitch
      paint(p(x, 0.18), p(x, 2.55))
      if (cross && i < n) {
        paint(p(x, 0.18), p(x + pitch, 2.55))
        paint(p(x, 2.55), p(x + pitch, 0.18))
      }
    }
  }
}
export function foodBGarden(g) {
  kerbParking(g)
  court(g)
  for (const [start, end] of [
    [-170.81, -151.89],
    [-133.462, -114.291],
  ]) {
    const band = (x) => [
      [x, start],
      [x, end],
    ]
    clippedHedge(g, band(-117.49), 1.654, 0.929, 0x6f3630)
    clippedHedge(g, band(-119.264), 1.904, 0.791, 0x849a38)
  }
  clippedHedge(
    g,
    [
      [-59.056, -164.629],
      [-59.736, -168.844],
      [-62.472, -172.237],
      [-72.59, -172.386],
    ],
    1.487,
    0.911,
    0x7d4536
  )
  clippedHedge(
    g,
    [
      [-58.139, -164.695],
      [-58.613, -168.43],
      [-60.322, -171.46],
      [-62.52, -173.565],
      [-72.486, -173.634],
    ],
    1.124,
    0.738,
    0x768d36
  )
  g.surface('paving', shape(-54.082, -149.68, 10.628, 9.503), 0.073, 0xadbfc7)
  for (const z of [-147.842, -136.421]) g.surface('stone', shape(-125.281, z, 19.666, 0.182), 0.076, 0xc1b7a4)
}

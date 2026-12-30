import { PI, TAU, arc, loop } from './geometry.js'
import { Kit, shape } from './fabric.js'
import { athletics, trackEdge, poolHouse, stands, eastFlag, westFlag, westPool, trackAnnex } from './layout.js'
import { signMaterial } from './materials.js'
import { gymnasium } from './gym.js'
import { hip, nationalFlag } from './details.js'
import { grandstands } from './stands.js'
import { fieldRim } from './stand-west-plan.js'
import { installSeats } from './stand-seating.js'

const sides = [-1, 1],
  ivory = 0xf0eee0,
  alum = 0xb8bcc1
function rect(g, x, z, w, d, y, c, m = 'paint') {
  g.surface(m, shape(x, z, w, d), y, c)
}
function stripe(g, p, w = 0.14, y = 0.119, c = ivory) {
  g.strip('paint', p, w, y, c)
}
function perimeter(g, x, z, w, d, h = 0.13, y = 0.12) {
  stripe(g, loop(shape(x, z, w, d)), h, y)
}
function flood(g, x, z, a, h = 22) {
  g.frame(x, z, a, () => {
    g.cyl('metal', 0, 0.04, 0, 0.37, h, 0x837e76, 10, 0.16)
    g.trim(0, h, 0, 3.7, 1.93, 0.34, 0x545359)
    for (let i = -2; i <= 2; i++)
      for (let j = 0; j < 3; j++)
        g.unit('illuminated', i * 0.73, h + 0.09 + j * 0.6, 0.23, 0.58, 0.46, 0.29, 0xe7e0c9)
  })
}
// The sprint starts on the north extension. Eight lanes follow the
// curve. Two more stay straight alongside the west stand (DJI_0180).
function sprintMarkings(g) {
  const { radius: r, straightHalf: finish, lane: w, lanes, eastSprint } = athletics
  const count = eastSprint.lanes,
    start = finish - 110,
    width = w * count,
    centre = -r - width / 2
  for (const z of [start, finish - 100, finish]) rect(g, centre, z, width, 0.075, 0.109, ivory)
  for (let i = 0; i <= count; i++) {
    const x = -r - w * i
    if (i < lanes) {
      rect(g, x, start + 4.96, 0.052, 9.92, 0.102, 0xe8cec3)
      for (let j = 0; j < 20; j++) rect(g, x, finish - 99.79 + j * 0.778, 0.049, 0.398, 0.103, 0xe8cec3)
    } else {
      const end = i === lanes ? -finish : finish
      rect(g, x, (start + end) / 2, 0.058, end - start, 0.102, 0xe8cec3)
    }
  }
  // Keep the numeral for lane one outside the last painted arc.
  // The two copies share one small strip of glyphs, including the
  // separate 1 and 0 in the narrower lettering on the outermost lane.
  const digits = '1234567890',
    size = 72,
    atlasWidth = digits.length * size + 16
  signMaterial(g.mats, 'sprintDigits', digits, '#ecdcd2', 'Arial, sans-serif', 0, 'bold', size)
  function digit(i, x, z, half) {
    const left = (8 + (i - 1) * size) / atlasWidth,
      right = left + size / atlasWidth
    g.face(
      'sprintDigits',
      [
        [x + half, 0.113, z - 0.562],
        [x - half, 0.113, z - 0.562],
        [x - half, 0.113, z + 0.562],
        [x + half, 0.113, z + 0.562],
      ],
      0xffffff,
      [left, 0, right, 0, right, 1, left, 1]
    )
  }
  for (let i = 1; i <= count; i++) {
    const x = -r - w * (i - 0.5)
    rect(g, x, finish - 1.13, 0.947, 0.056, 0.109, ivory)
    for (const z of [start - 3.29, finish - 0.564]) {
      if (i === 10) {
        digit(1, x + 0.209, z, 0.328)
        digit(10, x - 0.197, z, 0.328)
      } else digit(i, x, z, 0.54)
    }
  }
}

// Taper the four corners of the grass. The margin around the pitch
// narrows where the arcs begin and a rectangular patch hides lane one.
function pitchTurf(g, r, L) {
  const width = (z) => Math.min(35.25, Math.sqrt((r - 0.12) ** 2 - Math.max(0, z - L) ** 2))
  const right = [50.5, 51.5, 52.5, 53, 53.5, 54].map((z) => [width(z), z])
  const end = [...right, ...right.toReversed().map(([x, z]) => [-x, z])]
  g.surface('turf', [...end, ...end.map(([x, z]) => [-x, -z])], 0.099, 0x788a45)
  for (let j = -9; j <= 9; j++) rect(g, 0, j * 5.54, 68.6, 5.54, 0.109, j % 2 ? 0x758e43 : 0x8ea54d, 'turf')
}

// The two white fittings have short arms facing the field, one at
// either end of the sprint. There are no high light arrays in the views.
function trackPosts(g) {
  for (const [x, z, s] of [
    [-49.35, -73.09, 1],
    [-47.72, 74.61, -1],
  ]) {
    g.cyl('metal', x, 0, z, 0.12, 5.27, 0xd9ddd5, 8, 0.059)
    g.trim(x, 0.01, z, 0.36, 0.19, 0.36, 0x94958c)
    g.trim(x, 3.27, z + 0.067 * s, 0.162, 0.431, 0.17, 0x757a78)
    g.trim(x, 5.15, z + 0.369 * s, 0.071, 0.074, 0.79, ivory)
    for (const i of sides) g.trim(x + 0.119 * i, 5.08, z + 0.761 * s, 0.105, 0.135, 0.36, ivory, i * 0.3)
  }
}

function track(g, east) {
  const { radius: r, straightHalf: L, lane: w, lanes } = athletics
  const oval = (r) => [...arc(0, L, r, -PI / 2, PI / 2, 52), ...arc(0, -L, r, PI / 2, PI * 1.5, 52)]
  const outside = oval(trackEdge)
  g.surface('paint', outside, 0.078, 0x9f4637)
  g.surface('paint', oval(r), 0.084, east ? 0x9d4138 : 0xad5044)
  {
    const { start, end } = east ? athletics.eastSprint : athletics.sprint
    const x = -r - (w * lanes) / 2
    if (east) {
      const front = stands[0].front,
        inner = -r + athletics.runoff
      g.surface(
        'paint',
        [
          [-front, start],
          [-front, fieldRim[0][0]],
          ...fieldRim.map(([u, v]) => [-v, u]),
          [-front, fieldRim.at(-1)[0]],
          [-front, end],
          [inner, end],
          [inner, start],
        ],
        0.085,
        0xab483b
      )
      sprintMarkings(g)
    } else {
      rect(g, x, (start + end) / 2, lanes * w + 2 * athletics.runoff, end - start, 0.085, 0xab483b)
      for (let i = 0; i <= lanes; i++) {
        for (const [a, b] of [
          [start + 1, -L],
          [L, end - 1],
        ]) {
          rect(g, -r - i * w, (a + b) / 2, 0.075, b - a, 0.104, 0xf2dcc9)
        }
      }
      for (const z of [-55, 45]) rect(g, x, z, w * lanes, 0.136, 0.107, ivory)
    }
  }
  if (east) {
    const { half, front } = stands[1]
    rect(g, (front + 46) / 2, 0, front - 46, 2 * half, 0.086, 0xa1483f)
    for (const s of sides) {
      rect(g, 50.24, 35 * s, 3.87, 7.16, 0.095, 0xd2b28a)
      for (const d of [20.43, 22.43, 29.43]) rect(g, 50.24, d * s, 1.56, 0.193, 0.102, ivory)
    }
    for (const x of [49.44, 51.04]) rect(g, x, 0, 0.079, 63, 0.092, 0xe8ccc1)
  }
  for (let i = 0; i < lanes; i++) {
    const radius = r + (i + 0.5) * w
    g.strip('paint', oval(radius), w, 0.087, i % 2 ? 0xbc5746 : 0xb75040, true)
  }
  for (let i = 0; i <= lanes; i++) g.strip('paint', oval(r + w * i), 0.085, 0.097, 0xf1d9c4, true)
  for (let s of sides) {
    if (!east || s > 0) for (let z of [-41, 41]) rect(g, (r + 4 * w) * s, z, 8 * w, 0.096, 0.102, ivory)
    // At the west straight the lanes turn south, at the east straight
    // north. Each stagger starts at its own tangent point. Rotating the
    // marks about a shared centre sends half of them into the football field.
    for (let k = 1; k < lanes; k++) {
      const inner = r + w * k
      const excess = (PI * (k * w - 0.1)) / (inner + 0.2)
      for (const a of s > 0 ? [excess, 2 * excess] : [excess]) {
        const radial = (d) => [-s * d * Math.cos(a), s * (L + d * Math.sin(a))]
        stripe(g, [radial(inner), radial(inner + w)], 0.068, 0.115)
      }
    }
    if (east) {
      // Two pale fan-shaped sectors and a narrow central runway.
      // The curved edges face the centre of the pitch.
      const edge = [
        [4.93, 18.26],
        [5.15, 21.39],
        [5.73, 24.31],
        [6.88, 27.24],
        [8.91, 30.18],
        [23.21, 19.77],
        [22.1, 18.26],
      ].map(([x, z]) => [x * s, L + z])
      g.surface('concrete', edge, 0.094, 0xbca992)
      stripe(g, loop(edge), 0.054, 0.107, 0xc3b9a8)
      const line = [
        [s * 2, 54.27],
        [s * 2, 76.92],
      ]
      stripe(g, line, 0.057, 0.108, 0xe3cabe)
      rect(g, s * 23.73, 61.38, 0.26, 1.03, 0.105, ivory)
    } else if (s < 0) {
      for (const x of [-21, 21]) rect(g, x, -60, 8, 3.1, 0.095, 0xd5b894)
    } else {
      g.surface(
        'paint',
        [
          [3, 60],
          [21, 64.5],
          [2, 70],
          [-1, 67],
        ],
        0.095,
        0x989085
      )
    }
  }
  pitchTurf(g, r, L)
  perimeter(g, 0, 0, 68, 105, 0.15, 0.122)
  if (east) stripe(g, arc(0, 63.04, 8.12, PI - 0.334, PI + 0.334, 12), 0.065, 0.108, 0xe3cabe)
  rect(g, 0, 0, 68, 0.15, 0.122, ivory)
  stripe(g, arc(0, 0, 9.15, 0, TAU, 52), 0.15, 0.123)
  for (let s of sides) {
    perimeter(g, 0, s * 44.25, 40.3, 16.5)
    perimeter(g, 0, s * 49.75, 18.3, 5.5)
    stripe(g, arc(0, s * 41.5, 9.15, s > 0 ? 2.2 : -0.94, s > 0 ? 4.08 : 0.94, 22), 0.15, 0.122)
    g.cyl('paint', 0, 0.12, s * 41.5, 0.17, 0.02, ivory, 10)
    for (let t of sides) {
      g.trim(t * 3.66, 0.12, s * 52.5, 0.108, 2.44, 0.109, ivory)
      g.trim(t * 3.66, 0.12, s * 53.59, 0.08, 0.082, 2.17, ivory)
      g.beam('metal', [t * 3.66, 2.55, s * 52.5], [t * 3.66, 0.13, s * 54.68], 0.06, 0.06, ivory)
    }
    // The open mouth of the goal faces the pitch. Keep the back net
    // and side braces solid at walking height on both fields.
    for (const t of sides) g.guard([t * 3.66, 52.5 * s], [t * 3.66, 54.68 * s])
    g.blockArea([
      [-3.66, 53.59 * s],
      [3.66, 53.59 * s],
      [3.66, 54.68 * s],
      [-3.66, 54.68 * s],
    ])
    for (let i = -9; i <= 9; i++)
      g.beam('solid', [i * 0.4, 2.53, 52.5 * s], [i * 0.4, 0.12, 54.63 * s], 0.018, 0.018, ivory)
    for (let j = 1; j <= 8; j++)
      g.box('solid', 0, 2.53 - (2.41 * j) / 8, s * (52.5 + (2.13 * j) / 8), 7.22, 0.013, 0.013, ivory)
    g.trim(0, 2.51, s * 52.5, 7.45, 0.12, 0.117, ivory)
    if (!east)
      for (const j of sides) {
        if (s < 0) flood(g, -50.16, j * 63.5, PI / 2, 21)
        else flood(g, s * 38, 75 * j, (-s * PI) / 2, 24)
      }
  }
  if (east) {
    trackPosts(g)
    flagPlatform(g)
    // Both end stairs meet a single, straight edge of red rubber.
    // Carry it past the numerals and all the way to the gate post.
    for (const s of sides) rect(g, -47.28, s * 68.76, 23.86, 7.65, 0.083, 0xa9473b)
  } else westPerimeter(g, outside)
}
// The elevated red plinth has a short central stair on its south face.
// The handrails wrap behind the poles, leaving the front unobstructed.
function flagPlatform(g) {
  const { z, width, depth, poles } = eastFlag
  const top = 1.27,
    side = width / 2,
    front = depth / 2,
    edge = 1.09,
    rise = 0.149,
    going = 0.343
  const rose = 0xad6255,
    steel = 0xb7bbbc
  g.group('东体育场 · 升旗台', () =>
    g.frame(0, z - athletics.east[1], 0, () => {
      g.tread(0, 0, 0, width, top, depth, rose, 'stone')
      g.trim(0, top - 0.106, 0, width + 0.084, 0.103, depth + 0.084, 0xcf8a79)
      g.trim(0, 0.08, 0, width + 0.112, 0.113, depth + 0.112, 0x844940)
      for (let i = 1; i <= 7; i++) {
        const h = top - rise * i,
          v = front + (i - 0.5) * going
        g.tread(0, 0, v, 2 * edge, h, going, rose, 'stone')
        g.trim(0, h - 0.044, v + going / 2, 2 * edge, 0.043, 0.024, 0xd6927a)
      }
      g.guard([edge, front], [side, front], [side, -front], [-side, -front], [-side, front], [-edge, front])
      g.guard([-side, poles], [side, poles])
      for (const s of sides) {
        g.guard([s * edge, front], [s * edge, front + going * 5.8])
        for (let i = 0; i < 4; i++)
          g.trim(s * (side - 0.095), top, (i / 1.5 - 1) * (front - 0.095), 0.055, 0.946, 0.055, steel)
        for (let i = 0; i < 2; i++) g.trim(s * (i + 0.5) * 1.24, top, -front + 0.095, 0.055, 0.946, 0.055, steel)
      }
      for (const y of [0.32, 0.65, 0.93]) {
        for (const s of sides) g.trim(s * (side - 0.095), top + y, 0, 0.057, 0.048, depth - 0.13, steel)
        g.trim(0, top + y, 0.095 - front, width - 0.14, 0.048, 0.057, steel)
      }
      for (const i of [-1, 0, 1]) {
        const x = 2.04 * i,
          high = i ? 16.43 : 17.62
        g.cyl('metal', x, top, poles, 0.24, 0.148, 0x797d7e, 10)
        g.cyl('metal', x, top + 0.145, poles, 0.133, high - top - 0.145, 0xd2d6d4, 10, 0.056)
        g.cyl('metal', x, high, poles, 0.098, 0.177, 0xdbbc80, 10)
      }
      nationalFlag(g, 17.39, poles, 1.01)
    })
  )
}

function westPerimeter(g, outside) {
  const { straightHalf: L } = athletics
  const half = westFlag.width / 2
  const front = westFlag.z - athletics.west[1] + westFlag.depth / 2
  // Cut both ends on the actual chords of the rubber run-off. An
  // independently tessellated arc leaves a thin green crescent.
  const bend = outside.filter(([, z]) => z < -L)
  const first = bend.findIndex(([x]) => x < half)
  const [x0, z0] = bend[first - 1],
    [x1, z1] = bend[first]
  const join = z0 + ((z1 - z0) * (half - x0)) / (x1 - x0)
  g.surface(
    'paving',
    [[-half, front], [half, front], [half, join], ...bend.slice(first, -first), [-half, join]],
    0.085,
    0xb8b3a7
  )
  g.group('西体育场 · 升旗台', () =>
    g.frame(0, westFlag.z - athletics.west[1], 0, () => {
      g.surface('paving', shape(0, 0, westFlag.width, westFlag.depth), 0.09, 0xc2bbb0)
      for (let k = 0; k < 4; k++) {
        g.tread(
          0,
          0.09 + k * 0.145,
          0.5 - k * 0.16,
          9.6 - k * 0.48,
          0.15,
          4.5 - k * 0.32,
          k === 3 ? 0xe1dacf : 0xb7aea2,
          'stone'
        )
      }
      g.box('stone', 0, 0.67, -0.4, 5.8, 0.26, 1.16, 0x8b8076)
      g.gateBlock(0, -0.4, 5.8, 1.16)
      for (const s of [-1, 0, 1]) {
        const h = s ? 12.1 : 13.4
        g.cyl('metal', s * 2.2, 0.93, -0.4, 0.145, h, 0xd4d6d5, 10, 0.061)
        g.cyl('metal', s * 2.2, 0.93 + h, -0.4, 0.103, 0.15, 0xc7b48c, 10)
      }
      nationalFlag(g, 14.14, -0.4)
    })
  )
}

function outdoorPool(g) {
  const { x, z, w, d } = poolHouse
  g.group('西体育场 · 泳池配套用房', () =>
    g.frame(x, z, 0, () => {
      g.box('concrete', 0, 0.07, 0, w, 3.61, d, 0xf5eee4)
      g.trim(0, 0.07, 0, w + 0.2, 0.45, d + 0.12, 0x819394)
      g.trim(0, 3.62, 0, w + 0.95, 0.32, d + 0.85, 0xe8e2d8)
      hip(g, 0, 0, w + 1.14, d + 1.14, 3.94, 1.94, w - d, 0.25, 0x434650)
      for (const s of sides)
        g.frame(0, (s * d) / 2, s < 0 ? PI : 0, () => {
          for (let j = -4; j <= 4; j++) {
            const high = j % 2 === 0
            const x = j * 3.39
            const y = j === 4 ? 0.1 : high ? 2.26 : 1.26
            g.pane(x, y, 0.08, high ? 1.44 : 2.02, 2.92 - y, 0.15, 0x4a656a)
            g.trim(x, y, 0.17, 0.068, 2.93 - y, 0.051, alum)
            g.trim(x, y - 0.081, 0.12, high ? 1.58 : 2.17, 0.089, 0.28, ivory)
          }
        })
    })
  )
  g.group('西体育场 · 露天泳池', () =>
    g.frame(westPool.x, westPool.z, 0, () => {
      const { w, d, basin, length } = westPool
      rect(g, 0, 0, w - 0.2, d - 0.2, 0.086, 0xbbb7b1, 'paving')
      g.trim(0, 0.085, 0, basin + 1.36, 0.128, length + 1.5, 0xe1e3db)
      rect(g, 0, 0, basin, length, 0.217, 0x4796ad, 'skylight')
      // Eight 2.5 m lanes with a buffer strip on either side.
      const pitch = 2.5
      for (let i = 0; i < 8; i++) {
        const x = (i - 3.5) * pitch
        rect(g, x, 0, 0.21, length - 4, 0.226, 0x286a87)
        for (const s of sides) rect(g, x, (length / 2 - 2) * s, 1.16, 0.22, 0.227, 0x286a87)
        g.trim(x, 0.2, -length / 2 - 0.36, 0.56, 0.42, 0.56, ivory)
        g.trim(x, 0.62, -length / 2 - 0.36, 0.72, 0.086, 0.75, 0x5388ae)
        if (!i) continue
        const u = x - pitch / 2
        g.trim(u, 0.22, 0, 0.1, 0.108, length, 0xf1f0e4)
        for (const s of sides) g.trim(u, 0.217, s * (length / 2 - 2.55), 0.141, 0.14, 5.06, 0xd75740)
        for (let j = -9; j <= 9; j++) g.trim(u, 0.22, j * 2.08, 0.13, 0.13, 1, 0x3b6591)
      }
      for (const s of sides) {
        g.trim(s * (basin / 2 + 0.44), 0.212, 0, 0.19, 0.019, length, 0x9eabab)
        for (const t of sides) {
          for (const k of sides) {
            const z = t * (length / 2 - 3.12) + k * 0.33
            const bar = arc(0, 0.63, 0.41, -PI / 2, PI / 2, 10).map(([x, y]) => [s * (basin / 2 + 0.18 + x), y, z])
            for (let j = 1; j < bar.length; j++) g.beam('metal', bar[j - 1], bar[j], 0.054, 0.054, alum)
            for (const [x, y] of [bar[0], bar.at(-1)]) g.cyl('metal', x, 0.21, z, 0.032, y - 0.21, alum, 8)
          }
        }
      }
    })
  )
}
function southAnnex(g) {
  const { x, z, w, d, h, opening } = trackAnnex
  // The roof, long windows and recessed opening survive in the MC
  // cross-section. No unit name is legible from the aerial view.
  const wall = 0xb2c5c9,
    eaves = 4.43,
    end = d / 2
  g.group('西体育场 · 西南侧用房', () => {
    rect(g, -341.47, 410.7, 32.06, 25.86, 0.075, 0x809956, 'turf')
    rect(g, -341.47, 410.51, 32.12, 2.35, 0.08, 0xc1b099, 'paving')
    rect(g, -347.18, 410.7, 2.11, 26, 0.081, 0xc1b099, 'paving')
    // The brown apron continues south in a triangle all the way
    // to the riverside path, ending at the dragon boat shelter.
    g.surface(
      'paving',
      [
        [-358.575, 423.63],
        [-324.085, 423.63],
        [-324.085, 486.93],
        [-326.458, 484.783],
        [-358.575, 452.0724],
      ],
      0.076,
      0xa28368
    )
    for (let j = -2; j < 63; j++) rect(g, -341.33, 424.84 + j * 0.43, 34.48, 0.032, 0.079, 0x715945)
    g.frame(x, z, 0, () => {
      g.box('stone', 0, 0.08, -end + 0.13, w, eaves, 0.26, wall)
      g.box('stone', 0, 0.08, end - 6.11, opening, eaves, 0.22, 0x495659)
      g.trim(0, 0.087, 0, w, 0.09, d, 0x706e66)
      for (const s of sides) {
        const side = (w - opening) / 2
        g.box('stone', (s * (w - side)) / 2, 0.08, end - 3, side, eaves, 6, wall)
        g.box('stone', s * (w / 2 - 0.13), 0.08, 0, 0.26, eaves, d, wall)
        g.trim((s * w) / 2, 0.08, 0, 0.31, 0.55, d, 0x677576)
        for (let j = 0; j < 6; j++) {
          const u = ((j - 2.5) * d) / 6
          g.pane(s * (w / 2 + 0.026), 1.16, u, 0.091, 2.1, 2.81, 0x3e565e)
          for (const v of [-1, 0, 1]) g.trim(s * (w / 2 + 0.089), 1.13, u + 1.36 * v, 0.069, 2.18, 0.076, ivory)
          g.trim(s * (w / 2 + 0.091), 2.76, u, 0.068, 0.082, 2.81, ivory)
          g.trim(s * (w / 2 + 0.092), 1.07, u, 0.19, 0.105, 2.97, 0xd1d1ca)
          g.trim((s * w) / 2, 0.078, u - d / 12, 0.33, eaves, 0.2, ivory)
        }
        for (let k = 0; k <= 6; k++) {
          const u = (s * (w / 2 + 0.45) * k) / 6
          g.trim(u, h - 0.062 - ((h - eaves) * k) / 6, 0, 0.055, 0.071, d + 1.02, 0xa5bebf)
        }
        const a = [0, h, -end - 0.51],
          b = [s * (w / 2 + 0.47), eaves, -end - 0.51]
        const c = [b[0], eaves, end + 0.51],
          f = [0, h, end + 0.51]
        g.face('roof', s < 0 ? [a, b, c, f] : [f, c, b, a], 0x9cb9ba)
        g.face(
          'stone',
          [
            [-w / 2, eaves - 0.01, s * end],
            [w / 2, eaves - 0.01, s * end],
            [0, h - 0.036, s * end],
          ],
          ivory
        )
        g.trim(s * (w / 2 + 0.4), eaves - 0.21, 0, 0.2, 0.24, d + 1.1, ivory)
        g.trim(s * (opening / 2 + 0.08), 0.12, end, 0.28, eaves, 0.28, ivory)
        g.trim(s * 3.8, 0.1, end - 3, 0.91, 2.79, 5.75, 0x675a46)
        for (let j = 0; j < 4; j++) g.trim(s * 3.8, 0.37 + j * 0.82, end - 3, 1.01, 0.09, 5.95, 0x9d8765)
      }
      g.trim(0, h - 0.061, 0, 0.27, 0.115, d + 1.11, 0xe1e2d9)
      g.trim(0, 3.54, end, opening, 0.9, 0.28, ivory)
      for (let j = 0; j < 6; j++) g.trim(0, 3.62 + 0.119 * j, end + 0.16, opening - 0.24, 0.04, 0.09, 0x7c8f91)
    })
  })
}
function court(g, Tennis) {
  const d = Tennis ? 23.77 : 28,
    w = Tennis ? 10.97 : 15
  rect(g, 0, 0, w, d, 0.091, Tennis ? 0x568792 : 0x609681)
  perimeter(g, 0, 0, w, d, 0.083)
  rect(g, 0, 0, w, 0.088, 0.122, ivory)
  if (Tennis) {
    perimeter(g, 0, 0, 8.23, d, 0.079)
    perimeter(g, 0, 0, 8.23, 12.8, 0.081)
    rect(g, 0, 0, 0.078, 12.8, 0.127, ivory)
    for (const s of sides) g.trim(s * 5.89, 0, 0, 0.075, 1.13, 0.08, 0x474e4c)
    g.trim(0, 1, 0, 11.8, 0.057, 0.067, ivory)
    for (let n = 1; n < 6; n++) g.trim(0, 0.19 * n, 0, 11.8, 0.026, 0.026, 0x394541)
  } else {
    stripe(g, arc(0, 0, 1.8, 0, TAU, 36), 0.085, 0.127)
    for (const s of sides) {
      rect(g, 0, 11.1 * s, 4.9, 5.76, 0.107, 0x416a89)
      perimeter(g, 0, 11.1 * s, 4.9, 5.76, 0.076)
      stripe(g, arc(0, 8.22 * s, 1.8, 0, TAU, 32), 0.074, 0.123)
      stripe(g, arc(0, s * 12.3, 6.75, s > 0 ? 1.44 : PI + 1.44, s > 0 ? 4.84 : PI + 4.84, 48), 0.078, 0.123)
      g.trim(0, 0, 14.81 * s, 0.144, 3.58, 0.18, 0x245950)
      g.trim(0, 3.39, 13.87 * s, 0.12, 0.12, 1.9, 0x255653)
      g.trim(0, 3.04, 12.93 * s, 1.8, 1.02, 0.083, ivory)
      g.ring('solid', 0, 12.57 * s, 0.19, 0.236, 0, TAU, 3.06, 0.046, 0xc34520, 14)
    }
  }
}
export function makeSports(mats) {
  const g = new Kit(mats, 286)
  let seats
  g.group('东体育场 · 看台与跑道', () =>
    g.frame(...athletics.east, 0, () => {
      track(g, true)
      seats = grandstands(g)
    })
  )
  g.group('西体育场 · 田径场', () => g.frame(...athletics.west, 0, () => track(g, false)))
  g.group('篮球场与网球场', () => {
    g.frame(-180.5, 365.5, 0, () => {
      rect(g, 0, 0, 70.2, 94.7, 0.08, 0x486c86)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) g.frame(17.24 * (i - 1.5), 30.8 * (j - 1), 0, () => court(g, false))
      for (const s of sides) for (let j = -1; j <= 1; j++) flood(g, 35 * s, j * 31, (-s * PI) / 2, 13.5)
    })
    g.frame(11.6, 353.9, 0, () => {
      rect(g, 0, 0, 76.4, 75.8, 0.084, 0x53856e)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 2; j++) g.frame((i - 1.5) * 18.8, (j - 0.5) * 37, 0, () => court(g, true))
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) flood(g, i * 37.7, j ? j * 37.6 : -2.85, PI, 11.7)
    })
  })
  outdoorPool(g)
  southAnnex(g)
  g.group('小型足球场', () => {
    g.frame(492, -16, 0, () => {
      rect(g, 0, 0, 33.4, 46, 0.088, 0x5a8a49, 'turf')
      perimeter(g, 0, 0, 30, 43)
      stripe(g, arc(0, 0, 4.2, 0, TAU, 30))
      rect(g, 0, 0, 30, 0.14, 0.124, ivory)
    })
  })
  gymnasium(g)
  const root = g.finish('场馆及运动设施')
  installSeats(root, seats)
  return root
}

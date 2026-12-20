import { PI } from './geometry.js'
import { bounds } from './layout.js'
import { hip } from './details.js'

import { unitDoors } from './residence.js'
import { stairDoor } from './dormitory.js'

const sides = [-1, 1]
const shell = 0xf1ede4,
  coping = 0xe2ded2,
  slate = 0x696566,
  red = 0xc96d5d
const frame = 0x50595b,
  glass = 0x45616a

// B4–B5, B7–B10 and B12–B13 share white stair heads, corner balconies
// and the salmon parapet. DJI_0048 also shows the two taller blocks at
// the north end of the lane. B14 has three roof sections, one lobby.
function lowBalconies(g, b, width, d, top) {
  const n = 8
  const depth = d / 2
  const step = top / b.f
  const pitch = (width - 0.4) / n
  const accent = top - step
  g.frame(0, depth, 0, () => {
    const edge = (width - 0.4) / 2
    const u = b.id % 8,
      v = b.id % 4
    g.face(
      'brickDorm',
      [
        [-edge, 0.17, -1.02],
        [edge, 0.17, -1.02],
        [edge, top, -1.02],
        [-edge, top, -1.02],
      ],
      0xfffffb,
      [u, v, u + n, v, u + n, v + b.f, u, v + b.f]
    )
    for (let i = 0; i <= n; i++) {
      const x = (i - n / 2) * pitch
      const centre = !b.entryNorth && Math.abs(x) < 1.7
      const dark = i === 1 || i === n - 1
      const y = centre ? 3.28 : 0.08
      g.trim(x, y, -0.32, dark ? 0.59 : 0.456, top - y, 1.5, dark ? 0x817976 : shell)
      if (i === 0 || i === n) continue
      g.trim(x, accent - 0.4, 0.52, 0.284, top - accent + 0.42, 0.36, red)
      g.trim(x - pitch / 2, accent + 0.31, 0.439, 0.6, 0.59, 0.23, red)
      g.trim(x - pitch / 2, accent + 0.9, 0.459, 0.65, 0.068, 0.29, coping)
    }
    for (let k = 0; k < b.f; k++) {
      const y = k * step + 0.08
      const gap = !b.entryNorth && !k ? 3.12 : 0
      const span = (width - 0.08 - gap) / (gap ? 2 : 1)
      const upper = k === b.f - 1
      for (const s of gap ? sides : [0]) {
        const x = (s * (span + gap)) / 2
        g.trim(x, y, -0.32, span, 0.24, 1.59, coping)
        g.trim(
          x,
          y + 0.19,
          0.205,
          span,
          upper ? 0.74 : !k ? 0.29 : 0.46,
          0.29,
          upper ? 0x817872 : !k ? red : shell
        )
        for (const v of [0.87, 1.12]) g.trim(x, y + v, 0.27, span, 0.043, 0.074, frame)
      }
    }
    if (!b.entryNorth) stairDoor(g)
  })
}

// DJI_0048, looking north. Each pair of tall blocks has glazed bays
// below a lower, inset section of roof at the joint. Keep its dark
// gallery behind the broad white balcony sills on the outer wings.
function towerBalconies(g, b, w, d, h, first, last) {
  const half = (w - 0.4) / 2,
    pitch = (2 * half) / 7
  const step = h / b.f,
    accent = h - 2 * step
  const start = first ? 0 : 1,
    stop = last ? 7 : 6
  const at = (i) => -half + pitch * i
  const left = at(start),
    right = at(stop)
  const u = b.id % 8,
    v = b.id % 4
  g.frame(0, d / 2, 0, () => {
    g.face(
      'brickDorm',
      [
        [left, 0.17, -1.02],
        [right, 0.17, -1.02],
        [right, h, -1.02],
        [left, h, -1.02],
      ],
      0xfffffb,
      [u, v, u + stop - start, v, u + stop - start, v + b.f, u, v + b.f]
    )
    for (let i = start; i <= stop; i++) {
      const x = at(i)
      const outside = ((i === 1 && first) || (i === 6 && last)) && b.id !== 24
      const joint = (i === 1 && !first) || (i === 6 && !last)
      const width = joint ? 0.51 : outside ? 0.57 : 0.76
      g.trim(x, 0.079, -0.326, width, h - 0.08, 1.58, outside ? 0x726a65 : shell)
      if (i === start || i === stop) continue
      g.trim(x, accent - 0.51, 0.512, 0.284, h - accent + 0.52, 0.36, red)
    }
    for (let k = 0; k < b.f; k++) {
      const y = step * k + 0.08
      const upper = k >= b.f - 2
      const split = !b.entryNorth && !k
      for (const [a, c] of split
        ? [
            [left, -1.56],
            [1.56, right],
          ]
        : [[left, right]]) {
        const x = (a + c) / 2,
          span = c - a
        g.trim(x, y, -0.31, span, 0.24, 1.55, coping)
        if (k) {
          g.trim(x, y - 0.34, 0.264, span, upper ? 1.27 : 1.39, 0.342, upper ? 0x847a76 : shell)
          g.trim(x, y + (upper ? 0.93 : 1.05), 0.289, span, 0.083, 0.367, coping)
        } else {
          g.trim(x, 0.21, 0.244, span, 0.28, 0.39, red)
          for (const v of [0.78, 1.11]) g.trim(x, y + v, 0.299, span, 0.044, 0.074, frame)
        }
      }
      if (upper)
        for (let j = start; j < stop; j++) {
          const x = at(j + 0.5)
          g.trim(x, y + 0.31, 0.49, 0.64, 0.59, 0.21, red)
          g.trim(x, y + 0.9, 0.5, 0.689, 0.084, 0.247, coping)
        }
    }
    for (const s of sides) {
      if (s < 0 ? first : last) continue
      const x = s * (half - pitch / 2 + 0.09),
        width = pitch + 0.22
      g.trim(s * (half + 0.046), 0.07, -0.68, 0.289, h - 0.08, 1.02, shell)
      for (let k = 0; k < b.f; k++) {
        const y = step * k + 0.08
        g.pane(x, y, -1.029, width, step, 0.12, glass)
        g.trim(x, y + 0.08, -0.96, 0.103, step - 0.15, 0.09, frame)
        g.trim(x, y, -0.582, width, 0.31, 1.048, b.id === 24 ? coping : 0x405159)
        for (const t of [0.75, 1.23]) g.trim(x, y + t, -0.101, width, 0.062, 0.083, frame)
        if (b.id === 24 || k >= b.f - 2) {
          g.trim(x, y + 0.23, -0.129, width, 0.68, 0.18, shell)
          if (k >= b.f - 2) g.trim(x, y + 0.39, -0.02, 0.53, 0.49, 0.14, red)
        }
      }
    }
    if (!b.entryNorth) stairDoor(g)
  })
}

// Stair window on the opposite side of every two-unit bar. The window
// continues down to the sill where the entrance is on the balcony side.
function northFace(g, b, w, d, h) {
  const step = h / b.f
  g.frame(0, -d / 2, PI, () => {
    for (const s of sides) {
      const u = s * w * 0.236
      g.trim(u, 0.09, -0.48, w * 0.342, h - 0.1, 1.32, shell)
      g.trim(u, 0.24, 0.187, w * 0.208, h - 1.03, 0.12, 0xd2cbbd)
      for (let j = 0; j < b.f; j++) {
        const y = 1.16 + j * step
        for (const i of [-1, 0, 1]) {
          const x = u + i * 1.45
          g.pane(x, y, 0.271, 0.89, 1.44, 0.083, glass)
          g.trim(x, y - 0.06, 0.32, 1.03, 0.07, 0.18, coping)
        }
        g.pane(s * w * 0.453, y, -1.024, 0.98, 1.43, 0.14, frame)
      }
      g.trim(s * 1.68, 0.08, 0.089, 0.33, h + 0.54, 0.62, shell)
    }
    const base = b.entryNorth ? 3.41 : 0.56
    g.pane(0, base, -0.071, 3.21, h - base - 1.2, 0.38, glass)
    for (const s of sides) g.trim(s * 0.51, base, 0.141, 0.062, h - base - 1.17, 0.067, 0x879598)
    for (let i = b.entryNorth ? 2 : 1; i < b.f * 2; i++) {
      const y = 0.43 + (i * step) / 2
      g.trim(0, y, 0.166, 3.11, i % 2 ? 0.079 : 0.19, 0.17, coping)
    }
    g.trim(0, h - 1.2, 0, 3.22, 1.43, 0.31, shell)
    if (b.entryNorth) stairDoor(g)
  })
}

function endTower(g, b, w, d, top, side) {
  const wide = 3.26,
    z = -1.53
  const step = top / b.f
  const x = side * (w / 2 - wide / 2)
  g.trim(x, 0.06, z, wide, b.h - 0.42, d - 3.08, shell)
  g.trim(x, b.h - 0.36, z, wide + 0.32, 0.26, d - 2.83, 0x334852)
  g.trim(x, b.h - 0.1, z, wide + 0.38, 0.1, d - 2.79, coping)
  g.trim(x, b.h, z, wide - 0.39, 0.044, d - 3.44, slate)
  g.frame((side * w) / 2, z, (side * PI) / 2, () => {
    for (let k = 0; k < b.f; k++) {
      const y = k * step
      g.pane(side * 1.87, y + 1.2, 0.036, b.f === 6 ? 1.17 : 2.9, b.f === 6 ? 0.92 : 0.41, 0.128, frame)
    }
    g.trim(0, top - 0.57, 0.05, d - 3.08, 0.18, 0.16, 0xb1aca0)
    for (let j = 0; j < 7; j++) g.trim(0, top + 0.53 + j * 0.38, 0.081, 6.83, 0.112, 0.21, 0xb4ada1)
    // Stacked wrap-around balconies at the exposed ends.
    const u = -side * (d / 2 + 0.05)
    for (let k = 0; k < b.f; k++) {
      const y = k * step
      g.trim(u, y + 0.07, -0.6, 2.88, 0.23, 2.71, coping)
      g.trim(u, y + 0.28, 0.62, 2.96, 0.69, 0.19, shell)
      g.trim(u, y + 1.16, 0.631, 2.99, 0.055, 0.062, frame)
      g.trim(u, y + 0.48, 0.721, 0.86, 0.32, 0.043, 0x787575)
    }
  })
}

// Open triangular fins on the six-storey roofs, with broad dark hips
// on the taller ones. End chimneys remain outside the central valley.
function roof(g, b, w, d, h, first, last) {
  const e = w / 2,
    run = d / 2
  const y = h + 0.24,
    ridge = y + 2.49
  const pocket = b.f === 6 ? 0 : (w - 0.4) / 7 + 0.2
  const a = -e + (first ? 0 : pocket),
    c = e - (last ? 0 : pocket)
  const width = c - a,
    mid = (a + c) / 2
  g.trim(mid, h - 0.1, 0, width, 0.34, d + 0.66, coping)
  hip(g, mid, 0, width, d + 1.15, y, 2.49, width - (first || last ? 5.46 : 0.12), 1.38, 0x48474a)
  if (pocket && !last) {
    // Build this valley once for both adjoining units.
    g.trim(e, h - 0.11, -0.246, 2 * pocket, 0.25, d - 0.32, shell)
    hip(g, e, -0.246, 2 * pocket, d - 0.09, h + 0.14, 1.7, 2 * pocket - 0.07, 1.04, 0x454647)
  }
  for (const s of sides) {
    if (s < 0 ? first : last) continue
    const x = s * (e - pocket - 0.149)
    if (pocket) {
      g.trim(x, h - 0.08, 0, 0.31, 0.68, d + 1.42, shell)
      for (const t of sides) {
        const tri = [
          [x, h + 0.44, t * (run + 0.64)],
          [x, h + 0.44, 0],
          [x, ridge + 0.19, 0],
        ]
        g.face('solid', tri, shell)
        g.face('solid', tri.toReversed(), shell)
      }
    }
    for (const t of sides)
      g.beam('solid', [x, y + 0.15, t * (run + 0.64)], [x, ridge + 0.19, 0], 0.31, 0.38, shell)
    g.trim(x, y, 0, 0.31, 2.8, 0.49, shell)
  }
  if (b.f === 6) {
    for (let i = -2; i <= 2; i++) {
      const x = i * 3.37
      const points = [
        [x, y + 0.56, run - 0.17],
        [x, ridge - 0.1, 0.7],
        [x, ridge + 1.08, 0.7],
      ]
      g.face('solid', points, 0xe7e5db)
      g.face('solid', points.toReversed(), shell)
      g.beam('solid', points[0], points[2], 0.135, 0.146, shell)
    }
    g.trim(0, ridge + 0.66, 0.682, 15.8, 0.12, 0.11, 0xc2c5c1)
  }
  g.trim(0, h - 0.15, -0.302 * d, 4.48, 3.86, 0.387 * d, shell)
  g.trim(0, h + 3.71, -0.302 * d, 4.69, 0.22, 0.387 * d + 0.16, 0x41515c)
  g.trim(0, h + 3.93, -0.302 * d, 4.83, 0.19, 0.387 * d + 0.29, coping)
}

export function northApartments(g, b) {
  const { x, z, w, d } = bounds(b.geo[0][0])
  const h = b.h - 4.12,
    count = b.id === 24 ? 3 : 2
  const span = w / count
  g.frame(x, z, 0, () => {
    for (let i = 0; i < count; i++) {
      const u = span * (i - (count - 1) / 2)
      g.frame(u, 0, 0, () => {
        g.trim(0, 0.08, 0, span - 0.015, h - 0.09, d - 2.31, shell)
        if (b.f === 6) lowBalconies(g, b, span, d, h)
        else towerBalconies(g, b, span, d, h, i === 0, i === count - 1)
        if (b.eaves) northFace(g, b, span, d, h)
        else {
          g.frame(0, -d / 2, PI, () => {
            for (const s of sides) {
              g.trim(s * span * 0.247, 0.085, -0.548, span * 0.35, h - 0.08, 1.23, shell)
              for (let j = 0; j < b.f; j++) {
                const y = (j * h) / b.f
                for (const t of [-1, 1]) {
                  const v = s * span * 0.247 + t * 1.83
                  g.pane(v, y + 1.1, 0.12, 1.22, 1.47, 0.15, glass)
                  g.trim(v, y + 1.02, 0.18, 1.48, 0.1, 0.24, coping)
                }
                g.trim(s * (span * 0.25 + 1.34), y + 0.18, 0.11, span * 0.43 - 2.4, 0.134, 0.14, 0xc4bdb2)
              }
            }
            g.pane(0, 2.83, 0.05, 3.65, h - 3.28, 0.21, 0x4f6466)
            for (let j = 1; j <= b.f; j++) g.trim(0, (j * h) / b.f - 0.37, 0.213, 3.77, 0.31, 0.31, coping)
          })
        }
        roof(g, b, span, d, h, i === 0, i === count - 1)
      })
    }
    for (const s of sides) endTower(g, b, w, d, h, s)
    if (!b.eaves) unitDoors(g, b, w, d)
  })
}

// The training centre beside B2/B3 is the lower stone building in
// DJI_0048 (175–194 s), with a recessed top floor and solar collector.
export function trainingCentre(g, b) {
  const { x, z, w, d } = bounds(b.geo[0][0])
  const h = 21.68,
    dy = h / 6
  const stone = 0xb6ad9d
  g.frame(x, z, 0, () => {
    const wing = w - 4.2,
      mid = 2.1
    const n = 10,
      pitch = wing / n
    g.trim(0, 0.06, -0.13, w - 0.52, h - 0.06, d - 2.74, stone)
    for (const s of sides) {
      g.frame((s * w) / 2, 0, (s * PI) / 2, () => {
        g.trim(0, 0.06, -0.465, d - 0.81, h + 0.52, 0.92, stone)
        g.trim(0, h + 0.51, -0.42, d - 0.56, 0.26, 1.07, coping)
        for (let j = 0; j < 6; j++) {
          for (const t of sides)
            if (s < 0 || (j >= 1 && t === 1)) g.pane(t * 3.61, j * dy + 0.97, 0.056, 2.04, 1.72, 0.12, glass)
        }
      })
    }
    g.frame(mid, d / 2, 0, () => {
      for (let i = 0; i < n; i++) {
        const u = pitch * (i + 0.5 - n / 2)
        g.trim(u, dy, -0.75, pitch - 0.03, 4 * dy, 1.36, stone)
        g.trim(u, dy - 0.13, -0.2, pitch - 0.02, 0.14, 0.65, coping)
        for (let k = 0; k < 5; k++) {
          const y = k * dy + 0.89
          const v = k ? 0 : -1.49
          g.pane(u, y, v, 2.37, 1.79, 0.139, glass)
          for (const t of sides) g.trim(u + t * 0.573, y, v + 0.082, 0.054, 1.8, 0.083, frame)
          g.trim(u, y + 1.42, v + 0.102, 2.39, 0.071, 0.087, frame)
          g.trim(u, y - 0.14, v + 0.053, 2.61, 0.144, 0.39, coping)
        }
        g.pane(u, dy * 5 + 0.31, -1.46, 3.6, 2.69, 0.143, glass)
      }
      for (let i = 0; i <= n; i++) {
        const u = pitch * (i - n / 2)
        g.trim(u, 0.08, -0.68, 0.61, 5 * dy - 0.1, 1.66, 0xc5beae)
        g.trim(u, 5 * dy, -0.19, 0.28, dy, 0.86, red)
      }
      g.trim(0, 5 * dy - 0.07, -0.046, wing + 0.68, 0.28, 0.56, coping)
      g.trim(0, h - 0.13, -0.57, wing + 0.72, 0.34, 2.27, coping)
    })
    // Seven recessed bays to the court. The last pair of vertical
    // volumes and the entrance stair turn around its northeast corner.
    const bay = (w - 17.45) / 7
    const edge = w / 2
    const rear = -d / 2
    const grey = 0x777374
    for (let i = 0; i < 7; i++) {
      const u = -edge + (i + 0.5) * bay
      g.trim(u, dy, rear + 0.72, bay - 0.021, 4 * dy, 1.42, stone)
      g.trim(u + bay / 2, 0.086, rear + 0.76, 0.47, 5 * dy, 1.77, 0xc1b9aa)
      g.trim(u + bay / 2, 5 * dy, rear + 0.25, 0.21, dy, 0.82, red)
      for (let k = 0; k < 5; k++) {
        const v = rear + (k ? 0 : 1.19)
        g.pane(u, k * dy + 0.98, v, 2.27, 1.89, 0.13, glass)
        g.trim(u, k * dy + 0.888, v - 0.08, 2.56, 0.108, 0.32, coping)
        for (const s of sides) g.trim(u + s * 0.44, k * dy + 0.98, v - 0.08, 0.062, 1.84, 0.09, frame)
      }
      g.pane(u, 5 * dy + 0.31, rear + 1.15, bay - 0.31, 2.67, 0.153, glass)
    }
    const core = edge - 13.73
    g.trim(core, 0.08, rear + 3.42, 7.41, b.h - 0.25, 7.49, 0xc4bdaf)
    g.trim(core, b.h - 0.17, rear + 3.42, 7.71, 0.17, 7.81, coping)
    g.trim(core, b.h, rear + 3.42, 7.28, 0.026, 7.43, slate)
    g.trim(core + 2.31, 0.69, rear - 0.37, 0.84, b.h - 2.47, 0.16, 0x9e9a93)
    for (let i = 0; i < 6; i++) g.pane(core + 2.31, 1.24 + i * dy, rear - 0.41, 0.61, 1.9, 0.131, glass)
    g.trim(edge - 5.07, 0.1, rear + 4.56, 9.92, h, 6.94, grey)
    for (let i = 1; i < 5; i++) {
      const y = i * dy + 1.02
      g.pane(edge - 4.71, y, rear + 1.06, 4.71, 1.73, 0.13, glass)
      g.trim(edge - 4.71, y - 0.14, rear + 0.99, 5.01, 0.14, 0.29, coping)
      for (const t of sides) g.trim(edge - 4.71 + t * 0.81, y, rear + 0.94, 0.094, 1.82, 0.083, frame)
    }
    g.trim(edge - 4.93, 0.1, rear + 0.87, 10.09, 4.22, 2.44, 0xa5a096)
    g.trim(edge - 4.96, 4.26, rear + 1.12, 10.43, 0.39, 3.2, slate)
    g.trim(edge - 4.96, 4.65, rear + 1.12, 10.27, 0.11, 3.06, 0x47484b)
    g.pane(edge - 4.88, 1.51, rear - 0.39, 7.91, 2.23, 0.17, glass)
    for (let i = -2; i <= 2; i++) g.trim(edge - 4.88 + 1.31 * i, 1.43, rear - 0.49, 0.074, 2.4, 0.088, frame)
    g.trim(edge - 4.88, 3.08, rear - 0.47, 7.95, 0.092, 0.094, frame)
    g.frame(edge, rear + 4.16, PI / 2, () => {
      g.trim(0, 4.02, 0.084, 5.15, 14.65, 0.19, grey)
      for (let j = 1; j < 5; j++) {
        const y = j * dy + 1.14
        for (const s of sides) g.pane(0.97 * s, y, 0.18, 1.38, 1.69, 0.12, glass)
        g.trim(0, y - 0.132, 0.22, 3.45, 0.14, 0.27, slate)
      }
      g.trim(-4.68, 0.04, 0.17, 5.34, h - 0.01, 0.47, grey)
      g.trim(-4.68, 0.081, 0.42, 5.34, 1.24, 0.17, stone)
      for (const t of sides) g.trim(-4.68 + t * 2.42, 0.6, 0.45, 0.34, h - 0.72, 0.14, stone)
      g.trim(0, 0.071, -0.171, 5.41, 4.01, 0.67, stone)
      g.pane(0, 0.96, 0.19, 4.91, 2.91, 0.19, glass)
      for (const i of [-2, -1, 0, 1, 2]) g.trim(i * 1.208, 0.96, 0.31, 0.094, 3.08, 0.073, frame)
      g.trim(0, 3.29, 0.33, 4.95, 0.118, 0.094, frame)
      for (const t of sides) g.trim(t * 0.123, 1.87, 0.429, 0.049, 0.74, 0.082, 0xd0cbc1)
      g.trim(0, 3.98, 0.57, 5.61, 0.41, 2.48, slate)
      g.trim(0, 4.39, 0.61, 5.64, 0.11, 2.49, coping)
      g.unit('illuminated', 0, 3.88, 1.09, 2.92, 0.097, 0.19, 0xffedcf)
    })
    for (let i = 0; i < 6; i++) {
      const reach = 3.09 - 0.31 * i
      g.tread(
        edge - (9.98 - reach) / 2,
        0.083,
        rear + (7.13 - reach) / 2,
        9.98 + reach,
        0.147 * (i + 1),
        7.13 + reach,
        0xb0ada9
      )
    }
    g.trim(0, h - 0.06, 0, w + 0.2, 0.24, d + 0.55, coping)
    hip(g, 0, 0, w - 0.2, d + 0.64, h + 0.19, 2.75, w - 0.21, 0.54, 0x454649, false)
    const run = d * 0.43
    const panel = (a, t, up = 0) => [mid + a, h + 0.38 + 2.87 * t + up, d / 2 - run * t]
    for (let j = 0; j < 24; j++) {
      const u = wing * ((j + 0.5) / 24 - 0.5),
        r = wing / 48 - 0.035
      g.face('glass', [panel(u - r, 0), panel(u + r, 0), panel(u + r, 1), panel(u - r, 1)], 0x334e65)
      g.beam('metal', panel(u - r, 0), panel(u - r, 1), 0.085, 0.109, coping)
    }
    for (const t of [0, 0.5, 1]) g.beam('metal', panel(-wing / 2, t), panel(wing / 2, t), 0.12, 0.16, coping)
    for (const s of sides) {
      const a = (s * wing) / 2
      g.beam('solid', panel(a, 0), panel(a, 1), 0.29, 0.29, coping)
      const tri = [panel(a, 0), panel(a, 1), panel(a, 1, -3.01)]
      g.face('solid', s > 0 ? tri : tri.toReversed(), stone)
    }
    g.trim(mid, h + 0.18, d / 2 - run, wing, 3.07, 0.18, slate)
    g.trim(-w / 2 + 2, h + 0.16, 0, 4.3, 1.82, d - 1.65, 0xc7c1b6)
  })
}

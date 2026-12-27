import { PI, smooth, len } from './geometry.js'
import { glassDoors } from './architecture.js'
import { shape, theatreWing, theatreDoors } from './layout.js'
import { sign } from './materials.js'

const stone = 0xe4e0d3,
  frame = 0x3f4748,
  pale = 0xccc6b7
const pitch = len(...theatreWing(1).slice(1, 3)) / 16

// Use the same wall coordinates for the narrow window bays, the doors
// and their paved approaches, on both hands of the triangular building.
function wall(g, s, fn) {
  const [, a, b] = theatreWing(s)
  const { yaw } = theatreDoors.find((d) => d.s === s)
  g.frame((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, yaw, fn)
}
export function theatreGlazing(g, s) {
  wall(g, s, () => {
    const doors = theatreDoors.filter((d) => d.s === s)
    for (let i = 0; i < 16; i++) {
      const x = s * (i - 7.5) * pitch
      const entry = doors.some((d) => d.i === i)
      g.frame(x, 0, 0, () => {
        for (const [y, h, w] of [
          [0.96, 3.28, 1.24],
          [6.08, 5.45, 1.63],
        ]) {
          if (entry && y < 2) continue
          g.pane(0, y, 0.052, w, h, 0.17, 0x364955)
          for (const t of [-1, 1]) g.trim((t * (w + 0.04)) / 2, y - 0.07, 0.155, 0.084, h + 0.16, 0.29, 0xcac5b9)
          g.trim(0, y + h * 0.69, 0.143, w, 0.057, 0.084, frame)
          g.trim(0, y - 0.09, 0.158, w + 0.12, 0.095, 0.34, 0x8b847b)
        }
        if (entry) {
          glassDoors(g, 2.21, 0.089, 0.18, 3.93)
          g.trim(0, 4.02, 0.43, 2.48, 0.19, 1.19, stone)
        }
      })
    }
    const w = pitch * 16
    g.trim(0, 4.86, 0.14, w, 0.9, 0.57, stone)
    g.trim(0, 5.73, 0.26, w, 0.13, 0.71, 0x9d968e)
    for (let j = -8; j <= 8; j++) g.trim(j * pitch, 5.8, 0.26, 0.74, 6.39, 0.74, stone)
    g.trim(0, 11.95, 0.24, w, 0.58, 0.81, stone)
  })
}

export function theatreWalks(g) {
  for (const s of [-1, 1])
    wall(g, s, () => {
      const stops = theatreDoors
        .filter((d) => d.s === s)
        .map((d) => ({
          x: s * (d.i - 7.5) * pitch,
          w: s < 0 ? 6.23 : 2.53,
        }))
        .sort((a, b) => a.x - b.x)
      let left = -8 * pitch
      // The planting reaches the inside kerb. On the south the wider walk
      // is centred on the zebra crossing opposite the landscaped car park.
      function bed(right) {
        if (right - left > 0.35) {
          const rim = shape((left + right) / 2, 2.88, right - left, 5.32)
          g.surface('garden', rim, 0.093, 0x829655)
          g.strip('paving', rim, 0.148, 0.104, 0xafa895, true)
        }
      }
      for (const { x, w } of stops) {
        bed(x - w / 2)
        g.surface('paving', shape(x, 2.78, w, 5.58), 0.089, pale)
        left = x + w / 2
        if (s < 0 || x < 0) {
          const zebra = x + s * (s > 0 ? 1.92 : 1.47)
          for (let i = -3; i <= 3; i++)
            g.surface('paint', shape(zebra, 8.53 + 0.821 * i, 3.23, 0.44), 0.11, 0xeae7d8)
        }
      }
      bed(8 * pitch)
    })
}

export function theatreFront(g) {
  // Paved fan and two diagonals to the ring. The planting islands sit
  // between these shortcuts and the broad clear space in front of the steps.
  g.surface(
    'paving',
    [
      [-33.3, 66.86],
      [-28.92, 53.7],
      [-23.17, 39.18],
      [-21.66, 32.9],
      [-17.9, 27.42],
      [-14.59, 23],
      [14.59, 23],
      [17.84, 27.41],
      [21.5, 33.01],
      [24.56, 37.34],
      [34.5, 63.28],
      [34.5, 65.46],
      [17, 68.08],
      [-4.8, 69.34],
      [-25.7, 69.02],
    ],
    0.076,
    0xd9d0c2
  )
  for (let i = -3; i <= 3; i++) {
    const u = i * 4.12
    const start = Math.sqrt(37 * 37 - u * u) + 1
    g.surface('paving', shape(u, (start + 67.76) / 2, 0.39, 67.76 - start), 0.081, 0xaea89e)
  }
  for (const p of [
    [
      [16.47, 49.81],
      [21.56, 53.76],
      [25.91, 59.61],
      [24.78, 61.79],
      [19.29, 59.85],
      [16.73, 56.79],
      [15.69, 52.02],
    ],
    [
      [-17.42, 43.98],
      [-13.41, 50.94],
      [-14.14, 56.59],
      [-18.83, 60.05],
      [-24.81, 61.93],
      [-23.27, 55.11],
      [-19.86, 47.36],
    ],
  ]) {
    const rim = smooth(p, true, 6)
    g.prism('stone', rim, 0.077, 0.075, 0xa9a08d, 'garden', 0x779451)
    g.strip('paving', rim, 0.16, 0.163, 0xada89d, true)
  }
}

export function theatreSign(g) {
  g.frame(-16.96, 50.46, -0.41, () => {
    g.gateBlock(0, 0, 5.27, 0.79)
    g.trim(0, 0.15, 0, 5.4, 0.24, 0.72, 0xefece4)
    // The white lettering stands on the concrete base. The blue
    // characters are supported from the rail immediately behind it.
    g.trim(0.34, 0.796, -0.026, 4.01, 0.069, 0.15, 0xe6e1cf)
    for (const x of [-0.35, 0.71, 1.79]) g.trim(x, 0.38, -0.079, 0.065, 0.93, 0.123, 0xa5b1ad)
    sign(g, 'theatreEn', 0.38, 0.347, 0.13, 3.98, 0.543)
    sign(g, 'theatre', 0.74, 0.84, 0.12, 3.14, 1.33)
    // Cast ray emblem on the south lawn, with swept wings and a curved tail.
    const blue = 0x249bd1
    const ray = smooth(
      [
        [-2.74, 2.22],
        [-2.22, 1.98],
        [-1.73, 2.03],
        [-0.88, 2.39],
        [-1.2, 1.84],
        [-1.63, 1.48],
        [-2.08, 1.24],
        [-2.33, 1.47],
      ],
      true,
      4
    )
    g.wall('solid', ray, [], -0.052, 0.27, blue)
    for (let j = 0; j < 6; j++) {
      const t = (j * PI) / 12
      g.beam(
        'solid',
        [-1.54 - 0.55 * Math.cos(t), 1.28 - 0.81 * Math.sin(t), 0.1],
        [-1.54 - 0.55 * Math.cos(t + PI / 12), 1.28 - 0.81 * Math.sin(t + PI / 12), 0.1],
        0.098,
        0.13,
        blue
      )
    }
  })
}

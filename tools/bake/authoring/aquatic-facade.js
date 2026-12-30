import { PI, sin } from './geometry.js'
import { sides } from './details.js'

const pale = 0xd1d2ce,
  zinc = 0xa2a8a9,
  slate = 0x585c63,
  metal = 0x485358
const start = 13.03,
  top = 35.41
export function screen(g, x, z, width, y, height, n, rows) {
  const step = width / n,
    pitch = height / rows
  g.pane(x, y, z - 0.19, width, height, 0.17, 0x333f43)
  // Staggered, copper-toned rectangular lattice. The windows in the
  // two stone returns are shorter than those in the atrium.
  for (let i = 0; i <= n; i++) {
    const u = x + (i - n / 2) * step
    g.trim(u, y, z, 0.098, height, 0.207, 0x855344)
    if (i === n) continue
    for (let j = 0; j < rows; j++) {
      const Y = y + j * pitch,
        odd = (i + j) % 2
      g.trim(u + step * (odd ? 0.61 : 0.39), Y + pitch * 0.17, z + 0.07, 0.066, pitch * 0.68, 0.103, 0xad795a)
      g.trim(u + step * 0.5, Y + pitch * (odd ? 0.167 : 0.806), z, step, 0.082, 0.164, 0x99644c)
    }
  }
  for (let j = 0; j <= rows; j++) g.trim(x, y + (j * height) / rows, z, width, 0.126, 0.218, 0x714f41)
}

function ribbon(g, w) {
  g.pane(0, 9.08, 0.131, w, 3.72, 0.233, 0x4c626d)
  const n = Math.round(w / 1.36)
  for (let i = 0; i <= n; i++) g.trim(w * (i / n - 0.5), 9.06, 0.236, 0.093, 3.77, 0.19, metal)
  for (const y of [9.12, 11.55, 12.76]) g.trim(0, y, 0.29, w, 0.129, 0.146, metal)
  g.trim(0, 8.71, 0.116, w, 0.37, 0.683, slate)
  g.trim(0, 12.87, 0.172, w, 0.227, 0.762, slate)
}
export function corner(g, x, z, w, north) {
  g.frame(x, z, -PI / 2, () => {
    ribbon(g, w)
    screen(g, 0, 0.544, w - 2.49, 0.771, 7.44, 8, 4)
    g.trim(0, 8.37, 0.537, w, 0.701, 1.26, pale)
    g.trim(0, 0.06, 0.343, w, 0.699, 1.024, slate)
    g.trim(0, 13.01, 0.47, w, 0.98, 1.256, slate)
    g.trim(0, 35.08, 0.45, w, 1.34, 1.69, slate)
    for (const s of sides) {
      g.trim((w / 2 - 0.63) * s, 0.054, 0.43, 1.26, 8.35, 1.427, pale)
      g.trim(s * (w / 2 - 0.71), 13.78, 0.48, 1.42, 21.46, 1.684, slate)
    }
    const bays = north ? 3 : 2,
      pitch = (w - 2.95) / bays
    for (let i = 0; i < bays; i++) {
      const u = pitch * (i + 0.5 - bays / 2)
      g.pane(u, 14.01, 0.142, pitch - 0.073, 21.07, 0.231, 0x374d59)
      g.trim(u + 0.28 * pitch, 14.02, 0.311, pitch * 0.321, 21.03, 0.213, zinc)
      for (let j = 0; j < 5; j++) {
        const y = 13.99 + j * 4.2
        g.trim(u, y, 0.411, pitch, 0.21, 0.477, metal)
        for (let k = 1; k <= 7; k++)
          g.trim(u + 0.28 * pitch, y + 0.291 + 0.471 * k, 0.465, pitch * 0.32, 0.096, 0.116, pale)
      }
    }
  })
}

// Opaque, perforated sun panels share a storey grid with the glazed
// lights. Do not repeat a stock curtain wall behind the bronze grilles.
function lights(g, w, n, high) {
  const pitch = w / n,
    h = (high - start) / 5
  for (let i = 0; i < n; i++) {
    const x = pitch * (i + 0.5 - n / 2)
    const tone = i % 5 === 3 ? 0x4e636c : 0x3a4f5e
    g.pane(x, start, 0.147, pitch - 0.096, high - start, 0.186, tone)
    g.trim(x - pitch * 0.407, start, 0.282, pitch * 0.187, high - start, 0.29, zinc)
    g.trim(x + pitch * 0.065, start, 0.244, 0.069, high - start, 0.101, metal)
    for (let k = 0; k < 5; k++) {
      const y = start + k * h
      g.trim(x, y + 0.36, 0.245, pitch, 0.411, 0.205, (i + k) % 5 === 1 ? 0x6f767e : slate)
      g.trim(x, y + h * 0.761, 0.237, pitch, 0.095, 0.123, metal)
      g.trim(x - pitch * 0.298, y + 0.62, 0.347, 0.415, h - 0.86, 0.132, 0xbfc2bf)
      g.trim(x - pitch * 0.191, y + 0.57, 0.484, 0.072, h - 0.84, 0.546, pale)
    }
  }
  for (let j = 0; j <= 5; j++) g.trim(0, start + h * j, 0.289, w + 0.08, 0.293, 0.58, j === 0 ? slate : metal)
}

export function elevation(g, x, z, yaw, w, n, doors = []) {
  g.frame(x, z, yaw, () => {
    const pitch = w / n,
      high = top
    ribbon(g, w)
    lights(g, w, n, high)
    g.trim(0, high - 0.361, 0.42, w + 0.84, 1.401, 1.624, slate)
    g.trim(0, high + 1.04, 0.39, w + 1.09, 0.143, 1.89, zinc)
    // Deep piers below the horizontal band of third-floor windows.
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 - n / 2) * pitch
      if (doors.some(([a, b]) => Math.abs(a - u) < b / 2 + pitch * 0.37)) continue
      g.pane(u, 0.94, 0.151, pitch - 0.39, 7.56, 0.212, 0x415663)
      g.trim(u, 0.94, 0.241, 0.085, 7.55, 0.128, metal)
      for (const y of [3.61, 4.48, 7.41])
        g.trim(u, y, 0.254, pitch - 0.25, y === 4.48 ? 0.411 : 0.111, 0.175, metal)
      g.trim(u, 0.731, 0.274, pitch, 0.209, 0.568, zinc)
    }
    for (let i = 0; i <= n; i++) {
      const u = (i - n / 2) * pitch
      if (doors.some(([a, b]) => Math.abs(a - u) < b / 2 + 0.127)) continue
      g.trim(u, 0.052, 0.322, 0.472, 8.64, 0.863, slate)
      g.trim(u - 0.097, 0.702, 0.744, 0.244, 7.937, 0.119, zinc)
    }
  })
}

export function canalScreen(g) {
  // A single swept edge over the whole range. The top of each fin and
  // the two ends of the connecting rail use identical points.
  g.frame(1.95, -21.1, PI, () => {
    const n = 91,
      span = 74.78
    const at = (i) => [span * (i / n - 0.5), 13.38 + 21.49 * (0.5 + 0.49 * sin((i / n - 0.5) * PI)), 1.52]
    g.trim(0, 12.9, 0.574, 75.77, 0.51, 2.058, slate)
    for (let j = 0; j <= n; j++) {
      const [x, y] = at(j)
      g.trim(x, 13.31, 1.121, 0.132, y - 13.31, 0.967, 0xaeb6bc)
      if (j) g.beam('metal', at(j - 1), at(j), 0.392, 0.229, 0xc0c4c2)
    }
  })
}

import { sides } from './details.js'

export const white = 0xe6e1d5,
  stone = 0xc1b9a9,
  brick = 0x837e7b,
  dark = 0x3e4144

// Deep light-coloured reveals around the small openings, with the sill
// below the glass. The first-floor heads span a pair of windows.
export function casing(g, x, y, z, w, h, depth = 0.125) {
  for (const s of sides) g.trim(x + s * (w / 2 + 0.065), y - 0.14, z, 0.135, h + 0.27, depth, white)
  g.trim(x, y + h, z, w, 0.13, depth, white)
  g.trim(x, y - 0.31, z + 0.03, w + 0.27, 0.315, depth + 0.063, 0xd5cdbd)
}
export function labWindow(g, x, y, seed, w = 1.73, h = 2.27, z = 0) {
  casing(g, x, y, z + 0.064, w, h)
  g.unit(seed % 19 === 2 ? 'hot' : 'pane', x, y, z + 0.035, w, h, 0.088, seed % 3 === 0 ? 0x364850 : 0x2f3d45)
  g.trim(x, y, z + 0.096, 0.056, h, 0.053, dark)
  g.trim(x, y + h * 0.71, z + 0.098, w, 0.062, 0.051, dark)
}
export function windowRow(g, first, count, pitch, seed, low = true) {
  for (let j = 0; j < count; j++) {
    const x = first + j * pitch
    labWindow(g, x, 9.48, seed + j)
    labWindow(g, x, 5.38, seed + j + 7)
    if (!low) continue
    labWindow(g, x, 1.34, seed + j + 14, 1.99, 2.17)
    const pair = j % 2 === 0 && j < count - 1
    if (j % 2 === 0) g.trim(x + (pair ? pitch / 2 : 0), 3.51, 0.104, (pair ? pitch : 0) + 2.31, 0.39, 0.32, white)
  }
}
export function screen(g, x, y, z, w, h, cols, rows, tone = 0x354955) {
  g.pane(x, y, z, w, h, 0.11, tone)
  for (let i = 0; i <= cols; i++) g.trim(x + w * (i / cols - 0.5), y, z + 0.08, 0.084, h, 0.084, dark)
  for (let i = 0; i <= rows; i++) g.trim(x, y + (h * i) / rows, z + 0.079, w, 0.074, 0.089, dark)
}
export function colonnade(g, width, seed, top) {
  const n = Math.round(width / 3.16),
    pitch = width / n
  for (let i = 0; i < n; i++) {
    const x = pitch * (i - (n - 1) / 2)
    g.trim(x - pitch / 2, 12.76, 0.38, 0.47, top - 12.95, 1.03, white)
    g.unit((seed + i) % 14 === 0 ? 'hot' : 'pane', x, 13.44, 0.013, pitch - 0.51, 2.78, 0.074, 0x32434c)
    for (const s of sides) g.trim(x + (s * (pitch - 0.51)) / 6, 13.44, 0.08, 0.07, 2.83, 0.09, dark)
    g.trim(x, 15.54, 0.08, pitch - 0.49, 0.076, 0.09, dark)
    g.trim(x, 13.19, 0.177, pitch - 0.43, 0.26, 0.38, stone)
    g.trim(x, 16.24, 0.35, pitch, 0.86, 0.88, 0xcfcabc)
  }
}

// Six narrow panes extend across two floors. The windows return to three
// pairs below the service shelf on both sides of the cross street.
export function tallEnd(g, x0, z0, yaw, units) {
  g.frame(x0, z0, yaw, () => {
    g.trim(0, 9.051, 0.107, 8.899, 7.792, 0.542, white)
    for (const x of [-2.76, 0, 2.76]) {
      screen(g, x, 1.19, 0.104, 2.31, 2.23, 2, 2)
      screen(g, x, 5.33, 0.099, 2.31, 2.672, 2, 2)
      g.trim(x, 5.079, 0.155, 2.61, 0.245, 0.41, stone)
      for (const s of sides) g.trim(x + s * 1.247, 5.13, 0.134, 0.217, 2.99, 0.343, white)
      screen(g, x, 9.42, 0.41, 2.22, 6.927, 2, 4, 0x354953)
      g.trim(x, 9.34, 0.509, 0.141, 7.092, 0.31, white)
    }
    for (const x of [-4.13, -1.38, 1.38, 4.13]) {
      g.trim(x, 0.78, 0.19, 0.364, 2.81, 0.545, stone)
      g.trim(x, 9.05, 0.396, 0.464, 7.69, 0.716, white)
    }
    g.trim(0, 3.432, 0.204, 9.914, 0.371, 0.682, white)
    g.trim(0, 8.059, 0.221, 8.767, 0.251, 0.547, stone)
    g.trim(0, 8.591, 0.569, 10.021, 0.34, 1.45, white)
    g.trim(0, 8.876, 1.25, 10.041, 0.18, 0.21, stone)
    g.trim(0, 9.052, 0.172, 8.644, 0.388, 0.711, white)
    g.trim(0, 16.347, 0.258, 8.61, 0.641, 0.875, white)
    for (const x of units) {
      g.trim(x, 8.94, 0.874, 0.999, 0.71, 0.508, 0xb5b4ae)
      g.trim(x, 9.041, 1.134, 0.64, 0.521, 0.038, dark)
      for (let j = -2; j <= 2; j++) g.trim(x + j * 0.106, 9.051, 1.163, 0.026, 0.508, 0.026, stone)
    }
    for (const s of sides) g.trim(s * 4.58, 9.13, 0.189, 0.56, 7.423, 0.474, brick)
  })
}

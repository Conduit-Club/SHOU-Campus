import { sides } from './details.js'

export const porcelain = 0xe2dfd6,
  metal = 0x535b5f,
  cap = 0xb3b2ac
export const plinth = 9.54,
  level = 4.45,
  cornice = plinth + 6 * level

// Paired lights with an opening upper leaf, on a separate projecting
// sill. The stone piers continue past both storeys of the base.
export function labWindow(g, x, y, w, h, tone = 0x435867, mullions = 2) {
  g.trim(x, y - 0.098, 0.046, w + 0.206, h + 0.214, 0.161, metal)
  g.pane(x, y, 0.134, w, h, 0.084, tone)
  g.trim(x, y + h * 0.698, 0.188, w, 0.076, 0.083, metal)
  for (let i = 1; i < mullions; i++) g.trim(x + w * (i / mullions - 0.5), y, 0.18, 0.072, h, 0.106, metal)
  g.trim(x, y - 0.17, 0.154, w + 0.41, 0.131, 0.352, cap)
}
export function lowerBay(g, x, w, door = false) {
  if (!door) labWindow(g, x, 1.26, w, 2.75, 0x334858, w > 2.24 ? 3 : 2)
  labWindow(g, x, 5.71, w, 2.62, 0x465c68, w > 2.24 ? 3 : 2)
  if (!door) g.trim(x, 4.18, 0.082, w + 0.29, 0.081, 0.169, cap)
  g.trim(x, 8.57, 0.083, w + 0.29, 0.171, 0.221, porcelain)
}

export function endCrown(g, w) {
  const unit = w / 2
  // The upper square is outlined twice, with four short returns
  // around a projecting central tablet.
  g.trim(0, 31.41, 0.09, w + 0.96, 8.53, 0.25, 0xb8b6af)
  g.trim(0, 31.79, 0.255, w + 0.12, 7.79, 0.171, metal)
  g.pane(0, 32.31, 0.38, w - 0.82, 6.81, 0.129, 0x40515b)
  g.trim(0, 33.54, 0.512, w * 0.355, 4.46, 0.33, 0xbdbbb2)
  for (const s of sides) {
    g.trim(0, 35.54 + s * 3.39, 0.456, w, 0.384, 0.311, porcelain)
    g.trim(s * (unit - 0.19), 32.49, 0.456, 0.38, 6.55, 0.311, porcelain)
    for (const k of sides) {
      g.trim(s * (unit - 0.757), 35.48 + k * 2.44, 0.489, 0.78, 0.461, 0.227, cap)
      g.trim(s * unit * 0.598, 35.63 + k * 2.62, 0.474, 0.28, 1.47, 0.22, cap)
    }
  }
}

// Five storeys sit between the paired stone base and the square
// crown of each tower. On the external return the surround is wider.
export function endWindows(g, width, across) {
  const w = across ? 8.19 : 5.92
  const pitch = (w - 0.58) / 3
  for (const s of sides) {
    const u = s * (width / 2 - 0.87)
    g.trim(u, plinth, 0.162, 1.45, 32.06, 0.52, 0x646773)
    g.trim(s * (width / 2 - 1.71), plinth, 0.26, 0.28, 31.31, 0.31, 0xacada9)
    g.trim(s * (w / 2 + 0.39), plinth, 0.2, 0.273, 30.64, 0.377, porcelain)
    g.trim(s * (w / 2 + 0.742), plinth, 0.076, 0.21, 30.64, 0.185, metal)
  }
  g.trim(0, plinth, 0.058, w + 0.51, 21.8, 0.133, metal)
  for (let i = -1; i <= 1; i++) {
    const x = i * pitch
    g.pane(x, plinth, 0.171, pitch - 0.218, 21.73, 0.139, 0x354b59)
    g.trim(x, plinth, 0.247, 0.083, 21.83, 0.108, metal)
    for (let j = 0; j < 5; j++) {
      const y = plinth + 4.36 * j
      g.trim(x, y, 0.244, pitch - 0.04, 0.505, 0.129, 0x686b70)
      g.trim(x, y + 3.16, 0.292, pitch - 0.04, 0.098, 0.094, metal)
    }
  }
  for (let i = -1.5; i <= 1.5; i++) g.trim(i * pitch, plinth, 0.26, 0.217, 21.88, 0.311, cap)
  endCrown(g, w)
  for (const y of [31.18, 39.95, 40.33]) g.trim(0, y, 0.261, w + 1.22, 0.263, 0.422, porcelain)
}

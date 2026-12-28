import { PI } from './geometry.js'
import { sides } from './details.js'

const lime = 0xece8df,
  sill = 0xcfc9c1,
  blue = 0x35475b,
  frame = 0x4c5356,
  glass = 0x394c56,
  panel = 0x646667

// Looking south from the service road in DJI_0049 (00:22–00:32), the
// two pale stair towers stand forward of the grey window surrounds.
// The shadow down the middle is a deep return with two windows per
// storey. Its width matches the narrow roof valley on the opposite side.
function windowLight(g, x, y, z, w, h, colour = glass) {
  g.trim(x, y - 0.041, z, w + 0.13, h + 0.082, 0.088, frame)
  g.pane(x, y, z + 0.048, w, h, 0.068, colour)
  g.trim(x, y + h * 0.73, z + 0.086, w, 0.039, 0.066, frame)
  g.trim(x, y - 0.12, z, w + 0.21, 0.09, 0.28, sill)
}

function stairHead(g, x, h, top, step) {
  const width = 6.23
  const y0 = h - step * 3
  g.trim(x, 0.081, -1.23, width, h - 0.081, 2.54, lime)
  g.trim(x, y0, -2.44, width + 0.42, top - y0 - 0.31, 5.87, 0xe5e1d9)
  g.trim(x, top - 0.39, -2.44, width + 0.57, 0.37, 6.01, blue)
  g.trim(x, top - 0.018, -2.44, width + 0.61, 0.063, 6.05, 0xb9b9ad)
  g.trim(x, top + 0.032, -2.44, width + 0.21, 0.044, 5.68, 0x717578)
  // Horizontal joints serve the lower nine floors. A square inset
  // with two crossing pairs of strips spans the upper blank wall.
  for (let k = 1; k <= 9; k++) {
    const y = k * step
    g.trim(x, y - 0.037, 0.061, width + 0.059, 0.112, 0.112, blue)
    for (const s of sides) g.trim(x + (s * width) / 2, y - 0.037, -1.167, 0.083, 0.112, 2.44, blue)
    if (k < 9)
      for (const s of sides)
        windowLight(g, x + s * 1.91, y + 1.23, 0.088, 1.02, 1.17, k % 4 === 1 ? 0x435662 : 0x33434d)
  }
  for (const y of [h + 0.31, h + 0.58, h + 2.2]) g.trim(x, y, 0.496, width + 0.43, 0.045, 0.052, sill)
  const mid = y0 + 4.39
  g.trim(x, mid - 1.91, 0.52, 3.69, 3.82, 0.137, 0xc5c4b8)
  g.trim(x, mid - 1.78, 0.604, 3.45, 3.57, 0.041, 0xece9dd)
  for (const s of sides) {
    g.trim(x + s * 0.84, mid - 1.61, 0.628, 0.09, 3.22, 0.111, blue)
    g.trim(x, mid + s * 0.77 - 0.044, 0.628, 3.27, 0.088, 0.109, blue)
    g.pane(x + s * 3.341, h + 0.66, -2.62, 0.08, 1.22, 0.67, glass)
  }
}

function returnWall(g, h, step) {
  const half = 3.54
  g.trim(0, 0.079, -2.23, 2 * half, h - 0.088, 0.876, sill)
  for (const s of sides) {
    g.trim(s * half, 0.08, -1.28, 0.338, h + 0.32, 2.82, lime)
    g.trim(s * half, h + 0.37, -1.77, 0.37, 0.124, 3.84, lime)
  }
  for (let k = 1; k < 12; k++) {
    const y = k * step
    g.trim(0, y, -1.23, half * 2 - 0.12, 0.298, 1.33, k === 1 ? 0x818080 : 0x484d4e)
    for (const s of sides) {
      windowLight(g, s * 2.16, y + 1.08, -1.75, 1.29, 1.24)
      if (k === 1) continue
      // Short condensate returns visible beside the two windows.
      const x = s * (k % 3 === 0 ? 0.64 : 0.87)
      g.trim(x, y + 1, -1.571, 0.42, 0.66, 0.412, 0xd6d5cb)
      g.trim(x, y + 1.19, -1.355, 0.319, 0.206, 0.053, 0x8d958f)
      g.trim(x, y + 0.621, -1.489, 0.047, 0.418, 0.049, frame)
      g.trim(s * 1.87, y + 0.58, -1.49, 3.745 - 2 * Math.abs(x), 0.054, 0.066, frame)
      g.trim(s * 2.95, y + 0.58, -1.49, 0.057, 0.54, 0.068, frame)
    }
  }
}

function bays(g, side, outer, step, h) {
  const a = outer ? 16.09 : 3.71,
    b = outer ? 22.43 : 8.99
  const x = (side * (a + b)) / 2,
    n = outer ? 3 : 2
  const width = b - a,
    vertical = side * (outer ? b - 0.81 : a + 0.81)
  g.trim(x, 0.079, -1.42, width + 0.033, h - 0.079, 2.48, lime)
  g.trim(vertical, 0.16, -0.091, 1.62, 10 * step - 0.16, 0.29, panel)
  g.trim(x, 0.098, -0.081, width + 0.021, step * 2 - 0.09, 0.289, panel)
  g.trim(x, 9 * step, -0.081, width + 0.021, step * 1.146, 0.289, panel)
  const centres = outer ? [16.83, 18.46, 20.11] : [5.92, 7.67]
  for (let k = 0; k < 12; k++) {
    const grey = k < 2 || k === 9
    const y = k * step
    if (k % 2 === 0) g.trim(x, y + 0.089, -0.17, width, 0.044, 0.063, 0xc9c6c0)
    for (let j = 0; j < n; j++) {
      const u = centres[j] * side
      windowLight(g, u, y + 1.03, grey ? 0.094 : -0.143, 0.832, 1.39, (k + j) % 4 === 1 ? 0x475c64 : glass)
      if (grey) g.trim(u, y + 1.013, 0.212, 0.067, 1.47, 0.066, frame)
    }
  }
}

export function twinFront(g, w, d, h, top) {
  const step = h / 12
  g.frame(0, -d / 2, PI, () => {
    returnWall(g, h, step)
    for (const s of sides) {
      stairHead(g, (s * w) / 4, h, top, step)
      for (const outer of [true, false]) bays(g, s, outer, step, h)
      // Deep slots beside the projecting cores leave an exposed slab
      // edge on each floor, right up to the cap below the tiles.
      for (const u of [8.98, 15.71]) {
        for (let k = 1; k <= 12; k++) g.trim(s * u, k * step - 0.14, -1.41, 1.42, 0.195, 2.316, lime)
      }
      for (let k = 0; k < 12; k++) windowLight(g, s * 23.18, k * step + 1.17, -1.581, 0.89, 1.21)
    }
  })
}

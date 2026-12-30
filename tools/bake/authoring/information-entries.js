import { PI } from './geometry.js'
import { glassDoors } from './architecture.js'
import { sides } from './details.js'
import { entrySteps } from './entry-steps.js'
import { sign } from './materials.js'
import { information } from './research-plan.js'
import { informationDoors, laboratorySill as sill } from './information-plan.js'
import { labWindow, lowerBay, metal, porcelain, cap } from './information-windows.js'
import { tiledRim } from './information-roof.js'

const bronze = 0x69584b
function portal(g, east) {
  const w = east ? 10.67 : 7.79,
    d = east ? 4.89 : 3.24,
    bays = east ? 3 : 2
  g.pane(0, sill, 0.175, w, 8.29, 0.236, 0x364b5a)
  for (let i = -bays; i <= bays; i++) g.trim(((w / 2 - 0.17) * i) / bays, sill, 0.342, 0.089, 8.32, 0.147, metal)
  for (const y of [3.94, 5.88, 7.42, 8.43]) g.trim(0, y, 0.36, w, 0.122, 0.198, metal)
  glassDoors(g, 2.57 * bays, sill, 0.566, 3.58, bays)
  for (const side of sides) {
    const x = (w / 2 - 0.26) * side
    g.trim(x, 0.056, 0.42, 0.879, 8.76, 1.277, porcelain)
    g.trim(x, sill, 0.98, 0.792, 0.57, 0.329, cap)
    for (let j = 1; j <= 7; j++) g.trim(x, j + 0.13, 1.062, 0.851, 0.024, 0.048, cap)
    g.trim(x * 0.821, 4.238, d / 2, 0.191, 0.264, d, metal)
    g.beam('metal', [x * 0.821, 6.55, 0.372], [x * 0.821, 4.48, d - 0.31], 0.063, 0.076, cap)
  }
  g.trim(0, 8.44, 0.416, w + 0.47, 0.614, 1.298, porcelain)
  const cover = w - 1.03
  g.pane(0, 4.32, d / 2, cover, 0.124, d, 0x536269)
  for (let i = -bays - 1; i <= bays + 1; i++)
    g.trim((cover * i) / (2 * bays + 2), 4.216, d / 2, 0.088, 0.221, d, metal)
  g.trim(0, 4.15, d, cover + 0.131, 0.252, 0.162, bronze)
  g.trim(0, 4.402, d, cover + 0.149, 0.067, 0.183, cap)
  if (east) {
    g.trim(0, 4.919, 0.518, 8.573, 1.28, 0.341, bronze)
    sign(g, 'informationName', 0, 5.114, 0.712, 7.24, 0.911)
  }
}

function smallDoor(g, w) {
  const opening = w - 0.68
  g.trim(0, 0.067, 0.248, w, 3.99, 0.574, 0x898783)
  glassDoors(g, opening, sill, 0.613, 3.36)
  for (const s of sides) {
    g.trim(s * (w / 2 - 0.124), sill, 0.576, 0.28, 3.621, 0.421, porcelain)
    g.trim(s * (w / 2 - 0.224), 3.826, 1.019, 0.092, 0.137, 1.71, metal)
  }
  g.trim(0, 3.951, 1.06, w + 0.5, 0.18, 1.97, cap)
  g.trim(0, 4.131, 1.06, w + 0.67, 0.079, 2.07, porcelain)
}

export function informationEntries(g) {
  for (const [key, [x, z, a, width, front]] of Object.entries(informationDoors)) {
    g.frame(x, z, a, () => {
      const ramps = key === 'east' ? [-1] : key === 'yard' ? [1] : []
      entrySteps(g, {
        width,
        front,
        count: 2,
        top: sill,
        ramps,
        rails: false,
        landing: ramps.length ? 0xb9aa96 : 0xc5c1b7,
      })
      if (ramps.length) portal(g, key === 'east')
      else smallDoor(g, Math.min(3.45, width - 0.14))
    })
  }
}

function gallery(g, n, pitch, third, door = -1) {
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * pitch
    lowerBay(g, x, Math.min(2.68, pitch - 1.074), i === door)
    if (third) labWindow(g, x, 9.921, pitch - 1.223, 1.798)
  }
  const w = pitch * n
  for (let i = 0; i <= n; i++) {
    const x = pitch * i - w / 2
    g.trim(x, 0.078, 0.164, 0.437, third ? 11.86 : 9.12, 0.522, porcelain)
    g.trim(x, 0.65, 0.189, 0.501, 0.24, 0.58, cap)
    g.trim(x, 8.66, 0.19, 0.651, 0.462, 0.58, cap)
  }
  for (const y of [0.167, 4.745, 9.072]) g.trim(0, y, 0.114, w + 0.5, 0.27, 0.494, cap)
  g.trim(0, 9.342, 0.135, w + 0.74, 0.158, 0.561, porcelain)
}

export function laboratoryWing(g) {
  const [wing, h] = information.parts[6]
  g.prism('stone', wing, 0.056, h - 0.671, 0xcac3b5, 'tile', 0x868980)
  g.frame(11.9, -24.15, -PI / 2, () => {
    // Seven lights from the north wall to the back of the high slab.
    gallery(g, 7, 28.3 / 7, false, 4)
    g.trim(0, 9.5, 0, 28.58, 0.22, 0.412, porcelain)
  })
  g.frame(19.95, -38.3, PI, () => {
    gallery(g, 4, 16.1 / 4, false)
    g.trim(0, 9.5, 0, 16.23, 0.22, 0.412, porcelain)
  })
  g.frame(42.4, -19.25, PI / 2, () => {
    for (const x of [-7.013, 7.947]) lowerBay(g, x, 2.468)
    for (const x of [-9.57, 9.57]) g.trim(x, 0.13, 0.121, 0.77, 8.93, 0.724, porcelain)
    g.trim(0, 9.046, 0.051, 20.57, 0.51, 0.88, cap)
    g.trim(0, 9.556, 0.077, 20.92, 0.164, 1.03, porcelain)
  })
  // Four rows on the low roof stop at the hipped end of the wing.
  for (const [z, n] of [
    [-15.11, 9],
    [-18.67, 10],
    [-22.23, 10],
    [-25.79, 9],
  ]) {
    const w = 2.46 * n
    g.trim(27.94, 9.107, z, w + 0.22, 0.184, 2.42, cap)
    g.pane(27.94, 9.291, z, w, 0.079, 2.157, 0x415867)
    for (let j = -n; j <= n; j++) g.trim(27.94 + j * 1.23, 9.37, z, 0.061, 0.046, 2.18, cap)
  }
  for (const x of [14.64, 24.66]) {
    g.trim(x, 9.108, -32.92, 2.59, 0.477, 6.47, 0xb7b6ae)
    for (let j = -1; j <= 1; j++) g.trim(x, 9.585, -32.92 + 1.916 * j, 1.97, 0.093, 1.59, metal)
  }

  // The small end hall is one floor taller. Its west wall only
  // becomes visible above the two-storey roof.
  const [hall, high] = information.parts[5]
  g.prism('stone', hall, 0.047, 11.98, 0xd8d1c5)
  g.frame(37.95, -40.6, PI, () => gallery(g, 5, 3.98, true, 4))
  g.frame(47.9, -35, PI / 2, () => gallery(g, 3, 11.2 / 3, true))
  g.frame(45.15, -29.4, 0, () => gallery(g, 1, 5.5, true))
  g.frame(35.2, -29.4, 0, () => {
    for (let j = -1.5; j <= 1.5; j++) labWindow(g, 3.64 * j, 9.89, 2.38, 1.82)
  })
  g.frame(28, -35, -PI / 2, () => {
    for (let j = -1; j <= 1; j++) labWindow(g, j * 3.64, 9.89, 2.35, 1.82)
  })
  tiledRim(g, 37.95, -35, 21.01, 12.22, 12.29, high - 12.29, 2.61)
  g.trim(37.95, 12.312, -35, 12.38, 0.277, 4.628, cap)
  g.pane(37.95, 12.589, -35, 12, 0.081, 4.28, 0x465464)
  for (let i = -5; i <= 5; i++) g.trim(37.95 + i * 1.182, 12.67, -35, 0.081, 0.064, 4.29, cap)
}

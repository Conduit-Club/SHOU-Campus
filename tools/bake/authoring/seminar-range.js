import { PI } from './geometry.js'
import { span } from './fabric.js'
import { glassDoors, parapet, course } from './architecture.js'
import { entrySteps, switchback } from './entry-steps.js'
import { attic, corner, doubleBay, lectureLight, lectureNumber, vertical } from './lecture-windows.js'
import { pondPoint, secondWalls, cornerRoom, stairBox, stairBack, shoreDoor } from './first-plan.js'

const brick = 0x746e69,
  iron = 0x414749,
  stone = 0xc3bcb0

function shoreEntry(g) {
  g.frame(shoreDoor, 22.13, 0, () => {
    const top = 1.063
    glassDoors(g, 5.573, top, 0.113, 3.033, 3)
    g.trim(0, 4.139, 0.972, 6.463, 0.236, 1.967, stone)
    g.trim(0, 4.119, 1.952, 6.514, 0.147, 0.088, iron)
    for (const s of [-1, 1]) g.trim(s * 2.934, top, 0.109, 0.363, 3.058, 0.319, 0x645d58)
    entrySteps(g, { width: 7.32, count: 7, front: 1.943, run: 0.353, top, openSide: 1 })
  })
  // The handrails double back to the same flight. Their east ends are
  // hidden behind the bamboo in the long view across the pond.
  switchback(g, {
    landing: -4.415,
    turn: 3.618,
    foot: -2.52,
    depth: 1.728,
    z: 23.209,
    top: 1.063,
    mid: 0.573,
    pad: 1.728,
  })
  g.guard([-4.415, 22.131], [-4.415, 22.345])
}

function curtain(g, w, y, h, n, m) {
  g.pane(0, y, 0.027, w, h, 0.127, 0x69838e)
  for (let j = 0; j <= n; j++) g.trim((j / n - 0.5) * w, y, 0.114, 0.072, h, 0.11, iron)
  for (let j = 0; j <= m; j++) {
    const a = y + (j * h) / m
    g.trim(0, a, 0.148, w, 0.081, 0.115, iron)
    if (j % 2 && j < m) g.trim(0, a + 0.048, 0.102, w, h / m - 0.092, 0.039, 0x9ba8a9)
  }
}

function southCorner(g) {
  g.prism('brick', cornerRoom, -0.017, 13.958, brick, 'pave', stone)
  parapet(g, cornerRoom, 13.94, stone, 0.154, 0.244)
  g.prism('brick', stairBack, 13.937, 4.2, brick, 'pave', stone)
  parapet(g, stairBack, 18.137, stone, 0.147, 0.262)
  g.frame(0, 22.13, 0, () => {
    for (const y of [2.12, 6.272, 10.309]) {
      g.pane(0.423, y, 0.031, 6.235, 2.848, 0.129, 0x38414a)
      g.trim(0.423, y + 0.246, 0.143, 6.25, 0.341, 0.291, stone)
      for (const h of [0.693, 0.984, 1.271]) g.trim(0.423, y + h, 0.184, 6.25, 0.054, 0.069, iron)
      for (let i = -2; i <= 2; i++) g.trim(0.423 + 1.317 * i, y + 0.576, 0.178, 0.062, 0.738, 0.066, iron)
    }
    for (let j = 0; j < 3; j++) g.trim(0.644, 14.239 + j * 0.337, -0.197, 6.939, 0.042, 0.068, iron)
    for (let i = -2; i <= 2; i++) g.trim(0.644 + 1.69 * i, 14.189, -0.197, 0.064, 0.802, 0.069, iron)
  })
  g.prism('glass', stairBox, 0.025, 21.577, 0x445b67, 'roof', 0x928c81)
  parapet(g, stairBox, 21.602, 0x7c736e, 0.168, 0.273)
  g.frame(3.585, 18.35, 0, () => curtain(g, 7.91, 0.179, 21.396, 8, 12))
  g.frame(7.54, 16.13, PI / 2, () => curtain(g, 4.44, 0.179, 21.396, 5, 12))
  g.frame(3.585, 13.91, PI, () => curtain(g, 7.91, 18.52, 3.056, 8, 2))
  // The end of the long stair block is visible outside the mitre.
  g.frame(...pondPoint(121.729, 103.39), -PI / 4, () => {
    g.box('concrete', 0, 0, 0.901, 4.968, 13.158, 1.864, brick)
    g.frame(0, 1.833, 0, () => curtain(g, 4.968, 0.32, 12.671, 5, 7))
    for (const s of [-1, 1]) g.frame(s * 2.488, 0.932, (s * PI) / 2, () => curtain(g, 1.869, 0.328, 12.663, 2, 7))
    g.gateBlock(0, 0.965, 4.98, 1.903)
  })
}

function straightWalls(g) {
  g.frame(...pondPoint(0, 103.39), -PI / 4, () => {
    for (const x of [93.047, 100.241, 111.38, 118.39]) doubleBay(g, x)
    vertical(g, 105.77, 2.038, 2.177, 13.166, 6)
    lectureNumber(g, 90.913, 13.627, 0.126, 'hallTwo')
  })
  g.frame(...pondPoint(0, 69.3), (3 * PI) / 4, () => {
    for (const x of [93.427, 100.583, 107.828]) doubleBay(g, -x)
  })
  // The straight window bands also face the inner upper terrace.
  for (const [s, z] of [
    [-1, 91.77],
    [1, 80.92],
  ]) {
    g.frame(...pondPoint(95.838, z), s === 1 ? -PI / 4 : (3 * PI) / 4, () => {
      for (const x of [-3.1, 0, 3.1]) lectureLight(g, x, 11.103, 2.49, 2.455, 3)
    })
  }
}

function foldedWalls(g) {
  g.frame(0, 22.13, 0, () => {
    corner(g, -24.929, -19.476)
    doubleBay(g, -15.239)
    doubleBay(g, shoreDoor, true)
  })
  g.frame(0, -12.53, PI, () => {
    corner(g, 7.489, 11.506)
    for (const x of [-3.667, 3.658, 10.968, 18.289]) doubleBay(g, -x)
    g.trim(-0.74, 4.055, 0.384, 16.358, 1.79, 1.096, 0x614544)
    for (let j = 0; j < 9; j++) g.trim(-0.74, 4.08 + 0.206 * j, 0.987, 16.465, 0.092, 0.197, 0x8d5849)
    for (const x of [-6.52, 0.799, 7.961]) g.trim(x, 0.07, 0.568, 0.386, 4.12, 0.615, stone)
  })
  g.frame(0, -0.91, 0, () => {
    for (const x of [4.123, 11.327, 18.455]) doubleBay(g, x)
    for (let j = 0; j < 3; j++) vertical(g, 23 + 0.964 * j, 1.466, 0.553, 13.123, 5)
  })
}

export function seminarRange(g) {
  for (const [i, wall] of secondWalls.entries()) {
    g.prism('brick', wall, -0.018, 17.787, brick, 'solid', 0x7e7871)
    const out = i ? wall : wall.toReversed()
    // The top storey wraps the gables. Suppress its covered faces
    // behind the central skylight and the stair tower.
    for (const j of [0, 1, 2, 5]) {
      const a = out[j],
        b = out[(j + 1) % out.length]
      const row = (w) => g.frame(0, 0, 0, () => attic(g, -w / 2, w / 2, Math.max(2, Math.round(w / 6.893))), -0.45)
      if (i) span(g, a, b, row)
      else span(g, b, a, row)
    }
  }
  course(g, [secondWalls[0][4], secondWalls[0][5]], 0.071, 0.603, 0.182, stone, false)
  straightWalls(g)
  foldedWalls(g)
  southCorner(g)
  shoreEntry(g)
}

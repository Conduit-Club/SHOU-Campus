import { len, mix2 } from './geometry.js'
import { courtLight } from './details.js'
import { eastStair, fourteenOpening, fourteenLights, stairHead } from './fourteen-plan.js'

const wall = 0xe4dfd3,
  cap = 0xb5b4ac,
  rail = 0x764539,
  stone = 0xb7b5ac
const { x, z, half, door, west, returnX, steps, lower, run, rise, landing } = eastStair
const top = 0.083,
  mid = top - steps * rise,
  base = mid - lower * rise
const width = 0.222,
  end = stairHead + landing

function parapet(g, a, b) {
  const n = Math.ceil(len(a, b) / 1.57)
  const pad = width / 2 / len(a, b)
  const from = mix2(a, b, -pad),
    to = mix2(a, b, 1 + pad)
  g.line('solid', from, to, base - 0.21, 0.44 - base, width, wall)
  g.line('stone', from, to, 0.229, 0.075, width + 0.043, cap)
  for (let j = 0; j < n; j++) {
    const [u, v] = mix2(a, b, j / n)
    g.trim(u, 0.302, v, 0.052, 0.814, 0.052, rail)
    g.trim(u, 0.305, v, 0.104, 0.06, 0.104, rail)
  }
  for (const y of [0.556, 0.814, 1.106]) g.line('metal', a, b, y, 0.044, 0.049, rail)
}

function closedDoor(g) {
  // The small widening of the landing is on the inside of the L.
  // The view ends here. There is no route through the court wall.
  const u = (west + returnX) / 2
  g.frame(u, door - width / 2, Math.PI, () => {
    g.trim(0, base, 0.036, 1.946, 2.334, 0.116, 0x3f4a49)
    for (const side of [-1, 1]) {
      const p = side * 0.442
      g.trim(p, base + 0.033, 0.104, 0.857, 2.211, 0.049, 0x677371)
      for (let j = 0; j < 8; j++) g.trim(p, base + 0.259 + j * 0.057, 0.131, 0.661, 0.027, 0.025, 0x3d4845)
      g.trim(0.105 * side, base + 0.802, 0.159, 0.041, 0.362, 0.074, 0xb2aa95)
    }
    g.trim(0, base + 2.32, 0.112, 2.112, 0.108, 0.22, cap)
    g.trim(0, base + 0.008, 0.447, 1.97, 0.018, 0.153, 0x474747)
    for (let j = -15; j <= 15; j++) g.trim(j * 0.062, base + 0.025, 0.447, 0.024, 0.008, 0.146, 0x858883)
  })
}

export function eastReturn(g) {
  g.group('第15小区 · 下沉楼梯', () => {
    const left = [x - half, end - 0.076],
      right = [x + half, end - 0.076]
    const rim = [left, ...fourteenOpening.slice(1, -1), right]
    g.guard(...rim)
    for (let i = 1; i < rim.length; i++) parapet(g, rim[i - 1], rim[i])
    g.trim(right[0], 0.302, right[1], 0.052, 0.814, 0.052, rail)

    g.tread(x, -0.01, stairHead + landing / 2, 2 * half, 0.01 + top, landing, 0xcdc7b9, 'stone')
    g.trim(x, top, end - 0.411, 1.99, 0.009, 0.294, 0x995b4c)
    for (let i = -1; i <= 1; i++) g.trim(x, top + 0.009, end - 0.411 + i * 0.082, 1.986, 0.005, 0.018, 0xb47961)
    // On the first run sixteen shadow lines are visible at half-metre
    // intervals. At the corner they turn west. Share the last riser
    // with the flat landing to avoid a double step along the seam.
    const tread = (u, v, w, d, y) => g.tread(u, y - rise - 0.057, v, w, rise + 0.057, d, stone, 'stone')
    for (let i = 1; i < steps; i++) tread(x, stairHead - (i - 0.5) * run, 2 * half, run, top - i * rise)
    tread(x, z, 2 * half, 2 * half, mid)
    for (let i = 1; i < lower; i++) tread(x - half - (i - 0.5) * run, z, run, 2 * half, mid - i * rise)
    const junction = x - half - (lower - 1) * run
    tread((junction + west) / 2, z, junction - west, 2 * half, base)
    tread((returnX + west) / 2, (z + half + door) / 2, returnX - west, door - (z + half), base)
    closedDoor(g)
    const a = x - half - 0.157,
      b = -61.46
    g.tread((a + b) / 2, 0.018, end + 2.105, b - a, top - 0.018, 4.21, 0x857e77, 'pavers')
    for (const u of [a + 0.042, b - 0.042]) g.trim(u, top, end + 2.11, 0.084, 0.022, 4.22, cap)
    g.trim((a + b) / 2, top, end + 4.17, b - a, 0.022, 0.089, cap)
  })
  g.group('第15小区 · 庭灯', () => {
    for (const p of fourteenLights) courtLight(g, ...p)
  })
}

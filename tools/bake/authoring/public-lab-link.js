import { PI } from './geometry.js'
import { shopfront } from './architecture.js'
import { sign, signMaterial } from './materials.js'
import { labAxis, linkHalf, linkTop, soffit } from './public-lab-plan.js'

const sides = [-1, 1],
  ash = 0x716b64,
  cream = 0xe4e2d7,
  ledge = 0xbab4a6,
  steel = 0x495055
const post = 5.44,
  edge = 15.51

function bridgeWindows(g, side) {
  // Three large lights between the pale uprights, with narrow end
  // windows in the darker returns. The parapet steps up at the posts.
  g.frame(0, 9.5 * side, side === 1 ? 0 : PI, () => {
    for (const y of [5.49, 9.93]) {
      for (const [x, w] of [
        [-7.67, 5.31],
        [0, 8.38],
        [7.67, 5.31],
      ]) {
        g.pane(x, y, 0.132, w, 3.28, 0.19, 0x40505a)
        const count = Math.round(w / 1.42)
        for (let i = 0; i < count; i++) {
          const u = x + w * ((i + 0.5) / count - 0.5)
          g.unit(
            i === 1 && side < 0 ? 'hot' : 'pane',
            u,
            y + 0.09,
            0.248,
            w / count - 0.078,
            3.08,
            0.065,
            i % 3 ? 0x546770 : 0x3e525b
          )
          g.trim(u + w / count / 2, y, 0.282, 0.059, 3.28, 0.068, steel)
        }
        for (const dy of [0.86, 2.65]) g.trim(x, y + dy, 0.292, w, 0.075, 0.066, steel)
      }
      for (const s of sides) {
        g.trim(s * 12.63, y - 0.15, 0.09, 2.08, 2.17, 0.29, cream)
        g.pane(s * 12.63, y + 0.05, 0.248, 1.69, 1.76, 0.086, 0x46525b)
        g.trim(s * 12.63, y + 0.03, 0.322, 0.067, 1.85, 0.07, steel)
      }
    }
    for (const [y, h] of [
      [soffit, 0.36],
      [8.77, 1.18],
      [13.21, 0.68],
    ])
      g.box('stone', 0, y, 0.18, 21.31, h, 0.46, cream)
    for (const x of [-10.73, -4.61, 4.61, 10.73]) {
      g.trim(x, soffit, 0.32, 0.83, linkTop - soffit + 0.55, 0.72, cream)
      g.trim(x, linkTop + 0.55, 0.19, 0.96, 0.13, 1.08, ledge)
    }
    for (const s of sides) {
      g.box('brick', s * 14.29, soffit, 0.24, 2.55, 8.47, 0.91, ash)
      g.trim(s * 14.29, 13.61, 0.24, 2.69, 0.18, 1.14, ledge)
    }
  })
}
function bridge(g) {
  g.box('brick', 0, soffit, 0, 2 * linkHalf, linkTop - soffit - 0.31, 19, ash)
  g.box('tile', 0, linkTop - 0.31, 0, 2 * linkHalf, 0.31, 19, 0xb8b3a7)
  g.trim(0, soffit - 0.078, 0, 2 * linkHalf, 0.14, 19.04, 0xbcbcb6)
  for (const s of sides) {
    bridgeWindows(g, s)
    g.trim(s * 10.73, linkTop, 0, 0.53, 0.66, 18.97, ledge)
    g.trim(0, linkTop, s * 9.27, 21.52, 0.35, 0.46, ledge)
    g.trim(0, linkTop + 0.34, s * 9.27, 21.52, 0.09, 0.59, cream)
    g.trim(s * post, soffit - 0.116, 0, 0.33, 0.162, 18.97, ledge)
  }
  // Narrow service light and the stepped channel around its kerb.
  g.box('stone', 0, linkTop, -3.55, 18.7, 0.38, 4.96, ledge)
  g.pane(0, linkTop + 0.38, -3.55, 18.12, 0.12, 4.46, 0x515356)
  for (let i = -6; i <= 6; i++) g.trim(i * 1.48, linkTop + 0.49, -3.55, 0.075, 0.097, 4.51, steel)
  for (let i = -2; i <= 2; i++) g.trim(0, linkTop + 0.49, -3.55 + 1.09 * i, 18.23, 0.102, 0.056, steel)
  for (const z of [-7.9, -2.62, 2.62, 7.9]) {
    for (const x of [-10.22, -2.76, 2.76, 10.22]) {
      g.trim(x, 5.013, z, 1.73, 0.072, 0.35, steel)
      g.unit('illuminated', x, 5.001, z, 1.58, 0.04, 0.26, 0xfff2d5)
    }
  }
}

function portal(g) {
  const stone = 0xd7cec0,
    top = 7.58
  // The solid cheeks have different openings. Form them from jambs and
  // headers so their reveals are visible from the footway as well.
  for (const s of sides) {
    const run = (a, b, y, h) => g.box('stone', (s * (a + b)) / 2, y, 0, b - a, h, 1.16, stone)
    // The two white returns abut the brick wall. The low opening
    // in the screen is a window, with no route behind it to the lawn.
    g.box('stone', s * 23.468, 0.007, -1.141, 0.684, top - 0.007, 1.191, stone)
    g.trim(s * 23.469, top, -1.144, 0.817, 0.109, 1.264, cream)
    g.gateBlock(s * 23.468, -1.141, 0.684, 1.191)
    run(edge, 18.12, 0, top)
    run(20.57, 23.81, 0, top)
    run(18.12, 20.57, 5.12, top - 5.12)
    if (s < 0) run(18.12, 20.57, 0, 2.71)
    else {
      run(18.12, 18.93, 0, 5.12)
      run(19.77, 20.57, 0, 5.12)
      for (const [y, h] of [
        [0, 0.85],
        [1.62, 0.78],
        [3.17, 0.78],
        [4.72, 0.4],
      ])
        run(18.93, 19.77, y, h)
    }
    g.gateBlock((s * (edge + 23.81)) / 2, 0, 23.81 - edge, 1.16)
    g.box('stone', s * post, 0, 0, 1.16, 5.14, 1.26, stone)
    g.trim(s * post, 1.17, 0, 1.22, 0.41, 1.32, 0x776d5e)
    g.trim(s * post, 0.057, 0, 1.266, 0.31, 1.37, ledge)
    g.gateBlock(s * post, 0, 1.266, 1.37)
    // Only the overhead ties cross the two side lanes.
    for (const x of [post, edge + 0.46]) g.trim(s * x, 5.18, -1.01, 0.42, 0.48, 1.41, ledge)
    for (let j = 0; j < 4; j++) g.trim(s * (7.16 + 2.21 * j), 5.042, 0, 0.78, 0.065, 0.33, steel)
  }
  g.box('stone', 0, 5.14, 0, 2 * edge, top - 5.14, 1.16, stone)
  g.trim(0, 5.08, 0, 2 * edge, 0.07, 1.24, ledge)
  g.trim(0, top, 0, 47.78, 0.109, 1.26, cream)
  for (const y of [5.72, 6.31, 6.91]) g.trim(0, y, 0.576, 47.58, 0.019, 0.014, 0xbbafa1)
  sign(g, 'labName', 0, 5.83, 0.623, 10.69, 1.16)
}
function sidePorch(g, s) {
  // North is the court. The raised pavement passes the recessed doors
  // and descends on a shallow return at each end.
  const x = (s * (linkHalf + 4.67)) / 2,
    w = linkHalf - 4.67
  g.tread(x, 0.002, 0, w, 0.201, 19.12, 0xb8afa2, 'pavers')
  for (const t of sides) {
    g.frame(x, t * 9.56, (-t * PI) / 2, () => {
      g.ramp(0, 1.61, 0, w, 0.203, 0.083, 0xb5ada1)
    })
    for (let k = 0; k < 3; k++) {
      g.trim(x, 0.201, t * (3.21 + k * 2.88), w, 0.008, 0.136, 0x979080)
    }
  }
  g.trim(s * 4.74, 0.08, 0, 0.132, 0.125, 19.12, ledge)
  for (const z of [-8.61, -2.96, 2.96, 8.61]) {
    for (const u of [post, 13.61]) {
      g.box('stone', s * u, 0.18, z, 0.816, 4.9, 0.865, 0xaaa397)
      g.trim(s * u, 0.18, z, 0.93, 0.57, 0.962, 0x8b8276)
      g.trim(s * u, 4.62, z, 1.06, 0.41, 1.15, ledge)
      g.gateBlock(s * u, z, 0.93, 0.962)
    }
  }
  g.frame(s * linkHalf, 0, (-s * PI) / 2, () => {
    for (const u of [-6.56, 6.56]) {
      g.trim(u, 0.93, 0.129, 4.7, 2.68, 0.29, cream)
      for (const x of [-1.46, 0, 1.46]) {
        g.pane(u + x, 1.11, 0.27, 1.382, 2.35, 0.142, 0x384e57)
        g.trim(u + x, 2.75, 0.35, 1.38, 0.05, 0.08, steel)
      }
    }
    g.trim(0, 0.19, 0.18, 6.24, 4.13, 0.48, 0xb8b2a9)
    shopfront(g, 5.83, 0.203, 0.48, 3.33, s + 1, true)
    g.trim(0, 3.59, 0.49, 6.21, 0.19, 0.71, ledge)
    g.unit('illuminated', 0, 3.55, 0.74, 3.54, 0.05, 0.12, 0xffedc4)
  })
}
export function labLink(g) {
  signMaterial(g.mats, 'labName', '公共实验楼', '#484238', 'Microsoft YaHei, sans-serif', 209)
  g.group('公共实验室 · 跨学海路连楼', () => g.frame(labAxis, 265, 0, () => bridge(g)))
  g.group('公共实验室 · 南面三跨门框', () => g.frame(labAxis, 276.24, 0, () => portal(g)))
  g.group('公共实验室 · 廊下两侧人行道', () =>
    g.frame(labAxis, 265, 0, () => {
      for (const s of sides) sidePorch(g, s)
    })
  )
}

import { PI } from './geometry.js'
import { course, edges, parapet, splitRoof, condensers, glassDoors } from './architecture.js'
import { ribbon } from './faculty-plan.js'
import { sitePoint } from './research-plan.js'
import { labMoon } from './west-plan.js'
import { cream, grey, sill, steel, slate, windowBay, outdoorUnit, letter } from './life-details.js'
import { sides } from './details.js'
import { sign, signMaterial } from './materials.js'

const terrace = 9.038,
  eave = 12.81
// The stair windows mark half-landings. On both towers the tall strip
// lies to the north of the square light, even though the returns swap ends.
export function stairHead(g, tower, bay, north) {
  const { ring, x, z, w, h } = tower
  const deck = h - 0.694
  g.prism('stone', ring, -0.02, deck + 0.02, 0xaaa69c, 'concrete', north ? 0x93937b : 0x727478)
  parapet(g, ring, deck, cream, 0.23, 0.604)
  g.frame(x - w / 2, z, -PI / 2, () => {
    const u = -2.23
    g.trim(u, 0.13, 0.081, 1.19, 15.12, 0.27, cream)
    for (let j = 0; j < 4; j++) {
      const y = 1.037 + j * 3.84
      g.pane(u, y, 0.223, 0.854, 2.94, 0.086, j % 2 ? 0x42545c : 0x4d606b)
      g.trim(u, y + 1.04, 0.288, 0.86, 0.08, 0.066, steel)
      g.trim(u, y + 2.89, 0.291, 0.86, 0.065, 0.08, steel)
    }
    windowBay(g, 2.792, 12.92, 1.161, 2.286, 1)
    g.trim(u - 0.953, 15.02, 0.388, 3.36, 0.576, 0.979, cream)
    g.trim(u - 0.945, 14.69, 0.31, 3.33, 0.376, 0.818, 0x898884)
    if (!north) outdoorUnit(g, 3.191)
  })
  // A two-storey open end bay runs from the actual gable to the
  // adjoining tower. The near edge carries a low solid parapet.
  g.frame(x - w / 2, bay.z, -PI / 2, () => {
    const s = north ? -1 : 1,
      d = bay.d
    g.trim(0, -0.02, -w / 2, d, 0.167, w, sill)
    for (const y of [4.393, 8.789]) {
      g.trim(0, y, -w / 2, d, 0.249, w, cream)
      g.trim(0, y + 0.249, -0.147, d, 0.738, 0.294, 0xb4b2a7)
      g.trim(0, y + 0.97, -0.15, d, 0.109, 0.36, cream)
      g.trim(s * (d / 2 - 0.148), y + 0.249, -w / 2, 0.296, 0.738, w, 0xb4b2a7)
      g.trim(s * (d / 2 - 0.15), y + 0.97, -w / 2, 0.35, 0.109, w, cream)
    }
    g.box('stone', s * (d / 2 - 0.264), 0.061, -0.303, 0.54, 8.8, 0.622, grey)
    // The upper opening faces the gallery, the lower one is glazed.
    g.frame(0.04, -w, 0, () => {
      windowBay(g, -s * 0.943, 1.247, 1.02, 2.46, 1)
      windowBay(g, s * 0.907, 1.247, 1.02, 2.46, 1)
      glassDoors(g, 1.93, 4.642, 0.081, 3.07)
    })
  })
}

function facade(g, l, n, inner, paired) {
  const pitch = l / n
  for (let j = 0; j < n; j++) {
    const u = (j + 0.5 - n / 2) * pitch
    const x = g.world(u, 0, 0)[0]
    if (inner && x < -303.47) continue
    const narrow = pitch < 3.05
    const w = narrow ? 1.12 : 1.973
    windowBay(g, u, 1.463, w, 2.392, narrow ? 1 : 2)
    g.trim(u, 1.097, 0.086, w + 0.285, 0.263, 0.152, cream)
    if (paired && j >= n - 2) {
      for (const s of sides) windowBay(g, u + s * 0.668, 5.889, 0.636, 1.976, 1)
    } else windowBay(g, u, 5.884, w, 1.986, narrow ? 1 : 2)
    g.trim(u, 5.528, 0.079, w + 0.282, 0.229, 0.141, cream)
    if (!inner && j < n - 1 && j % 4 !== 2) outdoorUnit(g, u + pitch * 0.37)
  }
}

function eastD(g) {
  for (const s of sides)
    for (const a of [1.987, 3.391, 4.818]) {
      windowBay(g, s * a, 6.07, 0.903, 1.83, 1)
    }
  glassDoors(g, 1.766, 5.06, 0.088, 2.472)
  g.trim(0, 7.503, 0.863, 2.091, 0.158, 1.91, cream)
  for (const s of sides) g.beam('metal', [s * 0.89, 7.491, 1.241], [s * 0.89, 6.831, 0.082], 0.067, 0.091, steel)
  letter(g, 'D', 6.131, 7.694, 0.196)
  signMaterial(g.mats, 'lifeEast', '国家水生动物病原库', '#f4ede0', 'KaiTi, STKaiti, serif', 112)
  sign(g, 'lifeEast', -0.2, 8.052, 0.19, 10.21, 0.789)
}

function upperLights(g, l, n, inner) {
  const pitch = l / n
  g.trim(0, terrace, 0.155, l, 0.421, 0.414, cream)
  for (let j = 0; j < n; j++) {
    const u = l * ((j + 0.5) / n - 0.5)
    const w = pitch - 0.626
    windowBay(g, u, 10.151, w, 1.682, w > 2 ? 3 : 2, false)
    for (let k = -3; k <= 3; k++) g.trim(u + k * 0.232, 9.361, 0.181, 0.153, 0.174, 0.084, 0x726e66)
    g.trim(u - pitch / 2 + 0.082, 9.235, 0.172, 0.163, 3.309, 0.29, cream)
    if (!inner && j % 3 === 1) {
      g.trim(u - 0.537, 9.8, 0.397, 1.114, 0.091, 0.787, sill)
      g.trim(u - 0.537, 9.886, 0.408, 1.061, 0.722, 0.644, 0xdadbd0)
      g.trim(u - 0.584, 9.993, 0.745, 0.712, 0.502, 0.045, 0x6f7370)
    }
  }
}

// C bends once before its terrace. D has a short flat roof at the
// end instead. The lower walls follow the surveyed masonry line,
// with separate, wider mitres for the eaves.
export function wing(g, { axis, ring, d }, folded) {
  const [x, z] = axis.at(-1)
  const yaw = folded ? labMoon.yaw : PI / 2
  const back = (v) => sitePoint({ x, z, yaw }, 0, -v)
  const cut = folded ? 6.22 : 5.68
  const ridge = [...axis.slice(0, -1), back(cut)]
  const upper = ribbon(ridge, d - 0.38).reverse()
  g.prism('brick', ring, -0.02, terrace + 0.02, grey, 'concrete', 0xb5b2a7)
  g.prism('stone', upper, terrace, eave - terrace, cream)
  course(g, ring, -0.02, 0.715, 0.299, sill)
  course(g, ring, 0.676, 0.141, 0.36, cream)
  course(g, ring, 8.725, 0.28, 0.27, sill)
  edges(g, ring, (l, i) => {
    if (i === ring.length - 1) return
    if (i === axis.length - 1) {
      if (!folded) eastD(g)
      return
    }
    const inner = folded ? i < 2 : i === 2
    const n = (folded ? [8, 8, 0, 6, 6] : [11, 0, 11])[i]
    // Two narrow pairs occupy the last bays below the C terrace.
    facade(g, l, n, inner, i === 1 && folded)
  })
  edges(g, upper, (l, i) => {
    if (i === upper.length - 1) return
    if (i === ridge.length - 1) {
      glassDoors(g, 1.91, terrace, 0.064, 2.576)
      g.trim(0, 11.637, 0.264, 2.17, 0.189, 0.689, cream)
      return
    }
    upperLights(g, l, (folded ? [8, 6, 0, 4, 6] : [9, 0, 9])[i], folded ? i < 2 : i === 2)
  })
  g.frame(x, z, yaw, () => {
    for (const s of sides) {
      const u = s * (d / 2 - 0.119)
      g.box('brick', u, terrace - 0.141, -cut / 2, 0.238, 0.844, cut, grey)
      g.trim(u, terrace + 0.689, -cut / 2, 0.34, 0.102, cut + 0.16, cream)
    }
    if (!folded) {
      g.box('brick', 0, terrace - 0.12, -0.115, d, 0.83, 0.23, grey)
      g.trim(0, terrace + 0.697, -0.117, d + 0.14, 0.112, 0.361, cream)
    } else {
      condensers(g, 2.83, -0.883, terrace, 5, 0, 1.087)
      condensers(g, -4.82, -3.859, terrace, 3, 0, 1.194)
    }
  })
  // Shorter ridge slots stand back from both hips.
  splitRoof(g, ridge, eave, 8.566, 1.395, 3.142, slate, true)
  if (folded) {
    g.trim(-307.26, 15.983, 32.64, 16.76, 0.141, 2.794, 0xd4cfc4)
    // Flat condenser screens in the elbow of the sloping roof.
    g.frame(-295.58, 29.66, PI / 4, () => {
      g.trim(0, 12.81, 0, 5.4, 2.281, 2.12, 0x71716a)
      g.trim(0, 15.084, 0, 5.85, 0.14, 2.21, sill)
      condensers(g, 0, 0, 15.213, 4, 0, 1.391)
    })
  }
}

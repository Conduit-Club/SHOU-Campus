import * as T from 'three'
import { canvas, texture, sign } from './materials.js'
import { PI } from './geometry.js'
import { shape } from './layout.js'

// The three shelters were added after DJI_0192. Match the later roof
// outlines and the notch in each low wall, facing the nearest walk.
export const collectionSites = [
  { name: '西体育场', x: -150.76, z: 423.56, yaw: 0, span: 13.91, depth: 4.39 },
  { name: '第一餐厅', x: 171.16, z: 382.83, yaw: PI / 2, span: 14.52, depth: 4.31 },
  { name: '求志路', x: 69.01, z: 487.51, yaw: -PI / 2, span: 15.68, depth: 3.6 },
]
const steel = 0x3a4249
const sill = 0.143
// One texture for the small instruction panels on both cheeks.
function panelMaterial(mats) {
  const c = canvas(768, 192)
  c.fillStyle = '#42494a'
  c.fillRect(0, 0, 768, 192)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for (const [i, [name, items, colour]] of [
    ['可回收物', '纸张　瓶罐', '#2b5986'],
    ['湿垃圾', '果皮　剩饭', '#855342'],
    ['干垃圾', '纸巾　餐盒', '#414848'],
    ['有害垃圾', '灯管　废药', '#9a4536'],
  ].entries()) {
    const x = i * 192
    c.fillStyle = '#e8e7df'
    c.fillRect(x + 6, 3, 180, 186)
    c.fillStyle = colour
    c.fillRect(x + 6, 3, 180, 64)
    c.fillRect(x + 77, 106, 38, 26)
    c.fillRect(x + 73, 99, 46, 6)
    c.fillRect(x + 88, 94, 16, 6)
    c.font = '23px Microsoft YaHei, sans-serif'
    c.fillText(items, x + 96, 160)
    c.fillStyle = 'white'
    c.font = 'bold 34px Microsoft YaHei, sans-serif'
    c.fillText(name, x + 96, 36)
  }
  mats.collectionPanel = new T.MeshStandardMaterial({
    name: '分类投放图示',
    map: texture(c, 1, 1, false),
    roughness: 0.8,
  })
}

function barrelRoof(g, l, d) {
  const r = d + 0.31,
    width = l + 0.3
  const crown = (z) => 3.224 - 0.433 * (z / r) ** 2
  // The pale shell rolls over black ribs. Continue the return on
  // the underside so it is also visible from the lower walk.
  for (let i = 0; i < 12; i++) {
    const a = r * (i / 6 - 1),
      b = r * ((i + 1) / 6 - 1)
    const A = crown(a),
      B = crown(b)
    g.face(
      'solid',
      [
        [-width, A, a],
        [-width, B, b],
        [width, B, b],
        [width, A, a],
      ],
      0xe8e5db
    )
    g.face(
      'solid',
      [
        [width, A - 0.059, a],
        [width, B - 0.059, b],
        [-width, B - 0.059, b],
        [-width, A - 0.059, a],
      ],
      0xe4ddc9
    )
    for (const x of [-width, -l / 2, 0, l / 2, width])
      g.beam('metal', [x, A - 0.081, a], [x, B - 0.081, b], 0.069, 0.135, steel)
  }
  for (const s of [-1, 1]) {
    g.box('metal', 0, crown(r) - 0.15, s * r, width * 2 + 0.064, 0.16, 0.104, steel)
    g.box('metal', 0, crown(d) - 0.19, s * d, 2 * l + 0.135, 0.133, 0.121, steel)
    for (const x of [-l, -l / 2, l / 2, l]) g.trim(x, sill, s * d, 0.126, crown(d) - sill - 0.114, 0.126, steel)
  }
  for (const x of [-l, l]) {
    g.box('metal', x, 2.674, 0, 0.107, 0.126, 2 * d, steel)
    for (const s of [-1, 1]) g.beam('metal', [x, 2.145, s * d], [x, 2.697, s * (d - 0.68)], 0.084, 0.084, steel)
  }
  for (const x of [-l / 2, l / 2]) {
    g.trim(x, 2.929, 0, 0.051, 0.209, 0.051, steel)
    g.box('light', x, 2.899, 0, 0.86, 0.044, 0.138, 0xfff2d3)
  }
}

function bins(g, l, d) {
  const colours = [0x435566, 0x345d97, 0x996046, 0x495154]
  const n = Math.floor((l - 0.67) / 0.756)
  for (const s of [-1, 1]) {
    const x = (s * l) / 2
    for (let j = 0; j < n; j++) {
      const u = x + (j - (n - 1) / 2) * 0.749
      const colour = colours[Math.min(3, Math.floor((j * 4) / n))]
      g.trim(u, sill + 0.065, 0.551 - d, 0.612, 0.898, 0.611, colour)
      g.trim(u, sill + 0.881, 0.566 - d, 0.633, 0.071, 0.665, colour)
      g.trim(u, sill + 1.018, 0.841 - d, 0.277, 0.047, 0.064, steel)
      g.trim(u, sill + 0.954, 0.551 - d, 0.697, 0.077, 0.699, colour)
      g.trim(u, sill + 0.503, 0.863 - d, 0.207, 0.154, 0.018, 0xdcdcd2)
      for (const side of [-1, 1]) g.trim(u + side * 0.246, sill, 0.378 - d, 0.105, 0.143, 0.155, steel)
    }
  }
  g.gateBlock(0, 0.542 - d, l * 2, 1.081)
}

function shelter(g, { span, depth }) {
  const l = span / 2,
    d = depth / 2,
    notch = 1.87
  g.landing('concrete', shape(0, 0, span + 0.2, depth + 0.2), 0.048, sill - 0.048, 0xc7c3b5)
  // Shallow transition from the public paving into the covered aisle.
  g.grade(
    'paving',
    [
      [-notch, sill, d + 0.1],
      [notch, sill, d + 0.1],
      [notch, 0.083, d + 0.71],
      [-notch, 0.083, d + 0.71],
    ],
    0xd1ccc0
  )
  // Close the two exposed triangles under the bevel. The paving at
  // its foot shares the 83 mm datum even at the rounded GLB seam.
  for (const s of [-1, 1]) {
    const u = s * notch
    const end = [
      [u, 0.083, d + 0.1],
      [u, sill, d + 0.1],
      [u, 0.083, d + 0.71],
    ]
    g.face('concrete', s > 0 ? end : end.toReversed(), 0xc7c3b5)
  }
  const sides = [
    [-notch, d],
    [-l, d],
    [-l, -d],
    [l, -d],
    [l, d],
    [notch, d],
  ]
  g.guard(...sides)
  for (let i = 1; i < sides.length; i++) {
    const a = sides[i - 1],
      b = sides[i]
    g.line('brick', a, b, sill, 1.021, 0.186, 0x505459)
    g.line('stone', a, b, 1.164, 0.057, 0.198, 0x8d9391)
  }
  for (const s of [-1, 1]) {
    g.trim(s * notch, sill, d, 0.147, 2.612, 0.147, steel)
    const mid = ((l + notch) * s) / 2
    // Small category panels on the tiled wall. The school photo
    // also shows a washbasin at the end of the right hand wall.
    sign(g, 'collectionPanel', mid, 0.291, d + 0.111, 3.075, 0.77)
  }
  g.frame(l - 0.54, d, 0, () => {
    const centre = 0.354,
      colour = 0xb0b6b6
    g.box('metal', 0, 0.083, 0.319, 0.53, 0.659, 0.422, 0x969c99)
    const hole = shape(0, centre, 0.475, 0.318)
    g.prism('metal', shape(0, 0.319, 0.53, 0.422), 0.742, 0.121, 0x939b9a, 'metal', colour, [hole])
    g.prism('metal', shape(0, 0.329, 0.64, 0.464), 0.863, 0.056, colour, 'metal', 0xc4c9c6, [hole])
    g.cyl('metal', 0, 0.741, centre, 0.034, 0.005, 0x4d5051, 12)
    g.cyl('metal', 0, 0.916, 0.149, 0.022, 0.171, colour, 10)
    g.trim(0, 1.064, 0.236, 0.04, 0.037, 0.206, colour)
    g.cyl('metal', 0, 1.021, 0.316, 0.019, 0.046, 0x92999b, 10)
    g.gateBlock(0, 0.316, 0.65, 0.593)
  })
  barrelRoof(g, l, d)
  bins(g, l, d)
}

export function collectionPoints(g) {
  panelMaterial(g.mats)
  // Keep the track bend green. The paved connection between the
  // parallel walks is at the far end of the tree row, by the shelter.
  g.group('西体育场 · 外场转弯', () => {
    g.surface(
      'paving',
      [
        [-162.99, 420.57],
        [-141, 420.57],
        [-141, 426.94],
        [-142.61, 430.89],
        [-151.79, 430.44],
        [-162.99, 428.19],
      ],
      0.083,
      0xc1bdae
    )
  })
  g.group('第一餐厅 · 沿街步道', () => {
    g.surface(
      'paving',
      [
        [168.55, 375.06],
        [177.41, 375.06],
        [178.79, 376.23],
        [178.57, 393.83],
        [174.06, 394.13],
        [174.06, 391.93],
        [172.64, 390.65],
        [168.55, 390.65],
      ],
      0.083,
      0xc5bdb1
    )
    for (const z of [377.6, 385.6]) {
      g.surface('stone', shape(176.7, z, 1.73, 1.73), 0.084, 0xada698)
      g.surface('garden', shape(176.7, z, 1.49, 1.49), 0.087, 0x838651)
    }
  })
  g.group('求志路 · 沿街步道', () => {
    g.surface(
      'paving',
      [
        [64.37, 475.83],
        [66.04, 475.83],
        [67.88, 478.57],
        [71.36, 478.57],
        [71.36, 496.39],
        [67.91, 496.39],
        [66.13, 500.38],
        [64.37, 500.38],
      ],
      0.083,
      0xc8c3b7
    )
  })
  for (const site of collectionSites)
    g.group(site.name + ' · 分类投放点', () => g.frame(site.x, site.z, site.yaw, () => shelter(g, site)))
}

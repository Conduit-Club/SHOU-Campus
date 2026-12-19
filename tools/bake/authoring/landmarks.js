import { PI, TAU, sin, cos, rng, tint, smooth } from './geometry.js'
import { Kit, shape } from './fabric.js'
import { junction } from './layout.js'
import { signMaterial, sign } from './materials.js'
import { sides } from './details.js'

function motto(g) {
  const gray = 0x695f55,
    slab = 0xd6ccba,
    mat = g.mats
  const han = ['勤', '樸', '忠', '實']
  han.forEach((c, i) => signMaterial(mat, 'motto' + i, c, '#27323a', 'KaiTi, STKaiti, serif', 0, 'normal'))
  g.group('镜湖观景平台 · 勤朴忠实', () => {
    // Looking from the stone at the main gate toward the lake.
    g.frame(329, -286, (135 * PI) / 180, () => {
      g.box('stone', 0, -1.62, 0, 41, 1.72, 24, 0xb2a38c)
      g.box('pave', 0, 0.1, 0, 40.7, 0.08, 23.7, slab)
      for (let j = -8; j <= 8; j++) g.trim(j * 2.3, 0.18, 1, 0.28, 0.025, 21.8, 0x8f8170)
      g.cyl('stone', 0, -1.77, -8.8, 13, 1.94, slab, 56)
      g.ring('pavers', 0, -8.8, 9.2, 12.95, PI / 2, PI * 1.5, 0.17, 0.075, 0xa99e8a, 48)
      for (let j = -24; j <= 24; j++) {
        const a = PI + (j * PI) / 48
        g.frame(0, -8.8, a, () => {
          g.trim(0, 0.22, 12.59, 0.11, 1.09, 0.11, 0x554837)
          g.trim(0, 1.29, 12.59, 0.84, 0.1, 0.12, 0x615647)
          g.trim(0, 0.49, 12.59, 0.83, 0.075, 0.086, 0x514b44)
        })
      }
      const sweep = (ri, ro, y, h, c) => g.ring('brick', 0, 7.36, ri, ro, PI - 0.91, PI + 0.91, y, h, c, 54)
      sweep(13.08, 15, 0.19, 4.36, 0x594e48)
      sweep(11.65, 13.5, 0.18, 0.47, 0x746457)
      sweep(12.71, 15.12, 4.52, 0.26, 0x948579)
      for (let i = 0; i < 10; i++) {
        let a = (i - 4.5) * 0.167
        g.frame(0, 7.36, -a, () => {
          g.box('stone', 0, 1.3, -13.05, 1.62, 2.74, 0.23, 0xaf9e84)
          const key = [1, 3, 6, 8].indexOf(i)
          if (key >= 0) sign(g, 'motto' + key, 0, 1.55, -12.92, 1.29, 2)
        })
      }
      for (const s of sides) {
        g.frame(13.66 * s, -0.33, s * -0.62, () => {
          g.box('brick', 0, 0.17, 0, 6.1, 3.83, 1.23, gray)
          g.trim(0, 4, 0, 6.34, 0.27, 1.65, 0x958675)
          for (let j = -2; j <= 2; j++) g.pane(j, 0.93, 0.63, 0.43, 2, 0.064, 0x494546)
        })
        g.trim(s * 17, 0.26, -5, 3, 0.77, 10.51, 0x697348)
        g.cyl('metal', s * 17.3, 0.17, 9.67, 0.075, 9.4, 0xc7c6bb, 10, 0.044)
      }
      g.cyl('stone', 0, 0.21, 5, 5.1, 0.54, 0xcec3ae, 48)
      g.cyl('pavers', 0, 0.75, 5, 4.87, 0.28, 0x5d4a36, 48)
      g.cyl('grass', 0, 1.03, 5, 4.56, 0.78, 0x61852a, 50, 4.47)
      g.ring('solid', 0, 5, 0.02, 4.41, 0.5 * PI, 1.5 * PI, 1.81, 0.16, 0xac2b1f, 40)
      const r = rng(8845)
      for (let j = 0; j < 650; j++) {
        const a = TAU * r(),
          d = Math.sqrt(r()) * 4.37,
          x = d * sin(a),
          v = d * cos(a)
        const c = v + 0.78 * Math.sin(x * 0.82) > 0.16 ? 0x557923 : 0xb02c29
        g.cyl('solid', x, 1.81, 5 + v, 0.24, 0.27 + r() * 0.16, tint(c, 0.67 + r() * 0.63), 5, 0.16)
      }
    })
  })
}
function southernPark(g) {
  const r = rng(7119)
  g.group('海绵城市示范园 · 蓝色雨水花园', () => {
    const X = -126.6,
      Z = 741
    // Bright porous paths and planted circular islands, not additional open water.
    for (const path of [
      [
        [-219, 647],
        [-189, 662],
        [-162, 681],
        [-125, 676],
        [-112, 667],
        [-104, 663],
      ],
      [
        [-193, 707],
        [-196, 726],
        [-194, 749],
        [-184, 771],
        [-160, 796],
        [-137, 804],
        [-111, 806],
        [-88, 793],
      ],
      [
        [-48, 690],
        [-59, 701],
        [-62, 726],
        [-67, 744],
        [-70, 762],
        [-58, 763],
      ],
      [
        [-261, 498],
        [-247, 518],
        [-242, 538],
        [-225, 557],
        [-214, 564],
      ],
      [
        [-179, 548],
        [-197, 556],
        [-196, 571],
        [-175, 589],
        [-166, 609],
      ],
    ]) {
      const p = smooth(path, false, 9)
      g.strip('paint', p, 7.48, 0.041, 0x4f9dbd)
      for (let j = 2; j < p.length - 2; j += 5) {
        let [x, z] = p[j],
          a = r() * TAU
        x += sin(a) * 4
        z += cos(a) * 4
        g.cyl('paint', x, 0.041, z, 4.6, 0.012, 0x4f9dbd, 22)
        g.cyl('grass', x, 0.053, z, 1.36 + 1.28 * r(), 0.016, 0x91a264, 21)
      }
    }

    for (let j = 0; j < 51; j++) {
      const a = (j * TAU) / 51,
        x = X + 48.2 * sin(a),
        z = Z + 48.2 * cos(a)
      if ((a > 1.41 && a < 1.95) || (a > 2.04 && a < 2.68) || (a > 4.79 && a < 5.4) || r() < 0.19) continue
      g.cyl('stone', x, -1.23, z, 1.55, 1.44, 0xbcafa2, 12)
      g.cyl('grass', x, 0.21, z, 1.43, 0.63, tint(0x7d9338, 0.68 + r() * 0.43), 10, 1.12)
    }
    for (const angle of [1.73, 4.96]) {
      g.frame(X, Z, angle, () => {
        for (let i = 0; i < 20; i++)
          g.trim(0, 0.185, 41.21 + i * 0.46, 4.86, 0.12, 0.445, i % 2 ? 0x9f7962 : 0xb2977c)
        for (const s of sides)
          for (let j = 0; j <= 3; j++) g.trim(2.27 * s, -2, 41.3 + j * 2.34, 0.28, 2.25, 0.23, 0x756453)
      })
    }
    g.cyl('paving', -96, -1.49, 705, 12.35, 1.66, 0xd8cdb7, 56)
    g.ring('pavers', -96, 705, 12.1, 13.65, 1.46 * PI, 2.29 * PI, 0.17, 0.077, 0xb0876d, 33)
    g.ring('paint', X, Z, 50, 52.5, 0, TAU, 0.256, 0, 0xc85e53, 145)
    g.ring('paint', X, Z, 50.22, 50.33, 0, TAU, 0.261, 0, 0xffeac6, 145)
    g.cyl('paving', -67, 0.01, 678, 16.61, 0.085, 0xddd7c8, 46)
    g.ring('paint', -67, 678, 4.52, 4.91, 0, TAU, 0.093, 0.012, 0x958572, 50)
    for (let j = 0; j < 13; j++)
      g.frame(-67, 678, (j * TAU) / 13, () => {
        g.trim(0, 0.096, 10.4, 0.15, 0.021, 11.4, 0x9d8f79)
      })
    g.cyl('paving', -45, 0.04, 705, 31, 0.038, 0xccc7bb, 50)
    g.cyl('grass', -45, 0.077, 705, 24.64, 0.043, 0xaaa369, 50)
    for (let j = 0; j < 64; j++) {
      const k = (j / 64) * PI
      g.trim(-211 + 13 * sin(k), -0.38, 637 + 19 * cos(k), 1, 0.61, 1.16, 0x93694d)
    }
  })
}
function wharf(g) {
  const cream = 0xefece2,
    deck = 0x58726a,
    iron = 0x464a48
  signMaterial(g.mats, 'hull', '中国渔政 206', '#222527', 'SimHei,Microsoft YaHei,sans-serif', 9)
  g.group('中国渔政206 · 甲板、驾驶台和桅索', () => {
    g.frame(-264.1, 506.5, -0.19, () => {
      // Loft each side through shared bow and stern stations. The upper strake
      // and bulwarks follow the rising sheer, instead of flattening the hull.
      const stations = [
        [-22.3, 3.41, 0.38],
        [-21.6, 4, 0.2],
        [-18.4, 4.4, 0],
        [-14, 4.47, 0],
        [-8, 4.58, 0],
        [0, 4.64, 0.11],
        [6, 4.5, 0.33],
        [10, 4.28, 0.6],
        [14, 3.98, 1.01],
        [17, 3.45, 1.39],
        [20, 2.26, 1.82],
        [22, 1.17, 2],
        [23.13, 0, 2.12],
      ]
      const rail = (i, s, stage) => {
        const [z, w, h] = stations[i]
        const q = stage === 0 ? 0.63 : stage === 1 ? 0.92 : 1
        const u = stage === 0 ? z * 0.78 : stage === 1 ? z * 0.921 : z
        return [s * w * q, [-1.99, 0.53 + h * 0.78, 1.54 + h, 1.98 + h, 2.24 + h, 2.93 + h][stage], u]
      }
      for (let j = 0; j < stations.length - 1; j++) {
        for (let s of sides) {
          for (let n = 0; n < 3; n++) {
            const vs = [rail(j, s, n), rail(j + 1, s, n), rail(j + 1, s, n + 1), rail(j, s, n + 1)]
            g.face('roof', s < 0 ? vs : vs.reverse(), n === 0 ? 0x944336 : cream)
          }
          const line = (n, H, c) => g.beam('metal', rail(j, s, n), rail(j + 1, s, n), H, H, c)
          line(1, 0.106, 0xbb9983)
          line(3, 0.17, cream)
          line(5, 0.06, 0xd0cfc8)
          g.beam('metal', rail(j, s, 3), rail(j, s, 5), 0.053, 0.053, cream)
          const [z, w, h] = stations[j]
          if (j >= 2 && j < 8) g.pane(s * (w + 0.04), 0.99 + h, z, 0.09, 0.27, 0.42, 0x283138)
        }
        g.face('roof', [rail(j, -1, 2), rail(j + 1, -1, 2), rail(j + 1, 1, 2), rail(j, 1, 2)], deck)
      }
      g.face('roof', [rail(0, -1, 0), rail(0, 1, 0), rail(0, 1, 1), rail(0, -1, 1)], 0x964035)
      g.face('roof', [rail(0, -1, 1), rail(0, 1, 1), rail(0, 1, 3), rail(0, -1, 3)], cream)
      g.trim(0, 1.55, 1.08, 7.13, 2.49, 17.32, cream)
      g.trim(0, 3.99, 1.08, 7.76, 0.25, 17.72, deck)
      g.trim(0, 4.23, 5.27, 6.9, 2.27, 6.7, cream)
      g.pane(0, 5.49, 5.27, 7.06, 0.77, 6.8, 0x2c4648)
      g.trim(0, 6.33, 5.14, 7.61, 0.29, 7.31, cream)
      g.trim(0, 6.62, 5.14, 7.52, 0.09, 7.25, deck)
      g.trim(0, 2, -10, 4.52, 1.49, 4.9, cream)
      g.trim(0, 3.48, -10, 4.73, 0.15, 4.98, deck)
      for (const s of sides) {
        for (let j = -3; j <= 3; j++) g.trim(j * 0.88, 5.41, 5.26 + s * 3.43, 0.07, 0.98, 0.076, cream)
        for (let j = -3; j <= 3; j++) g.trim(s * 3.53, 5.41, 5.26 + j * 0.88, 0.076, 0.96, 0.072, cream)
        for (let j = -4; j <= 4; j++) g.pane(s * 3.59, 2.86, 1 + j * 1.77, 0.084, 0.57, 0.63, 0x203539)
        for (let i = 0; i < 14; i++) {
          const z = -7.23 + 1.28 * i
          g.trim(s * 3.79, 4.15, z, 0.056, 0.94, 0.067, cream)
        }
        g.trim(s * 3.79, 5.03, 1.05, 0.071, 0.077, 17.41, cream)
        for (let j = 0; j < 3; j++) g.cyl('metal', s * 2.76, 4.23, -6.15 + j * 2.17, 0.44, 0.99, cream, 10)
        g.frame(s * 3.77, 15.87, s * 1.72, () => sign(g, 'hull', 0, 1.96, 0.1, 4.9, 0.79))
        g.cyl('solid', s * 2.47, 2.98, 14.37, 0.47, 0.55, iron, 10)
      }
      g.cyl('solid', 0, 4.22, -1.29, 0.81, 1.74, 0xe3e0da, 14)
      g.cyl('solid', 0, 5.96, -1.29, 0.81, 0.44, 0x383939, 14)
      g.cyl('solid', -1.35, 1.9, -14.89, 1.27, 1.01, 0xbd583c, 16, 0.86)
      for (let [z, h, y] of [
        [5.3, 15.35, 6.58],
        [-12.7, 11.22, 1.72],
        [20, 8.2, 3.43],
      ]) {
        g.cyl('metal', 0, y, z, 0.147, h - y, cream, 9, 0.068)
        for (let i = 0; i < 3; i++) g.trim(0, h - 1 - i * 0.83, z, 1.26 + i * 0.82, 0.101, 0.126, cream)
      }
      for (let t of sides) {
        g.beam('metal', [0, 14.41, 5.3], [t * 4.05, 3.48, 11.2], 0.026, 0.026, cream)
        g.beam('metal', [0, 10.33, -12.7], [t * 4.12, 2.65, -18.4], 0.026, 0.026, cream)
        g.beam('metal', [0, 13.1, 5.3], [t * 2.45, 10.2, -12.7], 0.029, 0.029, cream)
      }
      g.beam('metal', [0, 14.4, 5.3], [0, 8.2, 20], 0.036, 0.036, 0xe7e7d2)
      for (let j = 0; j < 24; j++) {
        g.trim(4.5 + j * 0.82, 1.77 - 0.071 * j, -5, 0.83, 0.173, 1.86, 0xc7c5ba)
        if (j % 3 === 0)
          for (let s of sides) g.trim(4.5 + j * 0.82, 1.93 - 0.071 * j, -5 + 0.88 * s, 0.062, 0.87, 0.068, cream)
      }
      for (const s of sides)
        g.beam('metal', [4.5, 2.81, -5 + 0.88 * s], [23.3, 1.15, -5 + 0.88 * s], 0.068, 0.078, cream)
    })
  })
  g.group('西体育场 · 龙舟棚', () => {
    g.frame(-302, 465, -PI / 4, () => {
      const cloth = 0xf2f0e9
      g.trim(0, 0.023, 0, 43, 0.096, 24, 0xa7a29a)
      for (let i = -1; i <= 1; i++) {
        const pt = (u, v) => [
          i * 13 + u * 6.5,
          6.1 + 1.47 * u * u + 1.15 * (1 - v * v) - 0.62 * sin(PI * v),
          v * 10.4,
        ]
        for (let j = -6; j < 6; j++)
          for (let k = -5; k < 5; k++) {
            const face = [
              pt(j / 6, k / 5),
              pt((j + 1) / 6, k / 5),
              pt((j + 1) / 6, (k + 1) / 5),
              pt(j / 6, (k + 1) / 5),
            ]
            g.face('roof', face.reverse(), cloth)
          }
        for (let s of sides) {
          g.beam('metal', [13 * i + 4.78 * s, 0, 9.76], [13 * i + 6.5 * s, 7.6, 10.4], 0.119, 0.161, cream)
          g.beam('metal', [13 * i + 4.78 * s, 0, -9.76], [13 * i + 6.5 * s, 7.6, -10.4], 0.119, 0.161, cream)
          for (let m = -10; m < 10; m++) g.beam('metal', pt(s, m / 10), pt(s, (m + 1) / 10), 0.12, 0.18, 0xbabbbd)
        }
        for (let k = -2; k <= 2; k++) {
          g.trim(13 * i + k * 2, 0.28, 0, 1.42, 0.33, 15.49, 0xc9b38b)
          g.trim(13 * i + k * 2, 0.61, 0, 1.51, 0.097, 15.98, k % 2 ? 0x972b21 : 0x296864)
        }
      }
    })
  })
}
function shangyuan(g) {
  // Local X follows Shangyuan Road. The surface joins the existing four
  // approaches and covers the automatic dashed lines in the conflict zone.
  g.group('六号门 · 健行路与上元路', () =>
    g.frame(...junction, PI / 4, () => {
      const asphalt = 0x666769,
        stripe = 0xe9e7da
      g.surface(
        'asphalt',
        [
          [-14, -6.5],
          [-8, -7],
          [-5, -10],
          [-4.25, -14],
          [4.25, -14],
          [5, -10],
          [8, -7],
          [14, -6.5],
          [14, 6.5],
          [9, 6.5],
          [4, 9],
          [2.4, 13],
          [-2.4, 13],
          [-4, 9],
          [-8, 6.5],
          [-14, 6.5],
        ],
        0.091,
        asphalt
      )
      for (const s of sides) {
        for (let i = -7; i <= 7; i++) g.surface('paint', shape(s * 11.1, i * 0.82, 3.4, 0.41), 0.102, stripe)
        g.surface('paint', shape(s * 13.78, -s * 3.2, 0.31, 5.8), 0.102, stripe)
        g.surface('paving', shape(0.35 + s * 8.8, -30.8, 4.2, 34), 0.081, 0xc7bfb0)
        g.surface('paint', shape(0.35 + s * 8.5, -30.8, 0.53, 34), 0.095, 0xcfb179)
        for (let j = 0; j < 5; j++) {
          const x = s * 5.85,
            z = -15.6 - 5.6 * j
          g.cyl('metal', x, 0.06, z, 0.105, 0.76, 0x656662, 10)
          g.cyl('metal', x, 0.63, z, 0.108, 0.07, 0xf1ddb5, 10)
        }
      }
      for (let i = -4; i <= 4; i++) g.surface('paint', shape(i * 0.91, -11, 0.45, 3.35), 0.103, stripe)
      g.surface('paint', shape(-2.05, -13.7, 3.85, 0.31), 0.104, stripe)
      // Bus bays between the service lane and the terminal, clear of its arcade.
      g.surface('asphalt', shape(42, 20.6, 24, 19.2), 0.08, 0x908d84)
      for (let j = 0; j <= 6; j++) g.trim(30.6 + j * 3.8, 0.085, 20, 0.108, 0.016, 13.1, stripe)
      for (const s of sides) {
        g.trim(s * 20, 0.06, -12.7, 10.3, 0.36, 3.2, 0xafa99a)
        g.trim(s * 20, 0.42, -12.7, 10, 0.57, 2.9, 0x63833f)
        for (let j = -1; j <= 1; j++)
          g.cyl('grass', s * 20 + j * 3.2, 0.97, -12.7, 1.12, 0.27, j === 0 ? 0xaeb14e : 0x709445, 10, 0.84)
      }
    })
  )
}
export function landmarks(mats) {
  const g = new Kit(mats)
  wharf(g)
  motto(g)
  southernPark(g)
  shangyuan(g)
  return g.finish('校训墙、环湖示范园与上元路')
}

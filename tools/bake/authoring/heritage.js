import { Kit } from './fabric.js'
import { PI, TAU, cos, sin, arc } from './geometry.js'
import { sign, signMaterial, texture, canvas } from './materials.js'
import { sides } from './details.js'
// Architectural sketches of the seven historic gates based on the university museum's
// album. Their sequence follows the historic promenade; individual stations are approximate.
export const gates = [
  [289, -180, 135, '江苏省立水产学校', 'moon'],
  [226, -117, 135, '国立中央大学农学院水产学校', 'arch'],
  [170, -61, 135, '上海市吴淞水产专科学校', 'triple'],
  [104, 5, 135, '上海水产学院', 'pediment'],
  [62, 91, 180, '厦门水产学院', 'triple'],
  [62, 164, 180, '上海水产大学', 'arch'],
  [62, 240, 180, '上海海洋大学', 'moon'],
]
function tablet(g, name, index, x, y, z) {
  const height = 2.42,
    w = 0.49,
    key = 'nameplate-' + index
  const ctx = canvas(182, 1024)
  ctx.fillStyle = '#3f3528'
  ctx.fillRect(0, 0, 182, 1024)
  ctx.strokeStyle = '#c9ad70'
  ctx.lineWidth = 4
  ctx.strokeRect(9, 9, 164, 1006)
  ctx.font = 'bold ' + Math.min(103, Math.floor(954 / name.length)) + 'px KaiTi,STKaiti,serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#f2dba1'
  Array.from(name).forEach((ch, i) => ctx.fillText(ch, 92, ((i + 0.5) * 933) / name.length + 46))
  const m = g.mats.stone.clone()
  m.map = texture(ctx, 1, 1, false)
  m.bumpMap = null
  m.vertexColors = false
  m.name = name
  g.mats[key] = m
  sign(g, key, x, y, z, w, height)
}
function gate(g, style, name, i) {
  const stone = 0x898984,
    trim = 0xada996,
    shade = 0x5a5a54,
    trim2 = 0xd4d2c2
  const cap = (x, y, w) => g.trim(x, y, 0, w, 0.17, 1.21, trim)
  for (const s of sides) {
    if (style === 'triple') {
      g.trim(5.1 * s, 0.03, 0, 1.21, 0.31, 10.9, 0x918a80)
      g.trim(5.1 * s, 0.34, 0, 1.12, 0.48, 10.72, 0x729042)
    } else {
      g.trim(3.65 * s, 0.03, 0, 3.72, 0.27, 11.2, 0x8b877e)
      g.trim(3.65 * s, 0.31, 0, 3.45, 0.43, 10.86, 0x647c35)
      for (let j = 0; j < 14; j++)
        g.trim(3.65 * s, 0.74, -4.93 + j * 0.76, 3.35, 0.14 + (j % 3) * 0.027, 0.75, j % 2 ? 0x75893b : 0x7c9344)
    }
    for (let j of sides) {
      g.trim(3.54 * s, 0.09, j * 8, 2.03, 0.26, 3.6, 0x827968)
      g.trim(3.54 * s, 0.33, j * 8, 1.93, 0.18, 3.52, 0x8b923e)
    }
  }
  g.trim(0, 0.092, 0, 3.81, 0.055, 11.12, 0xd8d4c5)
  if (style === 'moon') {
    const r = 1.89,
      h = 1.74
    const circle = (r) => arc(0, h, r, 0, TAU, 60).slice(0, -1)
    const cover = [
      [-5.33, -0.45],
      [5.33, -0.45],
      [5.33, 4.26],
      [1.29, 4.26],
      [0.83, 3.87],
      [-0.83, 3.87],
      [-1.29, 4.26],
      [-5.33, 4.26],
    ]
    g.wall('brick', cover, [circle(r)], 0, 0.87, stone)
    for (const s of sides) {
      g.wall('stone', circle(2.11), [circle(r)], s * 0.431, 0.19, 0xe6dfd2)
      g.trim(s * 5.25, 0.2, 0, 0.62, 4.08, 1.09, 0xd5ccb7)
      g.pane(s * 5.25, 3.79, 0.565, 0.23, 0.21, 0.03, 0x393832)
      cap(s * 3.25, 4.17, 4.56)
    }
    tablet(g, name, i, 3.34, 1.16, 0.451)
  } else if (style === 'triple') {
    const arch = (x, h, r) => [
      [x - r, -0.1],
      [x - r, h],
      ...arc(x, h, r, -PI / 2, PI / 2, 26).slice(1),
      [x + r, -0.1],
    ]
    const outer = [
      [-5.6, -0.18],
      [5.6, -0.18],
      [5.6, 3.75],
      [0, 5.13],
      [-5.6, 3.75],
    ]
    const holes = [arch(0, 1.78, 1.41), arch(3.38, 1.66, 0.76), arch(-3.38, 1.66, 0.76)]
    g.wall('brick', outer, holes, 0, 0.71, stone)
    for (let s of sides) {
      g.beam('stone', [0, 5.12, 0], [s * 5.83, 3.74, 0], 1.05, 0.28, trim2)
      g.trim(s * 5.45, 0, 0, 0.36, 3.72, 0.91, trim)
      g.trim(s * 1.56, 0, 0, 0.23, 1.93, 1.03, trim2)
      g.trim(s * 2.49, 0, 0, 0.21, 1.73, 0.93, trim2)
      g.trim(s * 4.25, 0, 0, 0.2, 1.73, 0.93, trim2)
    }
    for (const [x, h, r] of [
      [0, 1.78, 1.41],
      [3.38, 1.66, 0.76],
      [-3.38, 1.66, 0.76],
    ]) {
      const edge = arc(x, h, r + 0.11, -PI / 2, PI / 2, 22)
      for (let j = 1; j < edge.length; j++)
        g.beam('stone', [...edge[j - 1], 0], [...edge[j], 0], 0.22, 0.99, trim2)
    }
    tablet(g, name, i, 2.04, 1.16, 0.394)
  } else {
    for (let s of sides) {
      g.box('brick', s * 3.66, 0.25, 0, 3.16, 3.64, 0.86, stone)
      g.box('stone', s * 5.26, 0.18, 0, 0.59, 3.93, 1.18, trim)
      cap(s * 3.62, 3.92, 3.84)
      if (style === 'pediment') {
        const c = [
          [0.84, 4],
          [4.36, 4],
          [4.36, 1.7],
          [3.5, 1.77],
          [3.5, 2.15],
          [2.94, 2.15],
          [2.94, 2.48],
          [0.84, 3.75],
        ]
        g.wall(
          'brick',
          c.map(([x, y]) => [x * s, y]),
          [],
          0,
          1,
          shade
        )
      }
    }
    if (style === 'arch') {
      for (let k = -16; k < 16; k++) {
        const p = (k) => [k * 0.236, 3.31 - 0.0026 * k * k, 0.07]
        g.beam('stone', p(k), p(k + 1), 0.92, 0.24, trim2)
      }
    }

    tablet(g, name, i, 3.16, 0.96, style === 'pediment' ? 0.52 : 0.45)
  }
}
function equipment(g) {
  const bronze = 0x4d4a42
  g.group('六分仪 · 历史长廊', () =>
    g.frame(62, 125, PI, () => {
      g.box('brick', 0, 0, 0, 1.32, 1.41, 1.18, 0x6d6d6c)
      g.trim(0, 1.38, 0, 1.48, 0.13, 1.26, 0x968976)
      for (let j = -9; j <= 9; j++) {
        const pt = (i) => [1.24 * sin(i * 0.114), 3 - 1.38 * cos(i * 0.114), 0.02]
        if (j !== 9) g.beam('metal', pt(j), pt(j + 1), 0.21, 0.1, bronze)
        if (j % 3 === 0) g.beam('metal', pt(j), [0, 3, 0], 0.055, 0.072, bronze)
      }
      g.beam('metal', [0, 1.79, 0], [0, 3.4, 0], 0.132, 0.172, bronze)
      g.beam('metal', [-0.53, 2.81, 0.01], [0.87, 3.17, 0.01], 0.215, 0.23, bronze)
    })
  )
  g.group('绞纲机 · 历史长廊', () =>
    g.frame(82, 27, PI * 0.75, () => {
      g.trim(0, 0, 0, 3.6, 0.61, 2.16, 0x777166)
      for (const s of sides) g.trim(0.9 * s, 0.57, 0, 0.16, 1.41, 1.3, bronze)
      g.frame(0, 0, 0, () => {
        for (const x of [-1.27, -0.03, 0.29, 1.28]) {
          const rad = x < 1 && x > 0 ? 0.58 : 0.37
          g.beam('metal', [x - 0.21, 1.63, 0], [x + 0.21, 1.63, 0], rad, rad, 0x545559)
        }
        g.beam('metal', [-1.55, 1.6, 0], [1.52, 1.6, 0], 0.23, 0.23, 0x726e68)
        g.trim(0.44, 0.63, 0.4, 0.64, 0.59, 0.57, 0xb23417)
      })
    })
  )
  g.group('海大赋石', () =>
    g.frame(261, -152, PI * 0.75, () => {
      g.trim(0, -0.06, 0, 4.59, 0.34, 1.22, 0x494540)
      g.wall(
        'rock',
        [
          [-2.69, 0.24],
          [-2.52, 1.02],
          [-1.81, 1.49],
          [1.22, 1.58],
          [2.17, 1.41],
          [2.48, 0.7],
          [2.29, 0.27],
        ],
        [],
        0,
        1.07,
        0x423e39
      )
      signMaterial(g.mats, 'poemLabel', '海大赋', '#d3b887')
      sign(g, 'poemLabel', 1.29, 0.79, 0.547, 0.98, 0.44)
      for (let j = -3; j < 4; j++) g.trim(-0.79, 0.93 + j * 0.071, 0.549, 2.75, 0.017, 0.014, 0x977f61)
    })
  )
}
export function heritage(mats) {
  const g = new Kit(mats)
  gates.forEach(([x, z, yaw, name, style], idx) =>
    g.group('朝海路 · ' + name, () => g.frame(x, z, (yaw * PI) / 180, () => gate(g, style, name, idx)))
  )
  equipment(g)
  return g.finish('朝海路 · 七道门')
}

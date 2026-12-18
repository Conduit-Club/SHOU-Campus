import { PI, sin, tint, clamp } from '../geometry.js'
import { Studio, ink, metal, pair } from './studio.js'
import { shell, downlight, curtain, podium, speaker } from './parts.js'
// Padded seat backs have a raked front and a radiused shoulder. Form a common
// row of instanced meshes rather than hundreds of small objects per seat.
function upholstery(g, fabric, frame, back, arm, shellColor) {
  const section = (w, y, z, t) => [
    [-w + 0.034, y, z - t],
    [w - 0.034, y, z - t],
    [w, y, z - t + 0.027],
    [w, y, z + t - 0.026],
    [w - 0.031, y, z + t],
    [-w + 0.031, y, z + t],
    [-w, y, z + t - 0.026],
    [-w, y, z - t + 0.027],
  ]
  const skin = (A, B, c, m = 'soft') => {
    for (let j = 0; j < 8; j++) g.face(m, [A[(j + 1) % 8], A[j], B[j], B[(j + 1) % 8]], c)
  }
  const bottom = section(0.223, 0.407, -0.026, 0.205),
    rim = section(0.234, 0.445, -0.026, 0.23),
    seat = section(0.215, 0.528, -0.021, 0.205)
  skin(bottom, rim, tint(fabric, 0.61))
  skin(rim, seat, fabric)
  g.surface(
    'soft',
    seat.map(([x, y, z]) => [x, z]),
    0.528,
    tint(fabric, 1.14)
  )
  const base = section(0.206, 0.44, 0.166, 0.063),
    shoulder = section(0.226, 0.942, 0.223, 0.065),
    top = section(0.181, 1.024, 0.237, 0.046)
  skin(base, shoulder, back)
  skin(shoulder, top, tint(fabric, 1.1))
  g.surface(
    'soft',
    top.map(([x, y, z]) => [x, z]),
    1.024,
    fabric
  )
  g.box('paint', 0, 0.353, -0.013, 0.43, 0.063, 0.36, shellColor)
  for (let s of pair) {
    g.box('steel', s * 0.234, 0, 0.048, 0.052, 0.48, 0.164, 0x393735)
    g.box('steel', s * 0.235, 0.016, 0.063, 0.082, 0.026, 0.43, 0x353334)
    g.box('wood', s * 0.253, 0.407, 0.019, 0.049, 0.248, 0.418, frame)
    g.box('wood', s * 0.253, 0.647, 0.019, 0.064, 0.048, 0.457, arm)
  }
  g.box('soft', 0, 0.56, 0.265, 0.39, 0.34, 0.039, shellColor)
}
function theatreFloor(
  g,
  { start, rows, rise, step, bend, n, edgeCount, segments, skin, balcony = false, base = 0, desk = false }
) {
  const W = g.width,
    scale = skin === 0 ? 0.97 : 1,
    pitch = 0.584 * scale,
    gap = 1.53
  const f = (x) => bend * x * x
  const half = n * pitch * 0.5,
    outer = half + gap + pitch * edgeCount
  const aisle = half + gap / 2,
    floorCol = skin === 0 ? 0x938f8b : skin === 1 ? 0x775b51 : 0x7495aa
  const fabric = [0x192f80, 0x7b1920, 0x274c7e][skin],
    frame = [0xba8247, 0x704131, 0x4f3830][skin]
  const arm = [0xd5a961, 0x8c543f, 0x72402d][skin],
    back = skin === 1 ? 0x252126 : fabric
  const stripes = skin === 0 ? [0x7b7f81, 0x898b8f] : [floorCol, tint(floorCol, 0.95)]
  const cols = [
    ...Array.from({ length: n }, (_, i) => (i + 0.5 - n / 2) * pitch),
    ...pair.flatMap((s) => Array.from({ length: edgeCount }, (_, i) => s * (half + gap + pitch * (i + 0.5)))),
  ]
  g.group(balcony ? '楼座 · 扇形台阶' : '池座 · 扇形台阶', () => {
    for (let j = 0; j < rows; j++) {
      const z = start + j * step,
        y = base + (j + 1) * rise
      for (let k = 0; k < segments; k++) {
        const l = (k / segments - 0.5) * W,
          r = ((k + 1) / segments - 0.5) * W
        const a = z - f(l),
          b = z - f(r)
        const top = [
          [l, a],
          [r, b],
          [r, b + step + 0.003],
          [l, a + step + 0.003],
        ]
        g.prism('rug', top, base - 0.072, y - base + 0.072, stripes[(k + j) % 2])
      }
      for (let s of pair)
        for (const x of [aisle, W * 0.5 - 0.47]) {
          const landing = z - f(x)
          g.box('trim', x * s, y + 0.002, landing + 0.037, x === aisle ? 1.26 : 0.82, 0.015, 0.072, 0xc2bdb3)
          if (j % 2 === 0) g.box('lit', x * s, y - rise * 0.55, landing - 0.051, 0.24, 0.027, 0.039, 0xffba5d)
        }
      for (const x of cols) {
        const zz = z + step * 0.53 - f(x)
        const a = Math.atan(2 * bend * x) * -0.96
        g.model(
          ['海蓝木扶手座椅', '红黑礼堂排椅', '蓝色报告席'][skin],
          (m) => upholstery(m, fabric, frame, fabric, arm, back),
          x,
          y,
          zz,
          a,
          scale
        )
      }
      if (!balcony) {
        g.block(0, z + step * 0.51 - f(half * 0.6), half * 2, 0.48, 0.65, 0.105)
        for (const s of pair) {
          const x = half + gap + (pitch * edgeCount) / 2
          g.frame(s * x, z + step * 0.51 - f(x), Math.atan(2 * bend * s * x), () =>
            g.block(0, 0, pitch * edgeCount, 0.55, 0.72, 0.12)
          )
        }
      }
    }
    if (desk) {
      const z = start - 0.18
      g.box('wood', 0, 0.79, z, half * 1.97, 0.083, 0.53, 0x653521)
      for (let j = -3; j <= 3; j++) {
        g.box('steel', j * (half * 0.298), 0, z, 0.078, 0.79, 0.34, metal)
      }
      g.block(0, z, half * 1.97, 0.55)
    }
  })
  return {
    top: base + rise * rows,
    end: start + step * rows,
    aisle,
    outer,
    level: (x, z) => base + rise * clamp(Math.floor((z + f(x) - start) / step) + 1, 0, rows),
  }
}
function exitPanel(g, x, y, z, w = 1.74, c = 0xa5886f) {
  g.box('wood', x, y, z, w, 2.31, 0.11, c)
  for (let s of pair) {
    g.box('wood', x + s * w * 0.24, y, z + 0.064, w * 0.469, 2.23, 0.06, tint(c, 1.24))
    g.box('steel', x + 0.092 * s, y + 1.03, z + 0.11, 0.03, 0.24, 0.045, metal)
  }
  g.box('lit', x, y + 2.42, z, 0.46, 0.15, 0.093, 0x498664)
  for (let j = -1; j <= 1; j++) g.box('lit', x + 0.089 * j, y + 2.455, z + 0.05, 0.042, 0.078, 0.017, 0xeeffe7)
}
function screen(g, w, h, y, z) {
  g.box('paint', 0, y - 0.14, z, w + 0.57, h + 0.29, 0.14, 0x1e1a19)
  g.picture(
    '海面 · 空场待机',
    1024,
    512,
    (ctx, W, H) => {
      const grad = ctx.createLinearGradient(0, 0, 0, H)
      for (const [u, c] of [
        [0, '#376689'],
        [0.5, '#112b48'],
        [1, '#071729'],
      ])
        grad.addColorStop(u, c)
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, W, H)
      for (let i = 0; i < 90; i++) {
        ctx.beginPath()
        ctx.lineWidth = 1 + i / 112
        ctx.strokeStyle = 'rgba(130,211,221,' + (0.08 + 0.12 * Math.sin(i * 0.033)) + ')'
        for (let j = 0; j <= W; j += 5)
          ctx.lineTo(j, 250 + i * 2 + 68 * Math.sin(j * 0.007 + i * 0.029) + 25 * Math.cos(j * 0.011 - i * 0.02))
        ctx.stroke()
      }
    },
    true
  )
  g.uv('海面 · 空场待机', 0, y, z + 0.081, w, h)
}
function auditorium(kind) {
  const sea = kind === 'theatre',
    student = kind === 'student',
    blue = kind === 'forum'
  const W = sea ? 28.8 : student ? 22.4 : 20.4,
    D = sea ? 36 : student ? 29 : 27,
    H = sea ? 12.65 : student ? 10.4 : 10.1
  const g = new Studio(W, D, H, 'warm')
  const R = W / 2,
    Z = D / 2,
    st = -Z + (sea ? 7.85 : student ? 6.31 : 5.93)
  const oak = sea ? 0xa57a58 : student ? 0xc69577 : 0x974f31
  shell(g, {
    floor: 'rug',
    ground: sea ? 0x888b90 : student ? 0x77564c : 0x84a6b4,
    wall: oak,
    ceiling: 0x3e3839,
    reflect: 0,
    m: 'panel',
  })
  g.group('舞台 · 台口与幕墙', () => {
    const tone = sea ? 0xd6c3a4 : 0xb66e3a
    g.box('floor', 0, -0.03, st - 3.83, W - 0.12, 0.95, 7.67, tone)
    g.contact(0, st - 3.88, W - 0.1, 7.84, 0.46)
    g.ring('floor', 0, st - 23, 21.8, 24, -0.38, 0.38, 0, 0.92, tone, 54, 'floor', tone)
    g.contact(0, st + 0.43, 14.4, 1.02, 0.6)
    for (let t of pair) {
      for (let j = 0; j < 5; j++)
        g.box('wood', t * (R - 1.33), 0.019, st + 1.77 - 0.365 * j, 2, 0.18 * (j + 1), 0.371, 0xb78659)
      g.box('panel', t * (R - 1.99), 0.9, st - 1.8, 3.9, 7.39, 3.1, oak)
      g.box('trim', t * (R - 2.18), 4.6, st - 0.211, 1.19, 2.78, 0.22, 0x2c2423)
      const side = sea ? 9.91 : blue ? 7.24 : 8.21
      g.frame(t * side, st - 1.06, t * -0.37, () => {
        curtain(g, 0, 0.94, 0, sea ? 2.81 : 2.15, H * 0.7, sea ? 0x192b4f : 0x77212b, 16)
        curtain(g, -t * 1.46, 0.94, -0.81, 1.28, H * 0.65, blue ? 0x6c1920 : 0x31364d, 13)
      })
      for (let j = 0; j < 5; j++) speaker(g, t * (R - 1.17), 6.3 + j * 0.37, st + 0.21, 0.74, 0.36)
    }
    const front = st - 4.92
    g.box('paint', 0, 0.89, front - 0.16, W, 0.84 * H, 0.26, 0x15151b)
    screen(g, sea ? 16.73 : blue ? 10.23 : 11.41, sea ? 7.48 : 5.51, sea ? 1.26 : blue ? 2.12 : 1.27, front + 0.05)
    g.box('panel', 0, H * 0.75, st - 0.68, W, H * 0.25, 0.86, oak)
    g.box('trim', 0, H * 0.75 - 0.11, st - 0.27, W, 0.177, 0.16, 0xdcb095)
    for (let j = -6; j <= 6; j++) {
      g.box('steel', j * 1.08, H * 0.75 - 0.36, st - 0.96, 0.23, 0.4, 0.44, ink)
      g.cyl('led', j * 1.08, H * 0.75 - 0.38, st - 0.86, 0.102, 0.056, 0xffe8b9, 12)
    }
    if (blue) {
      podium(g, -5.77, 0.92, st - 0.29, 1.33)
      for (const t of pair) {
        g.frame(t * 7.68, st + 0.22, -t * 0.37, () => {
          g.box('trim', 0, 3.57, 0, 3.43, 2.28, 0.31, ink)
          g.uv('海面 · 空场待机', 0, 3.65, 0.16, 3.29, 2.1)
        })
      }
    }
    if (student) {
      g.box('trim', 0, H * 0.78, st + 0.06, 13, 0.91, 0.21, 0x2b2222)
      g.box('steel', 0, 1.71, st - 1, 6.1, 0.091, 1.07, 0x242725)
      curtain(g, 0, 0.94, st - 0.41, 6.1, 0.8, 0x274637, 45)
      podium(g, -6.7, 0.92, st - 0.52, 1.04)
    }
  })
  const rows = sea ? 18 : student ? 18 : 16,
    step = sea ? 0.994 : 0.922,
    rise = sea ? 0.173 : 0.14,
    bend = sea ? 0.009 : 0.004
  const start = st + (sea ? 3.9 : student ? 3.07 : 4.35),
    n = sea ? 22 : student ? 16 : 14,
    edgeCount = sea ? 9 : student ? 7 : 6
  const config = {
    start,
    rows,
    step,
    rise,
    bend,
    n,
    edgeCount,
    skin: sea ? 0 : student ? 1 : 2,
    segments: sea ? 36 : 26,
    desk: blue,
  }
  const hall = theatreFloor(g, config)
  g.level = (x, z) => {
    if (Math.abs(x) > R - 2.36 && z < st + 1.96 && z > st)
      return 0.18 * clamp(Math.ceil((st + 1.96 - z) / 0.365), 1, 5)
    if (z < st + Math.max(0, Math.sqrt(Math.max(0, 24 * 24 - x * x)) - 23)) return 0.92
    return hall.level(x, z)
  }
  g.block(0, st - 2.96, W, 4.58, 0, 0.05)
  for (let s of pair) g.block(s * (R - 2), st - 0.74, 4, 0.98, 0, 0.12)
  g.box('rug', 0, 0, (hall.end + Z) / 2, W, hall.top, Z - hall.end, sea ? 0x828387 : blue ? 0x839aa7 : 0x6c5952)
  // Bridge the curved rear of the final row.
  for (let j = 0; j < 40; j++) {
    const x = ((j + 0.5 - 20) * W) / 40,
      dd = bend * x * x + 0.17
    g.box('rug', x, 0.009, hall.end - dd / 2, W / 40 + 0.015, hall.top - 0.01, dd, 0x88817c)
  }
  if (sea) {
    const base = 7.4
    const desk = theatreFloor(g, { ...config, start: 10.56, rows: 5, rise: 0.31, n: 22, base, balcony: true })
    g.group('二层 · 挑台和栏板', () => {
      g.box('panel', 0, 6.73, 13.46, W, 0.654, 9.13, 0xb99a7b)
      g.box('rug', 0, base - 0.18, 9.65, W, 0.22, 1.39, 0x7c7770)
      g.box('rug', 0, base - 0.23, 16.75, W, desk.top - base + 0.23, 2.58, 0x878481)
      for (let j = 0; j < 32; j++) {
        const x = ((j - 16) * W) / 32,
          x2 = x + W / 32
        const p = (x, y) => [x, y, 9.29 - bend * x * x]
        g.beam('panel', p(x, 7.27), p(x2, 7.27), 0.41, 1.13, 0xb79168)
        g.beam('lit', p(x, 6.75), p(x2, 6.75), 0.46, 0.052, 0xffcb84)
        g.beam('steel', p(x, 8.27), p(x2, 8.27), 0.06, 0.061, 0xb7a27a)
        g.box('steel', x, 7.61, p(x, 0)[2], 0.038, 0.71, 0.042, 0xc9bb97)
      }
      for (const s of pair) exitPanel(g, s * 11.58, 8.95, Z - 0.15, 1.86, 0x99826d)
    })
    g.light(-6.6, 6.1, 11.2, 23, 10)
    g.light(6.6, 6.1, 11.2, 23, 10)
  }
  g.group('声学木墙 · 侧灯与悬吊反声板', () => {
    for (const t of pair) {
      g.frame(t * R, 0, (-t * PI) / 2, () => {
        const strips = sea ? 174 : 31
        for (let i = 0; i < strips; i++) {
          const x = (i / strips - 0.5) * D
          g.box('trim', x, 0.19, 0.015, sea ? 0.017 : 0.031, H - 0.35, 0.021, sea ? 0x885339 : 0x875744)
        }
        for (let i = -2; i <= 2; i++) {
          const x = i * (D / 5)
          if (!sea) {
            g.box('panel', x, 0, 0.098, 0.32, H, 0.24, tint(oak, 0.83))
            g.box('lit', x, 1.15, 0.231, 0.043, H - 1.37, 0.049, blue ? 0xffce80 : 0x8edcea)
          } else {
            g.box('panel', x, 0.01, 0.081, 0.23, H, 0.14, tint(oak, 0.7))
            g.box('lit', x, 0.46, 0.164, 0.062, H - 0.55, 0.042, 0xffbd6a)
          }
        }
        if (sea) {
          for (let j = 0; j < 2; j++) {
            g.box('wood', t * (3.9 + j * 2.74), 6.94, 0.52, 2.13, 3.39, 1.36, 0xb49680)
            g.box('gloss', t * (3.9 + j * 2.74), 7.48, 1.23, 1.45, 2.11, 0.05, 0xd2c8b9)
          }
        }
        exitPanel(g, -t * (st + 2.1), 0, 0.15, 1.56)
      })
      exitPanel(g, t * hall.aisle, hall.top, Z - 0.12, 1.9, 0x96765b)
    }
    for (let j = 0; j < (sea ? 9 : 7); j++) {
      const z = st + 2.36 + j * (sea ? 2.92 : 2.81),
        y = H - 0.58 + 0.31 * sin(j * 0.72)
      g.box('ceiling', 0, y, z, W - 0.39, 0.36, sea ? 2.49 : 2.15, sea ? 0xede7d9 : 0xe5d9c6)
      g.box('led', 0, y + 0.02, z - 1.12, W - 0.51, 0.099, 0.118, 0xffefca)
      for (let k = -4; k <= 4; k++) downlight(g, (k * W) / 9.52, y, z, 1.41)
    }
    for (let z of [st + 2, 1.64, 8.46]) for (let s of pair) g.light(s * (R - 3.5), H * 0.74, z, 49, 13, 0xffdda2)
  })
  if (sea) {
    g.place('舞台望向观众席', -8.1, 5.7, -10, 1.22, 2.88, 6.1, 63)
    g.place('池座中排', hall.aisle, 3.43, 2, 0, 3.38, -12, 63)
    g.place('挑台前排', 1.35, 9.1, 9.91, 0, 2.52, -8.7, 65)
    g.pois.at(-1).zone = 'balcony'
    g.balcony = {
      level: (x, z) => 7.4 + 0.31 * clamp(Math.floor((z + 0.009 * x * x - 10.56) / step) + 1, 0, 5),
      valid: (x, z) =>
        z >= 9.81 - 0.009 * x * x &&
        z < 17.2 &&
        (z < 10.8 - 0.009 * x * x ||
          Math.abs(Math.abs(x) - hall.aisle) < 0.57 ||
          Math.abs(x) > 13.21 ||
          z > 16.45),
    }
    g.place('侧台', 12.6, 2.5, -8.41, -3.8, 4.1, 1.3, 65)
  } else {
    g.place('后排望向舞台', 0, hall.top + 1.96, Z - 1.21, 0, 3.65, -Z + 2, 57)
    g.place('侧通道', -hall.aisle, 2.22, start - 1, 1, 3.4, st - 2, 67)
    g.place('讲台视角', -2.87, 2.61, st - 0.34, 1, 2.66, 8, 71)
  }
  return g
}
export const auditoria = {
  theatre: () => auditorium('theatre'),
  student: () => auditorium('student'),
  forum: () => auditorium('forum'),
}

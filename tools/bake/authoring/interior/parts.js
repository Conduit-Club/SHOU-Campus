import { PI, TAU, tint, cos, sin } from '../geometry.js'
import { pair, ink, metal } from './studio.js'
export function shell(g, options = {}) {
  const W = g.width,
    D = g.depth,
    H = g.height
  const {
    floor = 'stone',
    ground = 0xc9c6be,
    wall = 0xeeeae5,
    ceiling = 0xf2f1eb,
    edge = 0x7e7a70,
    reflect = 0.1,
    m = 'shell',
    border = 0.12,
  } = options
  g.group('地面与边界', () => {
    if (floor) {
      g.box(floor, 0, -0.15, 0, W, 0.15, D, ground)
      if (reflect) g.mirror(0, 0, 0.002, W - 0.01, D - 0.01, reflect)
    }
    if (ceiling) g.box('ceiling', 0, H, 0, W + 0.32, 0.15, D + 0.32, ceiling)
    for (const s of pair)
      for (const j of [0, 1]) {
        const wide = j ? D : W,
          deep = j ? W : D
        g.frame(0, 0, (j * PI) / 2, () => {
          g.box(m, 0, -0.035, s * (deep / 2 + 0.072), wide + 0.25, H + 0.052, 0.145, wall)
          if (border) g.box('trim', 0, 0, s * (deep / 2 - 0.013), wide, border, 0.032, edge)
        })
      }
  })
}
export function glow(g, x, y, z, r, vertical = false) {
  if (!g.mats.halo) {
    g.picture(
      'halo',
      128,
      128,
      (ctx) => {
        const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
        grad.addColorStop(0, 'rgba(255,240,194,.54)')
        grad.addColorStop(0.35, 'rgba(250,215,170,.21)')
        grad.addColorStop(1, 'rgba(255,205,156,0)')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, 128, 128)
      },
      true
    )
    Object.assign(g.mats.halo, { transparent: true, depthWrite: false })
    g.mats.halo.userData.omitExport = true
  }
  if (vertical) g.uv('halo', x, y - r, z, r * 2, r * 2)
  else
    g.face(
      'halo',
      [
        [x - r, y, z - r],
        [x + r, y, z - r],
        [x + r, y, z + r],
        [x - r, y, z + r],
      ],
      0xffffff,
      [0, 0, 1, 0, 1, 1, 0, 1]
    )
}
export function downlight(g, x, y, z, scale = 1, light = 0xffe1b0) {
  const r = 0.106 * scale
  g.cyl('trim', x, y - 0.033, z, r, 0.034, 0x887d72, 12)
  g.cyl('led', x, y - 0.045, z, r * 0.74, 0.024, light, 12)
  glow(g, x, y - 0.052, z, r * 4)
}
export function ceilingGrid(g, { pitch = 0.6, spacing = 2.6, lights = true, fans = false, frames = true } = {}) {
  const W = g.width,
    D = g.depth,
    H = g.height
  g.group('天花 · 灯盘与风口', () => {
    if (frames) {
      for (let s = -Math.floor(W / pitch / 2); s <= Math.floor(W / pitch / 2); s++)
        g.box('trim', s * pitch, H - 0.014, 0, 0.014, 0.016, D, 0xb1b0a8)
      for (let s = -Math.floor(D / pitch / 2); s <= Math.floor(D / pitch / 2); s++)
        g.box('trim', 0, H - 0.015, s * pitch, W, 0.016, 0.014, 0xb1b0a8)
    }
    const count = Math.max(1, Math.round(W / spacing)),
      n = Math.max(1, Math.round(D / spacing))
    if (lights)
      for (let i = 0; i < count; i++)
        for (let j = 0; j < n; j++) {
          let x = W * ((i + 0.5) / count - 0.5),
            z = D * ((j + 0.5) / n - 0.5)
          x = (Math.floor(x / pitch) + 0.5) * pitch
          z = (Math.floor(z / pitch) + 0.5) * pitch
          const s = 0.91 * pitch
          g.box('trim', x, H - 0.06, z, s + 0.04, 0.062, s + 0.04, 0xb2b5af)
          g.box('led', x, H - 0.066, z, s, 0.012, s, 0xfff7da)
          for (let k of [-1, 1]) g.box('trim', x + k * s * 0.157, H - 0.072, z, 0.012, 0.013, s, 0xc6c7c4)
          glow(g, x, H - 0.081, z, s * 1.4)
        }
    if (fans) {
      for (let x of W < 8 ? [0] : [-W * 0.22, W * 0.22])
        for (let j = 0; j < Math.floor(D / 5); j++) {
          const z = ((j + 0.5) * D) / Math.floor(D / 5) - D / 2
          g.cyl('trim', x, H - 0.33, z, 0.018, 0.32, 0x999991, 8)
          g.cyl('trim', x, H - 0.48, z, 0.127, 0.17, 0xb6b5ab, 16)
          for (let k = 0; k < 3; k++)
            g.frame(x, z, (k * TAU) / 3 + 0.13, () =>
              g.box('trim', 0, H - 0.44, 0.41, 0.133, 0.03, 0.64, 0xd0cdc4)
            )
        }
    }
    for (const z of D > 15 ? [-D * 0.27, D * 0.27] : [D * 0.24]) {
      g.box('trim', 0, H - 0.097, z, 0.98, 0.1, 0.98, 0xc6c6bf)
      g.box('trim', 0, H - 0.103, z, 0.77, 0.014, 0.77, 0x545857)
      for (let j = -6; j <= 6; j++) g.box('trim', 0, H - 0.13, z + 0.056 * j, 0.76, 0.031, 0.03, 0xc3c5c0)
    }
  })
}
export function windowBay(
  g,
  x,
  y,
  z,
  w,
  h,
  { bars = 4, rows = 2, frame = 0x424c54, blinds = 0, curtains = 0, diffuse = 1 } = {}
) {
  g.uv('pane', x, y, z, w, h, tint(0xffffff, diffuse))
  for (let j = 0; j <= bars; j++)
    g.box('steel', x + w * (j / bars - 0.5), y, z + 0.046, j === 0 || j === bars ? 0.094 : 0.064, h, 0.084, frame)
  for (let j = 0; j <= rows; j++)
    g.box('steel', x, y + (j * h) / rows - 0.041, z + 0.05, w + 0.092, 0.08, 0.093, frame)
  if (y > 0.15) g.box('trim', x, y - 0.08, z + 0.079, w + 0.26, 0.112, 0.28, 0xe9e6df)
  if (blinds > 0) {
    g.box('soft', x, y + h * (1 - blinds), z + 0.116, w, h * blinds, 0.024, 0x92acbf)
    g.box('steel', x, y + h * (1 - blinds) - 0.02, z + 0.116, w, 0.024, 0.045, ink)
  }
  if (curtains)
    for (let s of pair)
      curtain(g, x + s * w * 0.46, y - 0.23, z + 0.133, Math.min(w * 0.22, 0.75), h + 0.39, curtains)
}
export function curtain(g, x, y, z, w, h, c, folds = 0) {
  const n = (folds || Math.max(4, Math.round(w / 0.16))) * 6
  let pt = (j, dy) => [x + (j / n - 0.5) * w, y + dy, z + 0.064 * cos((j * TAU) / 6) + 0.013 * sin(j * 0.31)]
  for (let j = 0; j < n; j++) {
    g.face(
      'soft',
      [pt(j, 0), pt(j + 1, 0), pt(j + 1, h), pt(j, h)],
      tint(c, 0.84 + 0.15 * cos(((j + 0.5) * TAU) / 6))
    )
  }
  g.box('trim', x, y + h, z, w + 0.08, 0.122, 0.15, c)
}
export function side(g, s, fn) {
  g.frame(s * g.width * 0.5, 0, (-s * PI) / 2, fn)
}
export function board(g, x, y, z, w, h, c = 0x32534b) {
  g.box('trim', x, y, z, w, h, 0.072, 0x8b928c)
  g.box('paint', x, y + 0.054, z + 0.04, w - 0.123, h - 0.105, 0.036, c)
  g.box('steel', x, y + 0.012, z + 0.076, w + 0.04, 0.028, 0.16, 0xbec5bf)
}
export function slide(g, x, y, z, w, h, screen = 0xeee9dc) {
  g.box('trim', x, y, z, w + 0.127, h + 0.095, 0.061, 0x2e3031)
  g.box('lit', x, y + 0.045, z + 0.035, w, h - 0.012, 0.015, screen)
  g.box('trim', x, y + h + 0.08, z, w + 0.22, 0.114, 0.14, 0xf2f0e7)
  g.box('trim', x, y - 0.041, z, w + 0.13, 0.06, 0.073, 0x242424)
}
export function speaker(g, x, y, z, w = 0.42, h = 0.86) {
  g.box('paint', x, y, z, w, h, w * 0.86, 0x25272b)
  g.box('soft', x, y + 0.028, z + w * 0.44, w - 0.052, h - 0.057, 0.02, 0x33363b)
  g.box('trim', x, y + 0.044, z + w * 0.473, 0.06, 0.022, 0.02, 0xb6ab8d)
}
export function podium(g, x, y, z, w = 1.38) {
  g.frame(x, z, 0, () => {
    g.box('wood', 0, y, 0, w, 0.088, 0.59, 0x67422f)
    g.box('wood', 0, y + 0.087, 0, w * 0.85, 0.89, 0.49, 0x9d6440)
    g.box('wood', 0, y + 0.98, 0, w + 0.053, 0.087, 0.64, 0xb47d55)
    g.box('steel', 0, y + 1.074, -0.255, w - 0.08, 0.057, 0.039, 0x53535c)
    g.beam('steel', [0.2, y + 1.08, 0.11], [0.175, y + 1.42, -0.04], 0.018, 0.018, ink)
    g.beam('steel', [0.175, y + 1.42, -0.04], [0.125, y + 1.43, -0.19], 0.038, 0.038, ink)
  })
  g.block(x, z, w, 0.63)
}
export function pot(g, x, z, k = 0.94, y = 0) {
  const bronze = 0x80644e
  g.cyl('gloss', x, y, z, 0.166 * k, 0.382 * k, 0xe2ded3, 16, 0.23 * k)
  g.cyl('paint', x, y + 0.368 * k, z, 0.205 * k, 0.02, bronze, 12)
  for (let i = 0; i < 25; i++) {
    const a = i * 2.39,
      l = 0.46 + 0.56 * g.seed(),
      r = 0.19 + 0.25 * g.seed()
    const p = (u, h, v = 0) => [
      x + k * (r * u * sin(a) + v * cos(a)),
      y + k * (0.38 + l * h),
      z + k * (r * u * cos(a) - v * sin(a)),
    ]
    let c = i % 3 === 0 ? 0x4c7544 : i % 3 === 1 ? 0x6c922f : 0x44612c
    g.face('sheet', [p(0, 0), p(0.47, 0.66, -0.088), p(1, 0.93), p(0.47, 0.66, 0.088)], c)
  }
  g.block(x, z, k * 0.37, k * 0.37, 0.8)
}
export function cornices(g, rows = 2) {
  const H = g.height,
    W = g.width,
    D = g.depth
  for (let j = 0; j < rows; j++) {
    const e = 0.41 + j * 0.48,
      y = H - 0.18 + j * 0.086
    for (let s of pair) {
      g.box('ceiling', s * (W / 2 - e), y, 0, 0.22, 0.107, D - 2 * e, 0xeee8da)
      g.box('ceiling', 0, y, s * (D / 2 - e), W - 2 * e + 0.21, 0.107, 0.22, 0xeee8da)
      g.box('lit', s * (W / 2 - e - 0.127), y + 0.01, 0, 0.047, 0.056, D - 2 * e, 0xffe3b0)
      g.box('lit', 0, y + 0.01, s * (D / 2 - e - 0.127), W - 2 * e, 0.056, 0.047, 0xffe3b0)
    }
  }
}
export function skylights(g, nx, nz, y = g.height, wide = g.width - 2, deep = g.depth - 2) {
  for (let j = 0; j < nx; j++)
    for (let k = 0; k < nz; k++) downlight(g, wide * ((j + 0.5) / nx - 0.5), y, deep * ((k + 0.5) / nz - 0.5), 1)
}
export function signboard(g, text, x, y, z, w, h, opts = {}) {
  const key = '标牌 · ' + text
  g.picture(
    key,
    1024,
    Math.max(72, Math.round((1024 * h) / w)),
    (ctx, W, H) => {
      ctx.fillStyle = opts.bg || '#29464e'
      ctx.fillRect(0, 0, W, H)
      ctx.fillStyle = opts.fg || '#f5efdf'
      ctx.font =
        '600 ' + Math.min(H * 0.7, (W / Math.max(text.length, 1)) * 0.87) + 'px "Microsoft YaHei",sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, W / 2, H / 2, W * 0.94)
    },
    true
  )
  g.uv(key, x, y, z, w, h)
}
export function chairs(g, kind, x, z, angle = 0, weight = 1) {
  const office = kind === 'office',
    wood = kind === 'oak',
    white = kind === 'oyster',
    soft = office || white
  const color = office ? 0x34383e : white ? 0xded5c4 : wood ? 0xb7793e : kind === 'blue' ? 0x4a6292 : 0x966c45
  g.model(
    '椅 · ' + kind,
    (m) => {
      if (office) {
        m.cyl('steel', 0, 0.09, 0, 0.034, 0.34, metal, 8)
        for (let j = 0; j < 5; j++)
          m.frame(0, 0, (j * TAU) / 5, () => {
            m.box('steel', 0, 0.076, 0.138, 0.039, 0.038, 0.255, 0x4e5155)
            m.box('paint', 0, 0.02, 0.261, 0.049, 0.075, 0.061, ink)
          })
      } else
        for (let t of pair)
          for (let s of pair)
            m.box(wood ? 'wood' : 'steel', t * 0.193, 0, s * 0.18, 0.034, 0.43, 0.034, wood ? 0x7a4e2c : metal)
      m.box(soft ? 'soft' : 'wood', 0, 0.418, 0, 0.477, soft ? 0.087 : 0.042, 0.449, color)
      for (let t of pair) {
        m.beam(
          wood ? 'wood' : 'steel',
          [t * 0.187, 0.38, 0.18],
          [t * 0.187, soft ? 1.04 : 0.806, 0.265],
          0.026,
          0.037,
          wood ? 0x91613b : metal
        )
        if (soft) {
          m.box('steel', t * 0.244, 0.43, 0.038, 0.024, 0.22, 0.031, metal)
          m.box('soft', t * 0.244, 0.65, 0.038, 0.052, 0.031, 0.304, color)
        }
      }
      m.frame(0, 0, PI / 2, () => {
        const y = soft ? 0.51 : 0.672,
          t = soft ? 1.057 : 0.839,
          b = soft ? 0.073 : 0.035
        m.wall(
          soft ? 'soft' : 'wood',
          [
            [-0.21 - b / 2, y],
            [-0.21 + b / 2, y],
            [-0.287 + b / 2, t],
            [-0.287 - b / 2, t],
          ],
          [],
          0,
          0.446,
          color
        )
      })
    },
    x,
    0,
    z,
    angle,
    weight
  )
  g.contact(x, z, 0.46, 0.47, 0.85)
}

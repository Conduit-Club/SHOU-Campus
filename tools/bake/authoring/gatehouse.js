import { PI, rng } from './geometry.js'
import { shape } from './layout.js'
import { sides } from './details.js'

const light = 0xe2dfd4,
  granite = 0xb5ad9f,
  sill = 0x897f72,
  anodised = 0x8b9694,
  sash = 0x485455

// A low parapet surrounds a recessed flat roof. Dimensions refer to the
// wall faces. The entrance is on the short side facing the driveway.
export function lodge(g, { u, width: w, depth: d, h }, projection = 0) {
  const top = h - 0.76
  const side = -Math.sign(u)
  g.frame(u, 0, 0, () => {
    g.gateBlock(0, 0, w, d)
    g.surface('paving', shape(0, 0, w + 1.33, d + 2.27), 0.094, 0xbdb7ac)
    g.box('stone', 0, 0.087, 0, w, 1.012, d, projection ? 0x988976 : granite)
    g.trim(0, 0.098, 0, w + 0.06, 0.26, d + 0.06, sill)
    g.trim(0, 1.069, 0, w + 0.103, 0.114, d + 0.103, light)
    g.pane(0, 1.18, 0, w - 0.049, top - 1.18, d - 0.049, 0x415868)
    for (const s of sides) {
      for (const t of sides) {
        if (projection)
          g.box('brick', s * (w / 2 - 0.24), 0.22, t * (d / 2 - 0.223), 0.593, top - 0.22, 0.554, 0x595652)
        else g.trim(s * (w / 2 - 0.21), 0.24, t * (d / 2 - 0.18), 0.49, top - 0.24, 0.47, light)
      }
      g.frame(0, (s * d) / 2, s === 1 ? 0 : PI, () => {
        const n = Math.max(3, Math.round((w - 0.9) / 1.24))
        const bay = (w - 0.9) / n
        for (let j = 0; j <= n; j++) {
          const x = (j - n / 2) * bay
          g.trim(x, 1.16, 0.019, 0.075, top - 1.14, 0.116, anodised)
          g.trim(x, 0.35, 0.005, 0.026, 0.72, 0.021, sill)
          if (j % 2 === 1 && j < n) g.trim(x + bay / 2, 1.19, 0.019, 0.031, top - 1.71, 0.073, sash)
        }
        g.trim(0, top - 0.54, 0.019, w - 0.93, 0.075, 0.107, anodised)
        for (const y of [0.58, 0.83]) g.trim(0, y, 0.005, w - 0.46, 0.016, 0.026, sill)
      })
      g.trim((s * w) / 2, top - 0.54, 0, 0.12, 0.075, d - 0.81, anodised)
      for (const z of [-0.28, 0, 0.28]) g.trim((s * w) / 2, 1.18, z * d, 0.119, top - 1.18, 0.076, anodised)
    }
    g.frame(side * (w / 2 + 0.085), 0.39, (side * PI) / 2, () => {
      g.trim(0, 0.091, 0, 1.23, 2.53, 0.162, sash)
      g.pane(0, 0.336, 0.089, 1.01, 2.14, 0.069, 0x283e4a)
      g.trim(0, 1.04, 0.13, 1.02, 0.088, 0.056, anodised)
      g.trim(0.377, 0.88, 0.193, 0.043, 0.48, 0.068, light)
      g.trim(0, 0.091, 0.231, 1.38, 0.067, 0.405, sill)
      g.unit('illuminated', 0, top - 0.078, 0.13, 0.82, 0.072, 0.16, 0xffedc6)
    })
    if (projection) {
      // Project the stone fascia over the wicket. The red outriggers
      // are visible both from the campus and from the street.
      const left = -w / 2 - 0.514,
        right = w / 2 + projection
      const length = right - left,
        mid = (side * (right + left)) / 2
      const n = Math.ceil((length - 0.84) / 0.73)
      g.trim(mid, top + 0.063, 0, length, 0.315, d + 2.07, 0xd3c1a2)
      g.trim(mid, top + 0.356, 0, length + 0.178, 0.121, d + 2.26, 0xe4d2b5)
      for (let j = 0; j <= n; j++) {
        const x = mid + (j / n - 0.5) * (length - 0.84)
        g.trim(x, top - 0.163, 0, 0.187, 0.242, d + 1.76, 0x943728)
      }
      for (const t of sides) {
        g.trim(0, top - 0.438, (t * d) / 2, w - 0.83, 0.347, 0.127, 0xcbbc9d)
        g.trim(0, top + 0.467, t * (d / 2 + 0.16), w + 0.82, 0.123, 0.224, 0xdccbaf)
      }
      g.unit('illuminated', side * (w / 2 + projection / 2), top - 0.189, 0, 0.134, 0.044, 1.92, 0xffefc9)
      // Short evergreen planter beneath the street-facing windows.
      const bed = w - 1.34,
        z = d / 2 + 0.51
      g.trim(0, 0.092, z, bed, 0.39, 0.89, 0x9e9381)
      g.trim(0, 0.481, z, bed + 0.06, 0.105, 0.94, 0xcebea3)
      g.gateBlock(0, z, bed, 0.89)
      const plants = Math.floor(bed / 0.68)
      for (let i = 0; i < plants; i++) {
        const x = bed * ((i + 0.5) / plants - 0.5),
          height = 0.329 + (i % 3) * 0.055
        g.cyl('garden', x, 0.577, z, 0.39, height, 0x50662b, 7, 0.441)
        g.cyl('garden', x, 0.577 + height, z, 0.441, 0.157, i % 2 ? 0x718442 : 0x648137, 7, 0.264)
      }
    }
    g.trim(0, top - 0.037, 0, w + 0.28, 0.18, d + 0.34, sash)
    g.box('roof', 0, top + 0.14, 0, w + 0.81, 0.33, d + 0.79, light)
    g.trim(0, top + 0.47, 0, w + 0.53, 0.08, d + 0.47, 0x645d56)
    for (const s of sides) {
      g.trim(0, top + 0.47, s * (d / 2 + 0.276), w + 0.78, 0.29, 0.23, light)
      g.trim(s * (w / 2 + 0.273), top + 0.47, 0, 0.23, 0.29, d + 0.34, light)
    }
    const length = w - 1.61
    g.trim(0, top + 0.546, 0, length, 0.041, 1.66, 0x4d5052)
    for (const s of sides) {
      g.trim((s * length) / 2, top + 0.55, 0, 0.13, 0.092, 1.77, anodised)
      g.trim(0, top + 0.55, s * 0.83, length, 0.092, 0.12, anodised)
    }
  })
}

// Stack glyphs from a single unspaced signMaterial texture. Both the
// tall stone marker and the smaller masonry piers read top to bottom.
export function verticalSign(g, key, x, top, z, sizes) {
  const width = 160 * sizes.length + 16
  for (const [i, size] of sizes.entries()) {
    const u = (8 + 160 * i) / width,
      v = u + 160 / width
    const bottom = top - size
    const l = x - size * 0.413,
      r = x + size * 0.413
    g.face(
      key,
      [
        [l, bottom, z],
        [r, bottom, z],
        [r, top, z],
        [l, top, z],
      ],
      0xffffff,
      [u, 0, v, 0, v, 1, u, 1]
    )
    top = bottom
  }
}

// Gate leaves folded back against a pier, clear of the street and
// the neighbouring wicket. The black rollers sit below the rail.
export function foldedGate(g, x, z, w) {
  const count = Math.ceil(w / 0.133)
  const spacing = (w - 0.16) / count
  const dark = 0x48474a
  g.gateBlock(x, z, w, 0.38)
  for (let i = 0; i <= count; i++) {
    const u = x + (i - count / 2) * spacing
    g.trim(u, 0.164, z, 0.051, 1.384, 0.362, dark)
    g.trim(u, 0.096, z, 0.089, 0.081, 0.324, 0x343434)
    if (i === count) continue
    for (const t of sides)
      for (const y of [0.237, 0.864])
        g.beam('metal', [u, y, z + t * 0.182], [u + spacing, y + 0.59, z - t * 0.182], 0.035, 0.045, anodised)
  }
  for (const t of sides) {
    g.trim(x + t * (w / 2 - 0.078), 0.153, z, 0.162, 1.433, 0.41, 0x424041)
    g.trim(x + t * (w / 2 - 0.078), 0.251, z, 0.167, 1.233, 0.416, 0x8d9092)
  }
}

// Low lane dividers beside the pedestrian opening. A single footprint
// includes the bottom rail and cabinets below the collision cut.
export function divider(g, u, length) {
  g.gateBlock(u, 0, 0.342, length)
  g.trim(u, 0.089, 0, 0.342, 0.137, length, granite)
  g.trim(u, 0.222, 0, 0.282, 0.89, 0.53, sash)
  g.trim(u, 1.105, 0, 0.289, 0.113, 0.55, 0xe4bd62)
  for (const t of sides) {
    const post = length / 2 - 0.112
    g.trim(u, 0.21, t * post, 0.087, 0.864, 0.09, anodised)
    for (const y of [0.45, 0.995]) g.trim(u, y, (t * post) / 2, 0.074, 0.066, post, 0xc3c6c1)
    g.trim(u, 0.796, t * (post + 0.026), 0.104, 0.094, 0.074, 0xf2dfaa)
  }
}

// Low planting follows the face of the name tablet. The front row
// rounds off at each end. Leave the calligraphy visible over the flowers.
export function flowerBorder(g, x, z, width, base) {
  const rand = rng(Math.round(width * 100))
  const count = Math.ceil((width - 0.45) / 0.245)
  const outline = []
  for (let j = 0; j <= count; j++) {
    const t = j / count
    const u = x + (t - 0.5) * (width - 0.45)
    const v = z + 0.24 * Math.sin(t * Math.PI) - 0.18 * Math.abs(2 * t - 1) ** 12
    outline.push([u, v + 0.25])
    const h = 0.27 + rand() * 0.078
    g.cyl('garden', u, base + 0.11, v, 0.251, h, rand() > 0.52 ? 0x7c873b : 0x71813c, 6, 0.157)
    if (j === 0 || j === count) continue
    g.cyl('garden', u, base + 0.119, z - 0.19, 0.219, h + 0.07, 0x597136, 6, 0.145)
    for (let i = 0; i < 3; i++) {
      const tone = rand()
      g.trim(
        u + (i - 1) * 0.099,
        base + h + 0.141,
        z - 0.31 + rand() * 0.24,
        0.114,
        0.082,
        0.102,
        tone < 0.13 ? 0xe9906a : tone < 0.38 ? 0xc53348 : 0xa22136,
        rand() * 1.2,
        rand() * 0.69
      )
    }
  }
  const bed = [[x - width / 2, z - 0.41], ...outline, [x + width / 2, z - 0.41]]
  g.prism('stone', bed, base, 0.135, 0x8c8579, 'garden', 0x67723c)
  g.gateBlock(x, z, width - 0.18, 0.83)
}

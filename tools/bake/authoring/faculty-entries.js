import { arc, PI } from './geometry.js'
import { span } from './fabric.js'
import { sides, hip } from './details.js'
import { shopfront } from './architecture.js'
import { entrySteps } from './entry-steps.js'
import { marineTerrace, engineeringTower, facultyEntries, lifeBSteps, porches } from './faculty-plan.js'
import { signMaterial, sign } from './materials.js'

const white = 0xe2ded2,
  pale = 0xeadabe,
  brick = 0x827b78,
  sill = 0xb0aba1,
  frame = 0x30383c,
  glass = 0x405763

// The glazed panels return into the porch above the entrance doors.
// All depths here are measured from the back wall towards the street.
function lights(g, x, y, z, w, h, cols, rows) {
  g.pane(x, y, z, w, h, 0.084, glass)
  for (let i = 0; i <= cols; i++) g.trim(x + w * (i / cols - 0.5), y, z + 0.056, 0.074, h, 0.09, frame)
  for (let i = 0; i <= rows; i++) g.trim(x, y + (h * i) / rows - 0.038, z + 0.061, w, 0.076, 0.108, frame)
}

function letter(g, text, x, y, z, size = 0.77) {
  const key = 'facultyLetter' + text
  if (!g.mats[key]) signMaterial(g.mats, key, text, '#f2e2c1', 'Georgia,serif', 0, 'bold', 88)
  sign(g, key, x, y, z, size * 0.86, size)
}

// Cut both the brick surround and the stepped reveals from the same arc.
// Food A has a fine stone edge. Life Sciences B has a deep double moulding.
function surround(
  g,
  base,
  spring,
  r,
  half,
  top,
  front,
  depth,
  mouldings,
  crown = [
    [half, top],
    [-half, top],
  ]
) {
  const profile = (radius) => [[-radius, base], ...arc(0, spring, radius, -PI / 2, PI / 2, 30), [radius, base]]
  const hole = profile(r)
  g.wall('brick', [...hole, [half, base], ...crown, [-half, base]], [], front - depth / 2, depth, brick)
  let outer = r
  for (const [thickness, projection, color] of mouldings) {
    const inner = outer - thickness
    g.wall(
      'stone',
      [...profile(outer), ...profile(inner).reverse()],
      [],
      front + (projection - depth) / 2,
      depth + projection,
      color
    )
    outer = inner
  }
}

function foodA(g, { depth: z, steps: { top: y } }, key) {
  g.trim(0, y, 0.18, 6.46, 7.74 - y, 0.16, white)
  shopfront(g, 6.41, y, 0.34, 2.98, 1)
  for (let i = -1; i <= 1; i++) lights(g, 2.04 * i, 4.14, 0.3, 1.69, 2.88, 1, 2)
  surround(g, y, 3.61, 3.23, 5.26, 8.36, z + 0.15, 0.72, [[0.18, 0.09, white]])
  g.trim(0, 8.36, z + 0.092, 10.73, 0.24, 0.52, sill)
  g.trim(0, 8.59, z + 0.11, 10.76, 0.087, 0.59, white)
  sign(g, key, 0, 7.38, z + 0.184, 4.03, 0.78)
  signMaterial(
    g.mats,
    'foodLatin',
    'COLLEGE OF FOOD SCIENCE AND TECHNOLOGY',
    '#f7eddb',
    'Georgia,serif',
    -10,
    'bold',
    48
  )
  sign(g, 'foodLatin', 0, 7.01, z + 0.18, 5.53, 0.32)
  letter(g, 'A', -4.35, 4.85, z + 0.2, 0.86)
  // A tall white frame with three pairs of narrow lights, under a
  // separate flat canopy at the end of the tiled range.
  g.trim(0, 15.54, z - 1.99, 10.47, 3.78, 4.09, 0xd4c8b9)
  g.trim(0, 8.68, z + 0.05, 7.92, 10.37, 0.19, white)
  for (const i of [-1, 0, 1]) {
    lights(g, 2.44 * i, 8.89, z + 0.18, 2.07, 9.52, 2, 4)
    g.trim(2.44 * i, 8.69, z + 0.27, 0.132, 10.15, 0.22, white)
    g.trim(2.44 * i, 13.31, z + 0.29, 2.14, 0.39, 0.14, white)
  }
  for (const x of [-3.65, -1.22, 1.22, 3.65]) g.trim(x, 8.67, z + 0.28, 0.37, 10.37, 0.45, white)
  g.trim(0, 19, z - 1.38, 11.99, 0.4, 6.41, white)
  g.trim(0, 19.38, z - 1.38, 12.04, 0.14, 6.48, sill)
}

function foodC(g, { depth: z, w, steps: { top: y } }, key) {
  // The narrow stair tower stands proud on the east of the recess.
  const post = -7.55
  g.trim(post, 15.44, z + 0.13, 4.44, 3.11, 6.08, brick)
  g.trim(post, 18.5, z + 0.21, 4.74, 0.31, 6.45, sill)
  for (const x of [post - 0.94, post + 0.94]) {
    g.trim(x, 1.31, z + 3.27, 0.42, 15.43, 0.19, white)
    g.trim(x, 1.48, z + 3.38, 0.16, 15.02, 0.093, frame)
  }
  lights(g, 0, y, 0.23, w, 7.54 - y, 6, 4)
  shopfront(g, 5.74, y, 0.39, 3, 0)
  g.trim(0, 7.14, z / 2, w, 0.6, z + 0.48, white)
  g.trim(0, 7.74, z + 0.09, w + 0.64, 7.33, 0.35, white)
  for (const s of sides) lights(g, s * 1.93, 8.26, z + 0.35, 3.47, 5.43, 2, 3)
  g.trim(0, 11.26, z + 0.53, w, 0.34, 0.18, sill)
  g.trim(0, 14.21, z + 0.21, w + 0.32, 1.04, 0.42, brick)
  sign(g, key, 0, 14.39, z + 0.446, 3.96, 0.72)
  letter(g, 'C', post, 5.15, z + 3.37)
}

// Two projecting end faces frame the entrance to Life B. The broad
// horizontal screen cuts across the foot of the upper vertical fins.
function lifeEnds(g) {
  for (const [x, z] of [
    [-162.92, -122.34],
    [-162.02, -162.38],
  ])
    g.frame(x, z, PI / 2, () => {
      for (const k of [-1, 0, 1]) {
        const u = k * 3.61
        g.trim(u, 0.85, 0.091, 3.31, 3.69, 0.25, pale)
        lights(g, u, 1.04, 0.25, 2.86, 3.25, 2, 2)
      }
      g.trim(0, 4.55, 0.24, 12.91, 0.51, 1.36, sill)
      g.trim(0, 4.98, 0.46, 12.39, 4.14, 0.96, brick)
      lights(g, 0, 5.27, 1.02, 11.94, 3.13, 10, 3)
      for (let i = -5; i <= 5; i++) g.trim(i * 1.19, 5.11, 1.19, 0.19, 3.64, 0.36, sill)
      g.trim(0, 8.71, 0.62, 13.02, 0.41, 1.68, white)
      g.trim(0, 9.12, 0.29, 12.93, 0.26, 1.49, sill)
      g.trim(0, 9.34, 0.12, 10.63, 9.71, 0.51, white)
      lights(g, 0, 9.48, 0.48, 9.96, 9.29, 8, 6)
      for (let j = -4; j <= 4; j++) g.trim(j * 1.245, 9.23, 0.6, 0.35, 9.87, 0.59, white)
      for (const u of [-6.46, 6.46]) {
        g.trim(u, 15.21, 0.26, 2.47, 4.14, 0.64, white)
        lights(g, u, 16.27, 0.64, 1.31, 2.18, 1, 2)
      }
      for (const y of [12.06, 15.39]) g.trim(0, y, 0.55, 10.34, 0.18, 0.21, sill)
    })
}

function lifeB(g, key) {
  // Two glazed returns flank the central brick arch. They end inside
  // the raised forecourt, leaving the full width of the stairs clear.
  const { top: y, front } = lifeBSteps
  entrySteps(g, { ...lifeBSteps, rails: false })
  for (let i = -2; i <= 2; i++) g.trim(i * 3.74, y, front / 2, 0.31, 0.005, front, 0xa39a8b)
  // The rectangular border between the two middle stripes is visible
  // from the cross street as well as in the orthophoto.
  g.trim(0, y + 0.001, 4.48, 1.69, 0.007, 2.84, 0x95897c)
  g.trim(0, y + 0.008, 4.48, 1.45, 0.003, 2.58, 0xaea396)
  lights(g, 0, y, 0.26, 21.87, 15.21 - y, 28, 12)
  g.trim(0, 11.44, 0.39, 21.89, 1.41, 0.27, brick)
  g.trim(0, 11.34, 0.53, 21.89, 0.21, 0.37, pale)
  sign(g, key, 0, 11.69, 0.55, 9.11, 0.94)
  const z = 1.68
  surround(g, y, 3.72, 3.82, 6.98, 8.23, z, 1.24, [
    [0.13, 0.05, 0x79726d],
    [0.26, 0.13, pale],
    [0.24, 0.033, 0xe0caa5],
  ])
  shopfront(g, 6.35, y, 0.61, 3.06, 0)
  g.trim(0, 3.45, 0.89, 6.56, 0.27, 0.45, pale)
  g.trim(0, 8.23, 1.05, 14.16, 1.07, 1.39, pale)
  for (const k of [8.16, 9.27]) g.trim(0, k, 1.14, 14.42, 0.21, 1.58, 0xf1e5c9)
  for (const s of sides) {
    g.trim(s * 5.25, y, z + 0.04, 3.68, 1.31, 0.23, 0xcfc1ac)
    g.trim(s * 5.25, y + 1.29, z + 0.13, 3.74, 0.17, 0.38, frame)
    g.trim(s * 5.12, 2.42, z + 0.01, 1.05, 1.23, 0.11, pale)
    g.trim(s * 5.12, 2.54, z + 0.079, 0.83, 1, 0.04, 0xbbaa89)
  }
  for (const side of sides) {
    const x = 9.66 * side
    g.trim(x, y, 1.96, 2.63, 13.21, 3.16, brick)
    lights(g, x, 0.72, 3.61, 2.21, 12.06, 3, 10)
    g.frame(x - 1.32 * side, 1.93, (-side * PI) / 2, () => lights(g, 0, 0.74, 0.054, 2.91, 12.02, 4, 10))
    g.trim(x, 12.91, 1.94, 2.96, 0.33, 3.61, sill)
    g.trim(x, 13.67, 1.94, 2.93, 0.22, 3.47, white)
    g.gateBlock(x, 1.96, 2.63, 3.16)
  }
  letter(g, 'B', 5.26, 6.56, z + 0.043)
}

// Over the west doorway the projecting glazed shade aligns with the
// horizontal bar of the windows in the two narrow side bays.
function glazedHall(g, e, key, marine) {
  const {
    w,
    depth: z,
    steps: { top: y },
  } = e
  lights(g, 0, y, 0.23, w, 7.69 - y, 10, 5)
  shopfront(g, 5.72, y, 0.41, 3.03, 0)
  g.trim(0, 7.33, z + 0.04, w + 0.16, 0.39, 0.56, white)
  g.trim(0, 7.7, z + 0.06, 21.74, 1.44, 0.23, brick)
  sign(g, key, 0, 8.01, z + 0.21, marine ? 11.87 : 4.89, 0.87)
  if (!marine) letter(g, 'B', -8.37, 5.66, z + 0.09)
  for (const side of sides) {
    const x = side * (w / 2 + 1.71)
    g.trim(x, 0.44, z + 0.06, 2.21, 7.01, 0.28, white)
    lights(g, x, 0.67, z + 0.24, 1.94, 6.54, 2, 4)
    g.trim(x, 7.32, z + 0.14, 2.48, 0.38, 0.57, white)
  }
  lights(g, 0, 9.14, z + 0.14, 16.32, 5.99, 16, 4)
  g.trim(0, 12.09, z + 0.195, 16.59, 0.32, 0.24, sill)
  for (const x of [-8.19, -4.09, 0, 4.09, 8.19]) g.trim(x, 9.09, z + 0.23, 0.23, 6.17, 0.39, sill)
  const shade = marine ? 2.06 : 1.28
  g.pane(0, 6.15, z + shade / 2, w + 0.46, 0.064, shade, 0x627b80)
  for (let i = -6; i <= 6; i++) g.trim((i * w) / 12, 6.06, z + shade / 2, 0.071, 0.136, shade + 0.27, frame)
  g.trim(0, 6.1, z + shade, w + 0.53, 0.134, 0.116, frame)
}

// The curtain wall wraps the three facets at the southeast corner. Its
// two projecting ends sit on pale piers with an inset glazed ground floor.
function glazedCorner(g) {
  const bend = [
    [14.65, -112.88],
    [18.9, -112.88],
    [29.37, -123.36],
    [29.37, -128.04],
  ]
  for (let i = 1; i < bend.length; i++)
    span(g, bend[i - 1], bend[i], (l) => {
      const cols = Math.round(l / 1.31)
      lights(g, 0, 0.67, 0.22, l + 0.18, 3.26, cols, 2)
      g.trim(0, 0.09, 0.23, l + 0.25, 0.65, 0.42, pale)
      g.trim(0, 3.89, 0.26, l + 0.38, 0.64, 0.79, frame)
      lights(g, 0, 4.51, 0.39, l + 0.31, 10.43, cols, 10)
      for (const y of [4.5, 9.42, 14.89]) g.trim(0, y, 0.49, l + 0.46, 0.21, 0.22, frame)
      for (const j of sides) g.trim((j * l) / 2, 0.08, 0.22, 0.48, 3.86, 0.48, white)
      cornice(g, l + 0.54)
    })
  span(g, bend[3], [29.37, -153.92], (l) => {
    cornice(g, l)
    for (let j = 0; j < 6; j++) {
      const x = ((j - 2.5) * l) / 6
      for (let k = 0; k < 3; k++) {
        const y = 1.02 + 4.95 * k
        g.trim(x, y - 0.23, 0.08, 3.06, 3.58, 0.24, white)
        lights(g, x, y, 0.24, 2.52, 2.94, 2, 1)
        g.trim(x, y + 2.13, 0.33, 2.58, 0.08, 0.123, frame)
        g.trim(x, y - 0.26, 0.19, 3.12, 0.21, 0.57, pale)
      }
    }
    g.trim(0, 14.77, 0.14, l + 0.59, 0.54, 0.46, brick)
  })
  span(g, [29.37, -153.92], [29.37, -170.12], (l) => cornice(g, l))
}

function cornice(g, l) {
  g.trim(0, 15.08, 0.15, l, 0.35, 0.59, pale)
  g.trim(0, 15.41, -1.65, l, 2.82, 3.61, white)
  const n = Math.round(l / 2.46)
  lights(g, 0, 15.69, 0.23, l - 0.26, 1.66, n, 1)
  for (let i = 0; i <= n; i++) {
    const x = (l - 0.24) * (i / n - 0.5)
    g.trim(x, 15.56, 0.32, 0.25, 2.08, 0.37, white)
    g.trim(x, 17.37, 0.41, 0.42, 0.48, 0.86, sill)
  }
  g.trim(0, 17.81, 0.27, l, 0.27, 1.43, white)
  g.trim(0, 18.07, 0.27, l, 0.18, 1.49, sill)
}

// Recessed gate facing the lake. The freestanding arch is one bay
// behind the tiled canopy and has sloped shoulders below its crown.
function marineEast(g, { w, depth: z, steps: { top: y } }) {
  lights(g, 0, y, 0.25, w, 7.64 - y, 9, 4)
  shopfront(g, 5.88, y, 0.45, 3.18, 1)
  // Quarter-round returns of the stone border below the tiled lintel.
  const right = arc(3.89, 7.51, 1.32, PI, 1.5 * PI, 9)
  const crown = [...right, ...right.toReversed().map(([u, v]) => [-u, v])]
  surround(
    g,
    y,
    3.46,
    2.63,
    3.89,
    7.51,
    7.36,
    0.65,
    [
      [0.14, 0.08, pale],
      [0.17, 0.17, white],
    ],
    crown
  )
  for (let i = 1; i < crown.length; i++)
    g.beam('stone', [...crown[i - 1], 7.35], [...crown[i], 7.35], 0.39, 0.22, white)
  for (const s of sides) {
    g.gateBlock(s * 3.1, 7.04, 1.58, 0.83)
    g.trim(s * 4, y, z - 0.77, 0.86, 0.73, 0.96, pale)
    g.trim(s * 4, 7.07, z - 0.77, 0.92, 0.48, 1.01, white)
    lights(g, s * 6.42, 0.81, z + 0.23, 1.39, 14.29, 1, 8)
    g.trim(s * 5.34, 0.09, z + 0.12, 0.59, 15.18, 0.37, white)
  }
  g.trim(0, 7.54, z - 0.54, 11.43, 0.32, 3.84, white)
  hip(g, 0, z - 0.54, 11.59, 3.88, 7.86, 1.04, 9, 0.24, 0x424145)
  g.trim(0, 8.43, z + 0.08, 10.19, 6.71, 0.35, white)
  lights(g, 0, 9.04, z + 0.32, 9.34, 5.61, 8, 4)
  for (const s of [-1, 0, 1]) g.trim(s * 4.68, 8.86, z + 0.41, 0.29, 6.38, 0.31, white)
  g.trim(0, 11.51, z + 0.32, 9.51, 0.46, 0.44, white)
  g.box('brick', 7.47, 0.08, z - 1.94, 0.79, 18.47, 5.22, brick)
  g.trim(6.62, 0.11, z + 0.24, 2.41, 18.56, 0.78, brick)
  lights(g, 6.62, 1.37, z + 0.69, 1.4, 12.84, 1, 6)
  for (const s of sides) g.trim(6.62 + s * 0.79, 1.03, z + 0.76, 0.19, 13.38, 0.17, pale)
  g.trim(6.62, 14.36, z + 0.7, 1.76, 0.17, 0.24, pale)
  g.trim(6.62, 16.02, z + 0.66, 1.92, 1.73, 0.28, sill)
  for (let i = 0; i < 7; i++) g.trim(6.62, 16.12 + i * 0.23, z + 0.81, 1.94, 0.13, 0.089, frame)
  g.trim(6.62, 18.6, z - 1.74, 2.64, 0.18, 5.58, sill)
  g.trim(7.47, 18.55, z - 1.94, 0.83, 0.18, 5.28, sill)
}

function stairTower(g) {
  const { x, z, w, top } = engineeringTower
  const face = w / 2
  g.box('brick', x, 0.06, z, w, 18.93, w, 0x746d68)
  g.box('stone', x, 18.93, z, w - 0.42, 4.35, w - 0.42, pale)
  g.trim(x, 18.47, z, w + 0.16, 0.63, w + 0.16, white)
  g.trim(x, 22.64, z, w + 0.71, 0.48, w + 0.71, white)
  g.trim(x, 23.11, z, w + 1.47, 0.28, w + 1.47, sill)
  hip(g, x, z, w + 1.56, w + 1.56, 23.38, top - 23.38, 2.97, 2.97, 0x43444a)
  for (let i = 0; i < 4; i++)
    g.frame(x, z, (i * PI) / 2, () => {
      const v = face + 0.11
      lights(g, 0, 0.87, v, 4.71, 14.51, 4, 6)
      for (const u of [-2.45, 0, 2.45]) g.trim(u, 0.12, v + 0.13, 0.41, 15.38, 0.41, pale)
      for (const u of [-2.34, 0, 2.34]) lights(g, u, 19.49, v - 0.22, 1.61, 2.86, 1, 2)
      g.trim(0, 15.33, v + 0.12, 5.16, 0.43, 0.43, pale)
      lights(g, 0, 15.97, v, 1.53, 2.32, 1, 2)
      g.trim(0, 4.28, v + 0.17, w, 0.31, 0.79, sill)
      for (const s of sides) {
        g.trim(s * 3.68, 0.11, v + 0.03, 0.48, 18.88, 0.32, 0x605b56)
        g.trim(s * 1.06, 15.35, v + 0.08, 0.44, 3.69, 0.45, pale)
      }
    })
}

function engineeringHall(g, { w, depth: z, steps: { top: y }, edge }, id, key) {
  const south = id === 42 && edge === 0
  lights(g, 0, y, 0.22, w, 7.66 - y, 8, 4)
  shopfront(g, Math.min(w - 0.7, 5.62), y, 0.42, 3.13, 0)
  g.trim(0, 4.31, z - 0.22, w + 0.49, 0.27, 2.27, white)
  g.trim(0, 4.57, z + 0.82, w + 0.52, 0.13, 0.32, sill)
  for (const s of sides) g.trim(s * (w / 2 + 0.12), 0.09, z + 0.08, 0.36, 7.63, 0.45, sill)
  g.trim(0, 7.57, z + 0.07, w + 0.6, 1.19, 0.29, brick)
  if (south || id === 43) {
    sign(g, key, 0, 7.79, z + 0.253, 3.78, 0.72)
    letter(g, id === 43 ? 'A' : 'B', w / 2 - 0.46, 7.82, z + 0.26, 0.66)
  }
  if (!south) return
  g.trim(0, 8.91, z + 0.06, w + 0.12, 5.64, 0.2, white)
  lights(g, 0, 9.23, z + 0.26, w - 0.61, 4.91, 6, 2)
  g.trim(0, 11.74, z + 0.37, w, 0.23, 0.35, white)
  for (const s of sides) g.trim(s * (w / 2 - 0.14), 8.69, z + 0.13, 0.46, 5.92, 0.65, white)
}

function eastStairs(g, { depth: z, steps }) {
  g.frame(0, z, 0, () => {
    entrySteps(g, { ...marineTerrace, rails: false })
    const { top: y, front } = marineTerrace
    g.trim(0, y, front - 3.42, 3.04, 0.005, 3.04, 0x918980)
    for (const s of sides) {
      g.trim(2.18 * s, y, front - 3.42, 0.39, 0.005, 4.75, 0x968b7d)
      g.trim(0, y, front - 3.42 + 2.18 * s, 3.99, 0.005, 0.39, 0x968b7d)
    }
  })
  entrySteps(g, { ...steps, base: marineTerrace.top, rails: false })
}

// A narrow entrance below each end wing of Marine. These are separate
// from the much deeper west porch, each with its own short flight.
function wingEnd(g, { depth: z, steps: { top: y }, w }) {
  shopfront(g, w - 0.18, y, 0.29, 3.03, 0)
  g.trim(0, 3.51, z - 0.49, w, 4.22, 1.21, white)
  g.trim(0, 3.43, z + 0.3, w + 0.42, 0.34, 2.39, white)
  for (const side of sides) {
    g.beam('metal', [side * 1.52, 2.88, z], [side * 1.52, 3.57, z + 1.29], 0.084, 0.13, frame)
    g.trim(side * 2.98, 0.09, z + 0.1, 2.14, 9.89, 0.28, white)
    lights(g, side * 2.98, 0.42, z + 0.3, 1.89, 9.23, 2, 4)
  }
  g.trim(0, 4.76, z + 0.09, 3.72, 5.17, 0.28, pale)
  lights(g, 0, 5.13, z + 0.31, 3.21, 4.42, 2, 2)
  for (const i of [-1, 0, 1]) {
    g.trim(i * 2.98, 10.74, z + 0.1, 2.48, 3.54, 0.26, white)
    lights(g, i * 2.98, 11.02, z + 0.28, 2.11, 2.94, 2, 1)
  }
}

// The tower on the right of Food B faces the planted avenue, across
// from the paired doors on the projecting ends of the Marine building.
function foodEastEnd(g) {
  g.frame(-61.49, -161.95, PI / 2, () => {
    g.trim(0, 1.13, 0.14, 10.67, 8.23, 0.35, brick)
    for (const j of [-1, 0, 1]) {
      lights(g, j * 2.76, 1.33, 0.36, 2.36, 2.76, 2, 2)
      lights(g, j * 2.76, 5.82, 0.36, 2.36, 2.76, 2, 2)
    }
    g.trim(0, 9.39, 0.18, 10.64, 9.8, 0.49, white)
    lights(g, 0, 9.66, 0.51, 9.75, 9.29, 6, 4)
    for (let j = -3; j <= 3; j++) g.trim(j * 1.63, 9.52, 0.61, 0.27, 9.51, 0.39, white)
    g.trim(0, 9.13, 0.56, 11.21, 0.38, 1.74, sill)
  })
}

function sideHall(g, { w, depth: z, steps: { top: y } }, id, key) {
  const food = id === 35
  lights(g, 0, y, 0.24, w, 7.48 - y, 6, 4)
  shopfront(g, w - 0.56, y, 0.41, 3.12, 1)
  g.trim(0, 3.8, z - 0.25, w + 0.24, 0.31, 1.64, sill)
  for (const side of sides) g.trim(side * (w / 2 + 0.11), 0.25, z + 0.07, 0.25, 7.42, 0.38, white)
  g.trim(0, 7.49, z + 0.11, w + 0.56, 1.28, 0.42, brick)
  sign(g, key, 0, 7.74, z + 0.35, food ? 3.74 : 5.43, 0.73)
  const marker = w / 2 + 0.58
  g.trim(marker, 5.12, z + 0.09, 0.73, 0.94, 0.18, brick)
  letter(g, food ? 'B' : 'A', marker, 5.26, z + 0.206, 0.65)
}

export function facultyPortal(g, id, name) {
  const key = 'faculty' + id
  const text = name.replace(/北楼| [AB] 楼/g, '')
  signMaterial(g.mats, key, text, '#f6efdf', 'KaiTi,STKaiti,serif', 52)
  if (id === 42) stairTower(g)
  if (id === 36) glazedCorner(g)
  if (id === 35) foodEastEnd(g)
  if (id === 34) {
    lifeEnds(g)
    const { x, z, yaw } = facultyEntries.get(id)
    g.frame(x, z, yaw, () => lifeB(g, key))
    return
  }
  for (const e of porches.get(id)) {
    const { x, z, yaw, steps, depth, w, columns } = e
    const marineWest = id === 36 && e.edge === 2
    g.frame(x, z, yaw, () => {
      if (id === 36 && yaw > 0) eastStairs(g, e)
      else entrySteps(g, { ...steps, ramps: marineWest ? [-1] : [], rails: id === 20 || id === 32 })
      for (const [u, v, width, d] of columns) {
        g.trim(u, steps.top, v, width, 7.74 - steps.top, d, white)
        g.trim(u, steps.top, v, width + 0.08, 0.58, d + 0.08, sill)
      }
      g.trim(0, 7.71, depth / 2, w, 0.046, depth, white)
      if (id === 32) foodA(g, e, key)
      else if (id === 20) foodC(g, e, key)
      else if (id === 33 || (id === 35 && yaw > 0)) sideHall(g, e, id, key)
      else if (id === 35 || marineWest) glazedHall(g, e, key, marineWest)
      else if (id === 36 && yaw < 0) wingEnd(g, e)
      else if (id === 36) marineEast(g, e)
      else engineeringHall(g, e, id, key)
    })
  }
}

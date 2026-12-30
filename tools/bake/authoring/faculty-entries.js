import { arc, PI } from './geometry.js'
import { sides, hip } from './details.js'
import { glassDoors } from './architecture.js'
import { entrySteps } from './entry-steps.js'
import { marineTerrace, facultyEntries, porches } from './faculty-plan.js'
import { lifeBSteps } from './aquaculture-plan.js'
import { upperWall, upperReturn, stairNorth, stairSouth } from './marine-plan.js'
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
  g.trim(0, y, 0.046, 6.46, 8.36 - y, 0.11, white)
  glassDoors(g, 6.31, y, 0.2, 2.97, 3)
  for (const x of [-2.1, 0, 2.1]) g.unit('hot', x, 3.49, 0.31, 1.936, 0.231, 0.021, 0x586163)
  for (let i = -1; i <= 1; i++) lights(g, 2.05 * i, 4.67, 0.18, 1.72, 2.72, 1, 2)
  surround(g, y, 3.73, 3.23, 5.26, 8.36, z + 0.15, 0.72, [[0.169, 0.092, white]])
  g.trim(0, 8.36, z - 0.21, 10.79, 0.19, 0.94, sill)
  g.trim(0, 8.55, z - 0.21, 10.84, 0.081, 0.97, white)
  sign(g, key, 0, 7.52, z + 0.184, 4.13, 0.73)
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
  sign(g, 'foodLatin', 0, 7.12, z + 0.18, 5.8, 0.294)
  letter(g, 'A', -4.35, 4.85, z + 0.2, 0.86)
  // In the New Year photographs the six vertical lights step back
  // from the grey arch. The two flanks step back a second time.
  const plane = z - 1.41
  g.trim(0, 8.36, plane - 0.26, 7.91, 8.99, 0.65, white)
  for (const i of [-1, 0, 1]) {
    lights(g, 2.44 * i, 8.82, plane + 0.139, 2.07, 7.74, 2, 5)
    g.trim(2.44 * i, 8.69, plane + 0.24, 0.139, 8.19, 0.22, white)
    g.trim(2.44 * i, 12.49, plane + 0.248, 2.14, 0.39, 0.14, white)
  }
  for (const x of [-3.65, -1.22, 1.22, 3.65]) g.trim(x, 8.64, plane + 0.26, 0.37, 8.69, 0.42, white)
  g.trim(0, 16.59, plane + 0.21, 7.84, 0.3, 0.37, white)
  for (const x of [-3.04, -1.844, 1.832, 3.05])
    for (const y of x > 0 ? [13.481, 15.024] : [8.925, 10.474])
      g.unit('hot', x, y, plane + 0.187, 0.817, 1.417, 0.031, 0x485561)
  for (const s of sides) {
    const x = s * 5.61
    for (const j of [0, 1]) {
      const k = x + s * (0.58 - j * 1.16)
      g.trim(k, 8.47, z - 0.61, 0.89, 0.69, 0.47, 0xb5ada1)
      g.wall('metal', arc(k, 8.81, 0.249, 0, 2 * PI, 16).slice(0, -1), [], z - 0.363, 0.038, 0x56595d)
      for (let i = 0; i < 4; i++) g.trim(k, 8.64 + i * 0.11, z - 0.354, 0.77, 0.042, 0.045, sill)
    }
    g.trim(x, 12.94, z - 1.78, 3.63, 0.94, 0.33, brick)
    g.trim(x, 13.88, z - 1.78, 3.76, 0.175, 0.45, white)
    g.trim(x + s * 0.96, 13.01, z - 2.41, 0.68, 4.28, 0.67, white)
  }
  g.unit('illuminated', 0, 8.212, 1.86, 2.9, 0.047, 0.26, 0xffe2b2)
}

function foodC(g, { depth: z, w, steps: { top: y } }) {
  // A low recessed door with a projecting lintel. Above it two bays
  // of glass are divided by pale mullions and a deep white spandrel.
  glassDoors(g, w - 0.23, y, 0.16, 3.66, 3)
  for (const x of [-2.583, 0, 2.583]) g.unit('hot', x, 3.62, 0.271, 2.447, 0.644, 0.028, 0x464f54)
  g.trim(0, 4.49, z / 2, w, 0.32, z + 0.58, white)
  g.trim(0, 4.43, z + 0.21, w + 0.13, 0.159, 0.31, sill)
  g.unit('illuminated', 0, 4.434, z / 2, w * 0.65, 0.043, 0.19, 0xffedd2)
  g.trim(0, 4.81, z + 0.023, w, 8.21, 0.22, white)
  for (const s of sides) {
    for (const y of [5.36, 9.54]) {
      lights(g, s * 1.86, y, z + 0.19, 3.26, 2.57, 3, 2)
      g.trim(s * 1.86, y - 0.19, z + 0.27, 3.34, 0.19, 0.36, pale)
    }
  }
  for (const x of [-3.63, 0, 3.63]) g.trim(x, 4.72, z + 0.24, 0.337, 8.34, 0.62, white)
  g.trim(0, 8.71, z + 0.23, w, 0.31, 0.49, sill)
  g.trim(0, 12.81, z + 0.2, w + 0.41, 0.34, 0.67, white)
  letter(g, 'C', -7.44, 4.86, z + 3.29, 0.81)
}

function lifeB(g, key) {
  // Two glazed returns flank the central brick arch. They end inside
  // the raised forecourt, leaving the full width of the stairs clear.
  const { top: y, front } = lifeBSteps
  entrySteps(g, { ...lifeBSteps, rails: false })
  for (let i = -2; i <= 2; i++) g.trim(i * 3.36, y, front / 2, 0.31, 0.005, front, 0xa39a8b)
  // The rectangular border between the two middle stripes is visible
  // from the cross street as well as in the orthophoto.
  g.trim(0, y + 0.001, 6.477, 1.44, 0.007, 4.39, 0x95897c)
  g.trim(0, y + 0.008, 6.477, 1.227, 0.003, 4.167, 0xaea396)
  lights(g, 0, y, 0.26, 24.92, 13.32 - y, 28, 11)
  g.trim(0, 11.44, 0.39, 24.99, 1.41, 0.27, brick)
  g.trim(0, 11.34, 0.53, 25.04, 0.21, 0.37, pale)
  sign(g, key, 0, 11.69, 0.55, 9.11, 0.94)
  const z = 1.68
  surround(g, y, 3.72, 3.82, 6.98, 8.23, z, 1.24, [
    [0.13, 0.05, 0x79726d],
    [0.26, 0.13, pale],
    [0.24, 0.033, 0xe0caa5],
  ])
  glassDoors(g, 6.35, y, 0.61, 3.06, 3, 0x70726c)
  for (const i of [-1, 0, 1]) g.unit('hot', i * 2.114, 3.073, 0.768, 1.982, 0.339, 0.024, 0x54625e)
  g.unit('illuminated', 0, 3.409, 1.041, 5.68, 0.037, 0.086, 0xfcebd5)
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
    const x = 10.59 * side
    g.trim(x, y, 2.69, 3.09, 12.86, 4.87, brick)
    lights(g, x, 0.72, 5.19, 2.66, 11.93, 3, 10)
    g.frame(x - 1.55 * side, 2.69, (-side * PI) / 2, () => lights(g, 0, 0.74, 0.054, 4.79, 12.02, 5, 10))
    g.trim(x, 12.91, 2.69, 3.46, 0.33, 5.32, sill)
    g.trim(x, 13.32, 2.69, 3.41, 0.22, 5.13, white)
    g.gateBlock(x, 2.69, 3.09, 4.87)
    g.gateBlock(side * 5.126, 0.882, 3.72, 1.731)
    for (const a of [4.26, 5.32, 6.36]) g.trim(a * side, y, z + 0.157, 0.028, 1.27, 0.022, 0xa39e8e)
    for (const k of [1.101, 1.764]) g.trim(side * 5.25, k, z + 0.156, 3.64, 0.031, 0.019, 0xa39e8e)
    g.trim(side * 7.98, 0.47, 0.316, 0.117, 12.41, 0.228, frame)
    for (const h of [3.76, 7.96, 11.32]) g.trim(side * 7.98, h, 0.399, 2.12, 0.131, 0.23, frame)
  }
  letter(g, 'B', 5.26, 6.56, z + 0.043)
}

// Over the west doorway the projecting glazed shade aligns with the
// horizontal bar of the windows in the two narrow side bays.
function glazedHall(g, e, key) {
  const {
    w,
    depth: z,
    steps: { top: y },
  } = e
  lights(g, 0, y, 0.23, w, 7.69 - y, 10, 5)
  glassDoors(g, 5.72, y, 0.41, 3.32, 2)
  g.trim(0, 7.33, z + 0.04, w + 0.16, 0.39, 0.56, white)
  g.trim(0, 7.7, z + 0.06, 21.74, 1.44, 0.23, brick)
  sign(g, key, 0, 8.01, z + 0.21, 11.87, 0.87)
  for (const side of sides) {
    const x = side * (w / 2 + 1.71)
    g.trim(x, 0.44, z + 0.06, 2.21, 7.01, 0.28, white)
    lights(g, x, 0.67, z + 0.24, 1.94, 6.54, 2, 4)
    g.trim(x, 7.32, z + 0.14, 2.48, 0.38, 0.57, white)
  }
  lights(g, 0, 9.14, z + 0.14, 16.32, 4.46, 16, 4)
  g.trim(0, 12.09, z + 0.195, 16.59, 0.32, 0.24, sill)
  for (const x of [-8.19, -4.09, 0, 4.09, 8.19]) g.trim(x, 9.09, z + 0.23, 0.23, 4.58, 0.39, sill)
  const shade = 2.06
  g.pane(0, 6.15, z + shade / 2, w + 0.46, 0.064, shade, 0x627b80)
  for (let i = -6; i <= 6; i++) g.trim((i * w) / 12, 6.06, z + shade / 2, 0.071, 0.136, shade + 0.27, frame)
  g.trim(0, 6.1, z + shade, w + 0.53, 0.134, 0.116, frame)
}

// Recessed gate facing the lake. The freestanding arch is one bay
// behind the tiled canopy and has sloped shoulders below its crown.
function marineEast(g, { w, depth: z, steps: { top: y } }) {
  lights(g, 0, y, 0.25, w, 7.64 - y, 9, 4)
  glassDoors(g, 5.88, y, 0.45, 3.31, 2)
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
    g.trim(s * 5.22, 0.09, z - 0.34, 0.32, 10.78, 0.42, white)
  }
  g.trim(0, 7.54, z + 0.15, 10.13, 0.32, 3.94, white)
  hip(g, 0, z + 0.15, 10.21, 4.02, 7.86, 1.19, 9.66, 0.43, 0x424145)
  g.trim(0, 8.35, z - 0.87, 10.22, 2.32, 0.24, brick)
  // The recessed window band faces the open balcony between the two
  // roofs. Its frame continues to the beam over the side of the arch.
  const mid = (stairSouth + upperReturn) / 2
  const width = upperReturn - stairSouth
  g.trim(-161.95 - mid, 10.67, z - 0.91, width, 0.29, 0.49, white)
  g.frame(-161.95 - mid, upperWall - 21.53, 0, () => {
    g.trim(0, 10.96, 0.163, width, 0.31, 0.34, white)
    lights(g, 0, 11.27, 0.16, width - 0.43, 2.64, 12, 3)
    for (const u of [-width / 2 + 0.19, -3.31, 3.31, width / 2 - 0.19])
      g.trim(u, 10.96, 0.31, 0.45, 6.91, 0.48, white)
    g.trim(0, 13.61, 0.34, width, 0.45, 0.51, white)
    g.trim(0, 14.02, 0.34, width, 0.67, 0.49, pale)
  })
  // The tall narrow light is on the projecting stair, not the portal.
  const u = -161.95 - (stairNorth + stairSouth) / 2
  g.frame(u, z, 0, () => {
    g.trim(0, 0.06, 0.119, 3.63, 18.84, 0.32, brick)
    for (const [start, h, n] of [
      [1.56, 2.24, 2],
      [4.69, 11.36, 6],
    ]) {
      g.trim(0, start - 0.19, 0.241, 2.69, h + 0.38, 0.34, white)
      lights(g, 0, start, 0.481, 2.34, h, 2, n)
    }
    g.trim(0, 16.69, 0.31, 3.22, 1.11, 0.32, pale)
    g.trim(0, 16.84, 0.51, 2.72, 0.84, 0.128, frame)
    g.trim(0, 17.79, 0.41, 3.83, 0.23, 0.49, white)
    for (const side of sides) g.trim(side * 1.62, 17.46, 0.39, 0.27, 0.42, 0.33, white)
    g.trim(0, 18.14, 0.32, 4.29, 0.22, 0.53, sill)
  })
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
  glassDoors(g, w - 0.18, y, 0.29, 3.03)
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

export function facultyPortal(g, id, name) {
  const key = 'faculty' + id
  const text = name.replace(/ [ABC] 楼/g, '')
  if (id !== 20) signMaterial(g.mats, key, text, '#f6efdf', 'KaiTi,STKaiti,serif', 52)
  if (id === 34) {
    const { x, z, yaw } = facultyEntries.get(id)
    g.frame(x, z, yaw, () => lifeB(g, key))
    return
  }
  for (const e of porches.get(id)) {
    const { x, z, yaw, steps, depth, w, columns } = e
    const marineWest = id === 36 && e.edge === 2
    g.frame(x, z, yaw, () => {
      if (id === 36 && yaw > 0) eastStairs(g, e)
      else entrySteps(g, { ...steps, ramps: marineWest ? [-1] : [], rails: id === 32 })
      for (const [u, v, width, d] of columns) {
        g.trim(u, steps.top, v, width, 7.74 - steps.top, d, white)
        g.trim(u, steps.top, v, width + 0.08, 0.58, d + 0.08, sill)
      }
      if (id !== 20 && id !== 32) g.trim(0, 7.71, depth / 2, w, 0.046, depth, white)
      if (id === 32) foodA(g, e, key)
      else if (id === 20) foodC(g, e)
      else if (marineWest) glazedHall(g, e, key)
      else if (id === 36 && yaw < 0) wingEnd(g, e)
      else if (id === 36) marineEast(g, e)
    })
  }
}

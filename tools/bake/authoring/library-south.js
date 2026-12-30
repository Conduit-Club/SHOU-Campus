import { PI } from './geometry.js'
import { sides, windows } from './details.js'
import { libraryScreen } from './library-lantern.js'
import { C } from './materials.js'
import { libraryDoors } from './library-doors.js'
import { libraryBase } from './library-plan.js'
import {
  southDoor,
  southGlass,
  southStairs,
  eastReturn,
  portico,
  porticoStairs,
  galleryTop,
  galleryDeck,
} from './library-south-plan.js'

const sash = 0x444b50
function stairs(g, levels) {
  for (const [u, v, w, d, y] of levels) {
    g.box('stone', u, -libraryBase, v, w, y + libraryBase, d, 0xaaa49e)
    // Set the pale nosing flush with the riser. An overhanging box
    // shortens the next tread by its full projection.
    const front = v + d / 2,
      x = u - w / 2
    g.face(
      'solid',
      [
        [x, y - 0.039, front + 0.001],
        [x + w, y - 0.039, front + 0.001],
        [x + w, y, front + 0.001],
        [x, y, front + 0.001],
      ],
      0xd1cbc0
    )
    g.box('solid', u, y, front - 0.022, w, 0.002, 0.044, 0xd1cbc0)
  }
}
function tallLight(g, x, y, z, w, h, panes) {
  windows(g, x, y, z, w, h, panes, {
    tone: 0x415b60,
    bar: 0.076,
    transom: 0.73,
    border: 0.085,
    frame: sash,
    warm: 0,
  })
  g.box('stone', x, y + h + 0.024, z + 0.073, w + 0.21, 0.14, 0.28, C.sand)
  g.box('stone', x, y - 0.119, z + 0.038, w + 0.2, 0.12, 0.27, C.stone)
}

// DJI_0180, 03:25–03:39. Stone jambs go all the way back to
// the glass. There is no canopy over the flight at this corner.
function southPortal(g) {
  const top = southStairs.at(-1)[4]
  stairs(g, southStairs)
  for (const s of sides) {
    g.box('stone', s * 3.634, 0.121, -2.02, 1.062, 4.55, 4.35, C.sand)
    g.box('stone', s * 3.147, top, -2, 0.149, 3.63, 4.36, C.stone)
    g.box('stone', s * 3.31, 0.12, 0.153, 0.376, 4.55, 0.23, C.sand)
    g.box('light', s * 1.87, 4.524, -1.55, 0.39, 0.049, 0.39, 0xffefca)
  }
  g.box('stone', 0, 4.571, -2.04, 8.42, 0.56, 4.49, C.stone)
  g.box('stone', 0, 4.68, -0.36, 8.32, 5.03, 1.06, C.sand)
  g.box('stone', 0, 4.61, 0.18, 8.49, 0.28, 0.23, C.stone)
  for (const u of [-1.91, 0, 1.91]) {
    g.box('stone', u, 5.83, 0.18, 1.23, 2.59, 0.117, C.stone)
    tallLight(g, u, 6.05, 0.27, 0.91, 2.16, 1)
  }
  g.box('solid', 0, top, southGlass - 0.079, 6.26, 3.57, 0.17, 0x262f34)
  for (const u of [-2.02, 0, 2.02]) {
    libraryDoors(g, u, top, southGlass + 0.052, 1.746, 1, 2.63)
    windows(g, u, top + 2.75, southGlass + 0.06, 1.75, 0.719, 2, { tone: 0x364950, warm: 0, transom: 0 })
  }
  for (const s of sides) g.box('stone', s * 1.01, top, southGlass + 0.103, 0.225, 3.54, 0.31, C.stone)
}

function southGallery(g) {
  stairs(g, porticoStairs.slice(0, -1))
  const top = galleryTop
  g.prism('stone', galleryDeck, -libraryBase, top + libraryBase, 0xaaa49e, 'pave', C.pave)
  g.line('solid', galleryDeck[4], galleryDeck[5], top - 0.039, 0.039, 0.014, 0xd1cbc0)
  g.box('stone', 0, 4.57, -1.36, 16.65, 0.32, 3.47, C.sand)
  // Return the end wall into the gallery and support the final bay.
  g.box('brick', 8.11, 0.084, -1.74, 0.396, 4.512, 3.24, C.brick)

  for (let j = -2; j <= 2; j++) {
    const x = j * 3.32
    if (j % 2 === 0) g.box('light', x, 4.529, -1.19, 0.382, 0.045, 0.382, 0xffeecb)
    if (j === 0) libraryDoors(g, 0, top, -3.04, 2.53, 1, 2.88)
    else windows(g, x, top, -3, 3.25, 3.39, 2, { tone: C.teal, transom: 0.8, frame: sash, warm: 0 })
    tallLight(g, x, 5.73, 0.079, 1.98, 3.15, 1)
  }
  for (let i = 0; i <= 5; i++) {
    const x = (i - 2.5) * 3.32
    g.box('stone', x, 0.083, -0.21, 0.5, 4.57, 0.5, C.sand)
    g.box('stone', x, 0.084, -0.21, 0.548, 0.59, 0.548, C.stone)
    g.box('stone', x, 4.38, -0.21, 0.56, 0.22, 0.56, C.sand)
  }
  // A high ventilation slot in the blind return, followed by a
  // barred screen at the end of the arc overlooking the lake.
  g.box('metal', -12.48, 2.91, 0.076, 4.63, 0.52, 0.12, C.bars)
  for (let j = 0; j < 4; j++) g.box('metal', -12.48, 2.92 + 0.146 * j, 0.162, 4.74, 0.04, 0.11, 0x878785)
  g.box('glass', -17.85, 6.62, 0.086, 2.36, 2.35, 0.12, C.teal)
  libraryScreen(g, -17.85, 6.59, 0.193, 2.41, 2.43, 2)
}
function eastLobby(g) {
  // The outer corner turns on one round post. The wall behind it
  // sits on the original ground level, clear of the tower steps.
  g.cyl('stone', 0, 0.078, -0.18, 0.18, 4.65, C.sand, 14)
  g.cyl('stone', 0, 0.08, -0.18, 0.23, 0.23, C.stone, 14)
  g.box('stone', 0, 4.56, -1.23, 8.23, 0.34, 3.26, C.sand)
  windows(g, 0, 0.112, -2.73, 8.04, 4.33, 6, { tone: 0x43565c, warm: 0, transom: 0.72 })
  libraryDoors(g, 0, 0.093, -2.51, 4.13, 2, 2.84)
  for (const x of [-3.16, 3.16]) g.box('metal', x, 0.085, -2.65, 0.115, 4.47, 0.216, sash)
  for (const x of [-12.27, -10.04, -6.85, -4.62, -2.39, -0.16, 2.07]) tallLight(g, x, 5.8, 0.07, 1.61, 2.89, 1)
  for (const x of [-11.4, -6.79]) tallLight(g, x, 1.14, 0.068, 3.82, 3.16, 2)
  tallLight(g, 5.19, 0.98, 0.078, 1.27, 8.14, 1)
  g.box('glass', 8.81, 6.53, 0.09, 2.34, 2.41, 0.12, C.teal)
  libraryScreen(g, 8.81, 6.48, 0.213, 2.55, 2.54, 2)
}

export function southEntrance(g) {
  for (const [name, site, fn] of [
    ['南门', southDoor, southPortal],
    ['南翼柱廊', portico, southGallery],
    ['东翼门廊', eastReturn, eastLobby],
  ])
    g.group('图文信息中心 · ' + name, () => g.frame(site.x, site.z, site.yaw, () => fn(g)))
  // The low wings meet the windows of the tower at right angles.
  for (const [u, v, a] of [
    [3.94, -16.01, PI],
    [16.01, -4.19, PI / 2],
  ])
    g.frame(u, v, a, () => {
      const side = a === PI ? 1 : -1
      const extra = side === -1 ? 5.91 : 0
      g.box('brick', (-2.76 + extra / 2) * side, 0.082, 0.47, 6.93 + extra, 10.16, 1.27, C.brick)
      g.box('stone', (-2.76 + extra / 2) * side, 9.99, 1.14, 6.93 + extra, 0.31, 0.21, C.stone)
      if (extra) {
        for (const x of [-5.33, -3.12, -0.93]) tallLight(g, x, 5.63, 1.17, 1.56, 3.08, 1)
        for (const x of [-4.91, -1.92]) tallLight(g, x, 0.97, 1.17, 2.63, 3.39, 2)
      }
      g.box('stone', (-2.76 + extra / 2) * side, 0.086, 1.12, 6.93 + extra, 0.66, 0.18, C.stone)
      for (const x of [-5.25, -3.03, -0.83]) tallLight(g, x * side, 5.63, 1.17, 1.56, 3.08, 1)
      for (const x of [-3.98, -0.98]) tallLight(g, x * side, 0.97, 1.17, 2.63, 3.39, 2)
    })
}

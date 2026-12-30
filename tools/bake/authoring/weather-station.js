import { PI, lerp } from './geometry.js'
import { shape } from './fabric.js'
import { entrySteps } from './entry-steps.js'
import { glassDoors } from './architecture.js'
import { station, stationDoors, stationPath } from './weather-plan.js'
import { weatherField } from './weather-field.js'

const chalk = 0xe2e1da,
  ash = 0xaaa8a1,
  grey = 0x777870,
  metal = 0x575c5b,
  frame = 0x434e50
const w = station.w / 2,
  d = station.d / 2,
  sides = [-1, 1]
const { eave, ridge } = station

// The eaves are picked from the two long edges. The shallow rise is
// estimated from the gable and the centre seam visible in the later aerial.
function sheetRoof(g) {
  const u = w + 0.43,
    v = d + 0.37
  g.wall(
    'stone',
    [
      [-w, eave - 0.23],
      [w, eave - 0.23],
      [w, eave - 0.105],
      [0, ridge - 0.074],
      [-w, eave - 0.105],
    ],
    [],
    0,
    d * 2,
    0xcecdc5
  )
  for (const s of sides) {
    const a = [0, ridge, -v],
      b = [0, ridge, v],
      c = [u * s, eave, v],
      f = [u * s, eave, -v]
    g.face('roof', s === 1 ? [a, b, c, f] : [f, c, b, a], 0xe6e7e4, [0, 0, 0, 2.6, 1.6, 2.6, 1.6, 0])
    for (const t of sides)
      g.beam('metal', [0.022 * s, ridge - 0.065, v * t], [u * s, eave - 0.061, v * t], 0.089, 0.145, light)
    for (let i = 1; i <= 9; i++) {
      const t = i / 10
      g.trim(t * u * s, lerp(ridge, eave, t) - 0.016, 0, 0.035, 0.047, 2 * v, light)
    }
    g.trim(u * s, eave - 0.19, 0, 0.171, 0.202, v * 2 + 0.09, light)
    g.trim((u - 0.18) * s, eave - 0.195, 0, 0.34, 0.064, v * 2, ash)
    g.trim(u * s, eave + 0.02, 0, 0.154, 0.05, v * 2 + 0.07, metal)
    for (const t of sides) {
      const z = t * (d - 0.41)
      g.cyl('metal', (w + 0.123) * s, 0.117, z, 0.074, eave - 0.255, light, 9)
      g.trim((w + 0.271) * s, eave - 0.251, z, 0.408, 0.123, 0.122, light)
      for (const y of [0.44, 2.21, 3.94]) g.trim((w + 0.072) * s, y, z, 0.198, 0.039, 0.17, grey)
    }
  }
  g.trim(0, ridge - 0.024, 0, 0.243, 0.078, 2 * v + 0.14, light)
}
const light = 0xcdcfca

function bay(g, x, y, width, h, hood = false) {
  g.trim(x, y - 0.058, 0.043, width + 0.213, h + 0.163, 0.085, 0xd2d0c9)
  g.pane(x, y, 0.098, width, h, 0.068, frame)
  g.trim(x, y - 0.071, 0.165, width + 0.241, 0.079, 0.255, ash)
  for (const s of sides) {
    g.trim(x + (width * s) / 2, y, 0.14, 0.059, h, 0.066, metal)
    g.trim(x, y + (h * (s + 1)) / 2 - 0.029, 0.142, width + 0.059, 0.059, 0.067, metal)
  }
  if (width > 1.08) g.trim(x, y, 0.143, 0.046, h, 0.067, metal)
  if (h > 1.12) g.trim(x, y + h - 0.41, 0.148, width, 0.045, 0.076, metal)
  if (hood) {
    g.trim(x, y + h + 0.084, 0.285, width + 0.31, 0.125, 0.594, chalk)
    for (const s of sides) g.trim(x + s * (width / 2 + 0.094), y - 0.07, 0.272, 0.117, h + 0.235, 0.542, chalk)
  }
}

function entrance(g, door) {
  const { x, z, yaw, width, leaf, top } = door
  g.frame(x, z, yaw, () => {
    entrySteps(g, { ...door, rails: false, finish: 'stone' })
    const h = 2.49
    for (const s of sides) {
      g.trim(s * (leaf / 2 + 0.132), top, 0.111, 0.246, h + 0.18, 0.211, chalk)
      g.trim(s * (leaf / 2 + 0.071), top, 0.195, 0.093, h + 0.073, 0.128, metal)
    }
    glassDoors(g, leaf, top, 0.134, h, 1, frame)
    g.trim(0, top + h + 0.022, 0.178, leaf + 0.53, 0.144, 0.316, chalk)
    const extent = door.front + 0.354
    g.trim(0, 3.294, extent / 2, width + 0.59, 0.16, extent, chalk)
    g.trim(0, 3.454, extent / 2, width + 0.654, 0.065, extent + 0.053, grey)
    g.unit('illuminated', 0, 3.256, 0.725, 0.818, 0.042, 0.181, 0xfff4dc)
    for (const s of sides) {
      const u = s * (width / 2 - 0.127)
      g.beam('metal', [u, 3.452, extent - 0.161], [u, 4.211, 0.051], 0.031, 0.032, grey)
      g.trim(u, 4.132, 0.043, 0.128, 0.139, 0.08, alloy)
    }
  })
}
const alloy = 0x939790

function house(g) {
  g.prism('brick', shape(0, 0, station.w, station.d), 0.025, eave - 0.219, 0xc2bfb6, 'stone', ash)
  g.trim(0, 0.014, 0, station.w + 0.112, 0.412, station.d + 0.109, grey)
  g.trim(0, 0.426, 0, station.w + 0.132, 0.064, station.d + 0.129, ash)
  g.trim(0, eave - 0.333, 0, station.w + 0.21, 0.14, station.d + 0.195, chalk)
  for (const s of sides)
    for (const t of sides) g.trim((w - 0.133) * s, 0.487, (d - 0.135) * t, 0.356, eave - 0.72, 0.36, chalk)
  g.frame(0, -d, PI, () => {
    for (const x of [1.92, 3.61, 5.21]) bay(g, x, 1.735, 0.748, 0.856)
  })
  g.frame(w, 0, PI / 2, () => {
    for (const x of [-8.08, -5.54, -3.08, 4.12, 6.19, 8.24]) bay(g, x, 1.365, 1.283, 1.836, true)
  })
  g.frame(-w, 0, -PI / 2, () => {
    for (const x of [-7.08, -4.58, 4.08, 6.58]) bay(g, x, 2.358, 1.256, 0.89)
  })
  g.frame(0, d, 0, () => {
    for (const x of [-4.61, 3.12, 5.11]) bay(g, x, 1.306, 1.344, 1.886)
  })
  for (const door of stationDoors) entrance(g, door)
  sheetRoof(g)
}

// Full slabs at the two corners. The intervening stones are separate
// so that the grass joints do not cut into either door landing.
function paving(g) {
  const { x, start, end } = stationPath
  const flag = (u, v, w, d, i) => g.box('stone', u, 0.018, v, w, 0.051, d, [0xc2beb0, 0xb7b5aa, 0xbbb7a9][i % 3])
  const via = Math.round((stationDoors[2].z - start) / 0.597)
  for (const [a, b, n] of [
    [start, stationDoors[2].z, via],
    [stationDoors[2].z, end, 47],
  ]) {
    for (let i = a === start ? 0 : 1; i <= n; i++) {
      const v = lerp(a, b, i / n)
      flag(x, v, 1.102, v === start || v === stationDoors[2].z ? 0.586 : 0.374, i)
    }
  }
  for (let i = 0; i < 7; i++) flag(6.291 + i * 0.619, start, 0.394, 1.073, i)
  flag(10.037, stationDoors[2].z, 0.644, 1.029, 1)
}

export function weatherStation(g, b) {
  weatherField(g)
  const { x, z, yaw } = station
  g.frame(x, z, yaw, () => {
    g.group(b.name, () => house(g))
    g.group('气象观测用房 · 石板小径', () => paving(g))
  })
}

import { roomGlass } from './classroom-windows.js'
import { sign, signMaterial } from './materials.js'
export const grey = 0x787775,
  cream = 0xe7e3d6,
  sill = 0xc6c2b6,
  steel = 0x414748,
  slate = 0x393c44

// On both groups, a light reveal stands proud of the grey masonry.
// Keep the fanlight continuous over the narrower lower lights.
export function windowBay(g, u, y, w, h, lights = 2, reveal = true) {
  if (reveal) g.trim(u, y - 0.14, 0.055, w + 0.29, h + 0.3, 0.156, cream)
  g.pane(u, y, 0.143, w, h, 0.079, 0x40555d)
  roomGlass(g, u, y + 0.033, w - 0.057, h - 0.063, 0.2)
  g.trim(u, y - 0.126, 0.16, w + 0.34, 0.122, 0.37, sill)
  for (let i = 0; i <= lights; i++) g.trim(u + w * (i / lights - 0.5), y, 0.207, 0.059, h, 0.061, steel)
  g.trim(u, y + h * 0.724, 0.211, w, 0.064, 0.073, steel)
}

export function letter(g, key, x, y, z) {
  const material = 'aquatic' + key
  signMaterial(g.mats, material, key, '#ebe4d3', 'Arial')
  sign(g, material, x, y, z, 0.72, 0.81)
}

export function outdoorUnit(g, u) {
  if (g.world(u, 0, 0)[1] < 0.1) g.gateBlock(u, 0.64, 1.03, 0.61)
  g.trim(u, -0.014, 0.64, 1.03, 0.269, 0.61, sill)
  g.trim(u, 0.255, 0.64, 0.94, 0.73, 0.54, 0xe1dfd2)
  g.trim(u - 0.091, 0.356, 0.92, 0.62, 0.51, 0.032, 0x65696a)
  for (let i = 0; i < 4; i++) g.trim(u - 0.091, 0.42 + 0.12 * i, 0.941, 0.61, 0.026, 0.026, sill)
  g.trim(u + 0.36, 0.43, 0.24, 0.09, 0.084, 0.54, sill)
}

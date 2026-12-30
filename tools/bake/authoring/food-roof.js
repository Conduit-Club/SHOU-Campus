import { edges, course, openRoof, splitRoof } from './architecture.js'
import { foodRoofs } from './food-plan.js'
import { colonnade, white, stone, dark } from './engineering-bays.js'

// The north-west setback carries through into the equipment court.
function capA(g, { axis, half, slot }) {
  const [[left, z], [right]] = axis
  const rim = (a, b, d, split) => [
    [a, z - d + 2.71],
    [a, z + d],
    [b, z + d],
    [b, z - d],
    [split, z - d],
    [split, z - d + 2.71],
  ]
  const wall = rim(left + 1.28, right - 2.85, 6.42, -100.08)
  const soffit = rim(left, right, half, -101.58)
  const well = rim(left + 4.53, right - 6.33, slot, -95.25)
  g.prism('stone', wall, 12.88, 4.33, white, 'roof', 0x847e78)
  edges(g, wall, (w, i) => {
    if (i !== 2 && i !== 4) colonnade(g, w, 15 + i, 17.32)
  })
  course(g, wall, 16.93, 0.41, 0.97, white)
  g.prism('stone', soffit, 17.023, 0.34, white, 'roof', 0x8e8a83)
  openRoof(g, soffit, well, 17.01, 17.62, 20.88)
  for (const x of [-102.44, -98.66, -94.83, -88.39, -81.95, -75.51, -70.08]) {
    const north = x < -95.25 ? z + 0.4 : z - slot
    g.trim(x, 20.52, (north + z + slot) / 2, 0.229, 0.35, z + slot - north, white)
  }
  for (const x of [-91.56, -85.12, -78.73]) {
    g.trim(x, 17.36, z, 3.27, 0.23, 2.83, stone)
    for (const s of [-1, 1]) {
      g.trim(x + s * 0.739, 17.59, z, 1.33, 0.89, 1.81, 0xbbb5aa)
      g.cyl('metal', x + s * 0.739, 18.48, z, 0.479, 0.091, dark, 12)
    }
  }
  g.trim(-82.99, 19.24, z - 1.77, 24.47, 0.156, 0.153, 0xaaa090)
  g.trim(-86.86, 19.24, z + 1.77, 32.17, 0.156, 0.153, 0xaaa090)
}

function capC(g, { axis, half, slot, d }) {
  const [[a, z], [b]] = axis
  const wall = [
    [a + 1.39, z - d / 2],
    [a + 1.39, z + d / 2],
    [b - 1.19, z + d / 2],
    [b - 1.19, z - d / 2],
  ]
  g.prism('stone', wall, 12.9, 4.47, white, 'roof', 0x85817c)
  edges(g, wall, (w, i) => colonnade(g, w, 22 + i, 17.36))
  course(g, wall, 16.92, 0.469, 0.74, white)
  splitRoof(g, axis, 17.37, half, slot, 3.31, 0x45464c, true)
  // The three rust-coloured louvres cover only the west end of the slot.
  for (let i = 0; i < 3; i++) {
    const x = a + half - slot + 2.15 + i * 4.31
    g.trim(x, 20.61, z, 4.12, 0.136, 4.29, 0x7d4940)
    for (let j = -5; j <= 5; j++) g.trim(x + j * 0.36, 20.734, z, 0.098, 0.064, 4.31, 0xa06655)
  }
}

export function foodRoof(g, id) {
  if (id === 20) capC(g, foodRoofs[20])
  else capA(g, foodRoofs[32])
}

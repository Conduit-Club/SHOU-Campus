import { Quaternion, Vector3 } from 'three'
import { TAU, cos, sin } from './geometry.js'

const up = new Vector3(0, 1, 0)
const sides = [-1, 1]
export const bronze = 0x716a5d
export const gold = 0xb69a63
export const patina = 0x5e5e5b

// Turn a short profile about the line AB, including shoulders, flanges
// and the two end faces. The first component is a fraction of AB.
export function turned(g, a, b, profile, c, n = 12) {
  const v = new Vector3(...b).sub(new Vector3(...a))
  const l = v.length()
  if (l < 0.000001) return
  const rot = new Quaternion().setFromUnitVectors(up, v.normalize())
  const base = new Vector3(...a)
  const ring = ([t, r]) =>
    Array.from({ length: n }, (_, k) => {
      const angle = (k * TAU) / n
      return new Vector3(r * sin(angle), l * t, r * cos(angle)).applyQuaternion(rot).add(base).toArray()
    })
  const bands = profile.map(ring)
  for (let j = 1; j < bands.length; j++) {
    const p = bands[j - 1],
      q = bands[j]
    for (let k = 0; k < n; k++) {
      const m = (k + 1) % n
      g.face('metal', [p[k], p[m], q[m], q[k]], c)
    }
  }
  const bottom = bands[0],
    top = bands.at(-1)
  for (let j = 2; j < n; j++) {
    g.face('metal', [bottom[0], bottom[j], bottom[j - 1]], c)
    g.face('metal', [top[0], top[j - 1], top[j]], c)
  }
}
export const rod = (g, a, b, r, c = bronze, end = r, n = 8) =>
  turned(
    g,
    a,
    b,
    [
      [0, r],
      [1, end],
    ],
    c,
    n
  )

// Slate blocks of varying lengths make up the dark bases of the two
// marine exhibits. The small plates have no legible text in the survey.
export function plinth(g, h, w, d) {
  g.box('slateBlocks', 0, -0.041, 0, w, h + 0.041, d, 0x8f8d8a)
  g.trim(0, h - 0.051, 0, w + 0.016, 0.054, d + 0.016, 0x777473)
  for (const s of sides) {
    g.trim(0, h - 0.416, (s * d) / 2, 0.132, 0.125, 0.014, 0x211e1b)
    g.trim((s * w) / 2, h - 0.416, 0, 0.014, 0.125, 0.132, 0x211e1b)
  }
  g.trim(0, h - 0.784, d / 2 + 0.017, 0.416, 0.28, 0.049, gold)
  for (const x of [-0.176, 0.176])
    for (const y of [-0.746, -0.54]) g.trim(x, h + y, d / 2 + 0.043, 0.018, 0.018, 0.007, 0x544739)
  for (let j = 0; j < 5; j++)
    g.trim(0, h - 0.704 + 0.034 * j, d / 2 + 0.043, j === 4 ? 0.123 : 0.279, 0.008, 0.005, 0x746149)
  g.gateBlock(0, 0, w, d)
}

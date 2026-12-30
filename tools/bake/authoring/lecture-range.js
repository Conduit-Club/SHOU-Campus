import { PI } from './geometry.js'
import { glassDoors } from './architecture.js'
import { firstPlan, southGlass, terraceFrame } from './first-plan.js'
import { lectureLight, lectureNumber, attic, vertical, doubleBay, corner } from './lecture-windows.js'
const iron = 0x404445
function south(g) {
  attic(g, 116.97, 169.24, 7)
  for (let i = 0; i < 4; i++) doubleBay(g, 128.219 + i * 7.121)
  lectureNumber(g, 117.68, 6.643, 0.065)
  for (let i = 0; i < 3; i++) vertical(g, 118.99 + i * 2.239, 6.376, 1.018, 12.853, 3)
  for (let i = 0; i < 2; i++) lectureLight(g, 119.36 + 2.65 * i, 2.05, 2.31, 2.18, 2)

  // At the glass return there are two low exits, at pavement level.
  for (const u of [155.294, 158.315]) {
    vertical(g, u, 3.661, 1.7, 13.192, 5)
    g.frame(u, 0, 0, () => glassDoors(g, 2.242, 0.083, 0.109, 3.078))
  }
  g.pane(156.798, 3.223, 1.132, 6.569, 0.146, 2.27, 0x92a5a9)
  g.trim(156.798, 3.215, 2.27, 6.612, 0.155, 0.106, iron)
  for (const x of [153.53, 156.8, 160.06]) g.trim(x, 3.133, 1.117, 0.106, 0.119, 2.312, iron)
}

function glassBay(g) {
  g.prism('concrete', southGlass, -0.012, 13.152, 0x656360, 'pave', 0xc9bfb3)
  function grid(w, n) {
    g.pane(0, 0.18, 0.021, w, 12.884, 0.129, 0x768d96)
    for (let i = 0; i <= n; i++) g.trim(w * (i / n - 0.5), 0.138, 0.115, 0.063, 12.975, 0.091, iron)
    for (let i = 0; i < 6; i++) {
      g.trim(0, 0.773 + 2.144 * i, 0.095, w, 1.039, 0.061, 0x9facae)
      for (const d of [0, 1.08]) g.trim(0, 0.742 + 2.144 * i + d, 0.163, w, 0.082, 0.116, iron)
    }
    g.trim(0, 12.986, 0.145, w + 0.228, 0.146, 0.208, iron)
  }
  g.frame(164.105, 182.42, 0, () => grid(5.35, 6))
  for (const s of [-1, 1]) g.frame(164.105 + 2.675 * s, 181.475, (s * PI) / 2, () => grid(1.89, 2))
}

function north(g) {
  attic(g, -160.61, -116.97, 6)
  for (let i = 0; i < 3; i++) doubleBay(g, -150 + i * 7.19)
  corner(g, -160.61, -155.41)
  for (const x of [-131.67, -128.18, -124.69, -121.2]) {
    for (const s of [-0.746, 0.746]) {
      lectureLight(g, x + s, 10.4, 0.749, 2.259, 1)
      if (x < -126) lectureLight(g, x + s, 6.217, 0.749, 2.265, 1)
    }
    if (x < -126) lectureLight(g, x, 2.05, 2.26, 2.171, 2)
  }
  lectureNumber(g, -117.682, 13.031, 0)
}

export function lectureRange(g) {
  const outline = firstPlan.geo[0][0]
  g.prism('brick', outline, -0.018, 18.25, 0x746d68, 'solid', 0x777575)
  g.frame(0, 180.53, 0, () => south(g))
  glassBay(g)
  g.frame(0, 159.71, PI, () => north(g))
  g.frame(...terraceFrame, () => {
    g.frame(0, 10.16, 0, () => {
      attic(g, -48.074, 11.19, 8)
      corner(g, -47.905, -41.786)
      for (let i = 0; i < 6; i++) doubleBay(g, -36.944 + 7.174 * i)
      vertical(g, 2.048, 3.5, 1.527, 13.203, 4)
    })
    g.frame(0, -10.66, PI, () => {
      attic(g, -11.19, 39.46, 7)
      for (let i = 0; i < 5; i++) doubleBay(g, 3.829 + 7.173 * i)
      corner(g, 36.491, 39.39)
      for (const x of [-12.524, -8.872, -5.263, -1.602]) lectureLight(g, x, 10.486, 2.502, 2.451, 3)
    })
    g.frame(11.19, -0.25, PI / 2, () => attic(g, -10.41, 10.41, 3))
  })
  g.frame(116.97, 170.12, -PI / 2, () => attic(g, -10.41, 10.41, 3))
}

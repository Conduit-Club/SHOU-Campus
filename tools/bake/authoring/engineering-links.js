import { span } from './fabric.js'
import { sides } from './details.js'
import { PI } from './geometry.js'
import { arcadePiers, engineering, broadLink, lakeLink, labBridge } from './engineering-plan.js'
import { casing, screen, stone, brick, white, dark, labWindow } from './engineering-bays.js'

// Only the two intermediate stories are enclosed. The east elevation
// has six separate pairs, the west a single tall stair light at centre.
function labFace(g, side) {
  g.frame(side < 0 ? -1.35 : 8.33, 23.77, (side * PI) / 2, () => {
    for (const s of sides) {
      for (const y of [5.42, 9.53]) {
        g.trim(s * 11.34, y - 0.43, -0.37, 3.24, 0.43, 0.84, white)
        screen(g, s * 11.34, y, -0.427, 2.92, 2.15, 3, 2)
      }
      g.trim(s * 9.47, 4.22, -0.31, 0.41, 8.57, 0.62, brick)
      if (side < 0) {
        casing(g, s * 4.57, 5.34, 0.068, 1.62, 6.44)
        casing(g, s * 7.49, 5.34, 0.068, 1.62, 6.44)
        for (const u of [4.57, 7.49]) {
          screen(g, s * u, 5.34, 0.02, 1.62, 6.44, 2, 4)
          g.trim(s * u, 7.94, 0.11, 1.62, 0.89, 0.23, white)
        }
      }
    }
    if (side < 0) {
      casing(g, 0, 5.36, 0.11, 5.13, 6.38, 0.21)
      screen(g, 0, 5.36, 0.02, 5.13, 6.38, 5, 6)
      g.trim(0, 7.71, 0.03, 5.14, 1.19, 0.12, 0x75898b)
    } else
      for (let j = 0; j < 6; j++) {
        for (const y of [5.34, 9.51]) labWindow(g, (j - 2.5) * 2.99, y, j + 5, 1.64, 2.34)
      }
    g.trim(0, 12.52, -0.061, 19.42, 0.26, 0.51, white)
    g.trim(0, 12.78, -0.078, 19.47, 0.67, 0.24, brick)
    g.trim(0, 13.45, -0.078, 19.58, 0.117, 0.38, white)
  })
}
export function engineeringBridge(g) {
  const { base, h, d } = broadLink
  g.frame(engineering.x, engineering.z, engineering.yaw, () => {
    g.prism('brick', labBridge, base, 12.74 - base, brick, 'roof', 0xbcae9e)
    g.trim(3.49, base - 0.02, 23.77, d - 0.76, 0.168, 30.82, white)
    for (const v of arcadePiers) {
      g.trim(3.49, 3.91, v, d, 0.36, 0.62, white)
      for (const u of [-1.01, 7.99]) {
        g.trim(u, 0.011, v, 0.65, base, 0.62, white)
        g.trim(u, 0.011, v, 0.71, 0.74, 0.68, stone)
        g.gateBlock(u, v, 0.71, 0.68)
      }
    }
    for (const s of sides) {
      labFace(g, s)
      for (const v of [11.27, 36.31]) {
        g.trim(3.49 + s * 4.032, 12.74, v, 0.23, 0.7, 5.82, white)
        g.trim(3.49 + s * 4.032, 13.41, v, 0.32, 0.116, 5.87, stone)
      }
      for (const v of [17.92, 23.79, 29.63]) {
        g.trim(3.49 + s * 4.54, 4.05, v, 0.62, 0.44, 5.33, white)
        g.unit('illuminated', 3.49 + s * 2.65, 4.166, v, 0.54, 0.063, 0.54, 0xfff2d2)
      }
    }
    // Rows of ground-floor windows continue into the shade of the span.
    for (const s of sides) {
      const v = s < 0 ? 8.36 : 39.18
      g.frame(3.49, v, s < 0 ? 0 : PI, () => {
        for (const u of [-3.3, 0, 3.3]) {
          labWindow(g, u, 1.31, u === 0 && s > 0 ? 2 : 4, 2.13, 2.07)
          g.trim(u, 3.38, 0.13, 2.43, 0.35, 0.36, white)
        }
      })
    }
    // Offset spine over the roof walk. The open sides lie
    // below the southern eaves, with the plant on the eastern terrace.
    g.trim(3.49, 12.735, 23.77, d - 0.95, 0.072, 30.82, 0xbcae9e)
    for (const v of [11.32, 17.55, 23.78, 30.01, 36.24]) {
      for (const u of [0.58, 3.78]) g.trim(u, 12.8, v, 0.42, h - 13.05, 0.48, white)
      g.trim(2.18, h - 0.66, v, 3.58, 0.51, 0.48, white)
    }
    g.trim(2.18, h - 0.33, 23.77, 3.74, 0.28, 30.82, stone)
    g.trim(2.18, h - 0.055, 23.77, 3.23, 0.054, 30.81, 0x6e7072)
    for (const u of [0.36, 4]) g.trim(u, h - 0.21, 23.77, 0.21, 0.27, 30.82, white)
    for (const v of [14.98, 29.57, 32.8]) {
      g.trim(6.91, 12.8, v, 0.97, 0.74, 1.24, 0xceccc0)
      g.cyl('metal', 6.91, 13.54, v, 0.35, 0.08, dark, 12)
    }
  })
}

// Here the bays are open on both floors. No glazing, stair columns or
// ground-level wall across the lane leading to the Jing Lake arch.
export function openLakeBridge(g) {
  const { axis, d, h, base } = lakeLink
  span(g, ...axis, (length) => {
    for (const y of [base, 8.38, h - 0.63]) {
      g.trim(0, y, 0, length, 0.24, d, 0xaaa195)
      for (const s of sides) {
        const v = s * (d / 2 - 0.094)
        g.trim(0, y - 0.17, v, length, 0.42, 0.32, 0x766d66)
        if (y === h - 0.63) {
          g.trim(0, y + 0.24, v, length, 0.29, 0.32, stone)
          g.trim(0, y + 0.52, v, length, 0.114, 0.42, white)
          continue
        }
        g.trim(0, y + 0.23, v, length, 0.76, 0.23, stone)
        for (const offset of [0.29, 0.97]) g.trim(0, y + offset, v, length, 0.081, 0.28, dark)
        g.trim(0, y + 1.08, v, length, 0.078, 0.11, 0x625b51)
      }
    }
    for (const i of [0, 1, 2, 3]) {
      const u = (length - 0.66) * (i / 3 - 0.5)
      g.trim(u, base - 0.25, 0, 0.58, 0.304, d + 0.13, 0x857e77)
      for (const s of sides) g.trim(u, base - 0.21, s * (d / 2 - 0.106), 0.69, h - base + 0.12, 0.55, 0x756f69)
    }
  })
}

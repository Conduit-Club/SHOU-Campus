import { PI } from './geometry.js'
import { bounds, shape, subdivision } from './fabric.js'
import { hip, sides, parapet } from './details.js'
import { unitDoors } from './residence.js'
import { transport, workshops } from './north-courts.js'

const edge = 0xebe9e2,
  glass = 0x364a59,
  slate = 0x424650

// The utility building is set back from the oblique approach to Gate 2.
// Keep the aligned south eaves and the step between the two roof ridges.
export function powerHouse(g, b) {
  g.group(b.name, () => {
    for (const [i, [ring]] of b.geo.entries()) {
      const { x, z, w, d } = bounds(ring)
      const rise = i ? 1.56 : 2.03,
        eaves = b.heights[i] - rise
      g.frame(x, z, 0, () => {
        g.box('brick', 0, 0.07, 0, w, eaves - 0.08, d, 0xd6c9b9)
        g.trim(0, 0.07, 0, w + 0.19, 0.6, d + 0.19, 0x908579)
        g.trim(0, eaves - 0.35, 0, w + 0.62, 0.35, d + 0.61, edge)
        hip(g, 0, 0, w + 0.7, d + 0.73, eaves, rise, w - d, 0.16, 0x4a4948)
        for (const s of sides) {
          g.frame(0, (s * d) / 2, s < 0 ? PI : 0, () => {
            const n = i ? 5 : 7
            for (let k = 0; k < n; k++) {
              const u = ((k + 0.5 - n / 2) * w) / n
              g.trim(u - w / n / 2 + 0.13, 0.34, 0.04, 0.29, eaves - 0.64, 0.36, 0xb7aa9b)
              g.pane(u, eaves - 2.21, 0.05, 2.71, 1.16, 0.16, glass)
              for (const t of [-1, 0, 1]) g.trim(u + t * 0.68, eaves - 2.21, 0.18, 0.073, 1.19, 0.14, slate)
              g.trim(u, eaves - 2.32, 0.11, 2.86, 0.13, 0.37, edge)
              const door = k === 1 || k === n - 2
              if (door) {
                g.trim(u, 0.09, 0.12, 2.76, 3.26, 0.21, 0x656965)
                g.trim(u, 0.12, 0.24, 0.051, 3.22, 0.082, slate)
                g.trim(u, 3.41, 0.52, 3.49, 0.17, 1.18, 0xad9d87)
              } else {
                g.trim(u, 1.64, 0.09, 2.39, 1.04, 0.14, slate)
                for (let j = 0; j < 7; j++) g.trim(u, 1.62 + 0.15 * j, 0.19, 2.45, 0.082, 0.17, 0x888580)
              }
            }
          })
        }
      })
    }
  })
}

// B15–B18 have a central stair slit in each otherwise blind end wall,
// a band of recessed balconies and a setback stairhead at the west end.
export function phaseFourResidence(g, b) {
  const { x, z, w, d } = bounds(b.geo[0][0])
  const h = b.h - 4.12,
    step = h / b.f,
    pitch = (w - 0.86) / 10
  g.frame(x, z, 0, () => {
    subdivision(g, 'paleBalcony', shape(0, 0, w - 0.28, d - 0.36), step, h, 0xeeeae3, pitch, b.f - 1)
    g.box('brick', 0, 0.08, 0, w - 0.32, step - 0.06, d - 0.12, 0x989696)
    g.trim(0, 0.1, 0, w + 0.08, 0.42, d + 0.27, 0x80776e)
    for (const s of sides) {
      g.frame(0, (s * d) / 2, s > 0 ? 0 : PI, () => {
        const front = s < 0 === b.entryNorth
        const entry = s * b.entryOffset
        for (let i = -5; i <= 5; i++) {
          const u = (i * (w - 3.5)) / 10
          if (front && Math.abs(u - entry) < 3.81) continue
          g.pane(u, 1.02, 0.013, 1.47, 1.53, 0.15, glass)
          g.trim(u, 0.952, 0.047, 1.73, 0.093, 0.32, edge)
          g.trim(u, 1.06, 0.103, 0.062, 1.49, 0.068, slate)
        }
        if (front) {
          g.frame(entry, 0, 0, () => {
            g.pane(0, 0.13, 0.053, 6.74, 2.76, 0.147, glass)
            for (const t of sides) {
              for (let i = 0; i < 4; i++) g.trim(t * (2.14 + i * 0.32), 0.12, 0.38, 0.17, 2.84, 0.78, 0x806047)
              g.trim(t * 3.51, 0.11, 0.34, 0.24, 2.83, 0.89, 0x70523d)
              g.pane(t * 4.14, 1.02, 0.11, 0.61, 1.35, 0.154, 0xd3bb86)
            }
            g.trim(0, 2.86, 0.51, 7.59, 0.17, 1.34, 0x674f42)
            g.trim(0, 3.01, 0.57, 7.82, 0.21, 1.55, edge)
          })
        }
        for (let j = 1; j < b.f; j++) {
          const y = j * step
          g.trim(0, y + 0.12, 0.08, w + 0.16, 0.29, 1.21, edge)
          g.trim(0, y + 1.04, 0.54, w - 0.8, 0.072, 0.08, slate)
        }
        for (let i = -5; i <= 5; i++) {
          const u = i * pitch,
            end = Math.abs(i) === 5
          g.trim(u, step, 0.1, end ? 0.73 : 0.34, h - step, 1.01, edge)
          if (Math.abs(i) <= 2 && i !== 0) {
            g.pane(u, step, 0.61, 1.19, h - step - 0.31, 0.21, glass)
            for (const t of sides) g.trim(u + t * 0.61, step, 0.68, 0.104, h - step, 0.29, 0x9b9492)
            for (let j = 1; j < b.f; j++) {
              g.trim(u, j * step - 0.11, 0.73, 1.24, 0.19, 0.09, 0x736f67)
              g.trim(u, j * step + 0.18, 0.73, 1.22, 0.07, 0.11, 0xb4afab)
            }
          }
        }
      })
      g.frame((s * w) / 2, 0, (s * PI) / 2, () => {
        g.trim(0, 0.08, -0.04, d + 0.12, h, 0.39, 0xe3e1dd)
        g.pane(0, 0.43, 0.19, 2.21, h - 0.49, 0.16, glass)
        for (const t of sides) g.trim(t * 1.1, 0.1, 0.22, 0.12, h - 0.07, 0.32, 0x6b6c72)
        for (let j = 1; j < b.f; j++) {
          for (const t of sides) g.trim(0, j * step + t * 0.16, 0.16, d, 0.045, 0.036, 0xc0bcb6)
          g.trim(0, j * step - 0.13, 0.28, 2.08, 0.41, 0.16, 0x60666b)
        }
      })
    }
    unitDoors(g, b, w, d)
    g.trim(0, h, 0, w + 0.96, 0.35, d + 1.1, edge)
    hip(g, 0, 0, w + 1.25, d + 1.41, h + 0.35, 2.16, w - 7.65, d - 6.68, slate)
    g.trim(0, h + 2.51, 0, w - 7.83, 0.08, d - 6.84, 0xbdbbb1)
    parapet(g, 0, 0, w - 7.65, d - 6.68, h + 2.47, 0.27, edge, 0.17)
    g.trim(-w * 0.318, h + 2.57, 0, 6.72, 1.29, 7.73, edge)
    g.trim(-w * 0.318, h + 3.86, 0, 6.57, 0.13, 7.64, 0x969796)
    parapet(g, -w * 0.318, 0, 6.93, 7.9, h + 3.86, 0.17, edge, 0.16)
  })
}

export function transportOffice(g, b) {
  g.group(b.name, () =>
    g.frame(transport.x, transport.z, transport.yaw, () => {
      for (const [i, [x, z, w, d]] of workshops.entries()) {
        const shed = i >= 3
        const top = b.heights[i],
          eaves = top - (shed ? 0.85 : 1.8)
        if (shed) {
          g.box('metal', x, 0.06, z, w, eaves - 0.06, d, 0xa8b4c2)
          for (let j = -2; j <= 2; j++) {
            g.trim(x + j * 5.25, 0.11, z - d / 2 - 0.08, 4.72, 2.94, 0.19, 0x69747c)
            for (let n = 1; n <= 6; n++)
              g.trim(x + j * 5.25, 0.11 + n * 0.44, z - d / 2 - 0.2, 4.74, 0.053, 0.08, 0x959b9c)
          }
        } else subdivision(g, 'brickBays', shape(x, z, w, d), 0.06, eaves, 0xeadbc8, 3.48, 1)
        g.trim(x, eaves - 0.15, z, w + 0.84, 0.18, d + 0.88, 0xe3ddce)
        hip(
          g,
          x,
          z,
          w + 0.93,
          d + 0.95,
          eaves,
          top - eaves,
          w >= d ? (shed ? w : w - 5.5) : 0.16,
          d > w ? d - 5.5 : 0.16,
          shed ? 0x4d77a2 : 0x874e43
        )
      }
      g.surface('paving', shape(10, 17.13, 14.4, 7.65), 0.067, 0xb8b1a2)
      g.pane(-22, 0.13, 2.91, 3.13, 3.24, 0.34, glass)
      g.trim(-22, 3.37, 3.63, 4.6, 0.29, 2.54, edge)
    })
  )
}

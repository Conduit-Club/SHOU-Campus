import { courtLevel, courtRise, courtSupports } from './north-levels.js'
import { shape, subdivision } from './fabric.js'
import { hip, sides } from './details.js'
import { apartmentGreen, fireAprons, transport, workshops } from './north-courts.js'

const edge = 0xebe9e2,
  glass = 0x364a59

// The green double court between B016 and the internal drive is also
// an assembly space on the site plan. Keep it level and free of posts.
export function apartmentGrounds(g) {
  courtSupports(g)
  const { x, z, w, d } = apartmentGreen
  // Two narrow lawns beside the paved spurs in the May overhead
  // view. Leave the west end of B018's ramp and its pad unobstructed.
  g.group('第17小区 · 北门绿地', () => {
    for (const [lo, hi] of [
      [-244.07, -236.99],
      [-233.14, -225.42],
    ]) {
      const w = hi - lo,
        x = (lo + hi) / 2
      g.box('stone', x, courtRise, -285.93, w, 0.079, 2.41, 0xbab4a9)
      g.surface('garden', shape(x, -285.93, w - 0.19, 2.22), courtRise + 0.082, 0x93a66a)
    }
  })
  g.group('第18小区 · 活动场', () =>
    g.frame(
      x,
      z,
      0,
      () => {
        g.surface('paving', shape(0, 0, w + 0.72, d + 0.69), 0.069, 0xbebbb0)
        g.surface('paint', shape(0, 0, w, d), 0.079, 0x4b9982)
        for (const s of sides) {
          const centre = s * 7.24
          g.surface('paint', shape(0, centre, 6.1, 13.4), 0.083, 0x498a7b)
          const mark = (u, v, dx, dz) => g.surface('paint', shape(u, v + centre, dx, dz), 0.092, 0xede6ce)
          for (const t of sides) {
            for (const u of [2.59, 3.05]) mark(t * u, 0, 0.052, 13.45)
            for (const v of [1.98, 5.94, 6.7]) mark(0, t * v, 6.1, 0.052)
            mark(0, t * 4.34, 0.05, 4.72)
          }
          mark(0, 0, 6.1, 0.055)
        }
      },
      courtRise
    )
  )
  // Crossed yellow rectangles are discernible on the finished aprons.
  // Omit stripes under the central access path through each lodge.
  g.group('四期学生公寓 · 登高场地', () => {
    for (const [a, b, axis, depth] of fireAprons)
      g.frame(
        0,
        0,
        0,
        () => {
          const v = axis - depth / 2,
            u = axis + depth / 2
          const shared = fireAprons.some(([start]) => start === b)
          const start = a - 0.445,
            end = b + (shared ? -0.445 : 0.445)
          g.surface('asphalt', shape((start + end) / 2, axis, end - start, depth + 0.74), 0.068, 0x696766)
          const p = [
            [a, v],
            [a, u],
            [b, u],
            [b, v],
          ]
          if (shared) g.strip('paint', [p[3], p[0], p[1], p[2]], 0.11, 0.086, 0xe7bf68)
          else g.strip('paint', p, 0.11, 0.086, 0xe7bf68, true)
          g.strip('paint', [p[0], p[2]], 0.094, 0.086, 0xdbb567)
          g.strip('paint', [p[1], p[3]], 0.094, 0.086, 0xdbb567)
        },
        courtLevel((a + b) / 2, axis)
      )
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
      g.surface('paving', shape(9.37, 16.27, 16.19, 9.37), 0.067, 0xb8b1a2)
      g.pane(-22, 0.13, 2.91, 3.13, 3.24, 0.34, glass)
      g.trim(-22, 3.37, 3.63, 4.6, 0.29, 2.54, edge)
    })
  )
}

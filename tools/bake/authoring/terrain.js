import { Build, PI, TAU, cos, sin, rng, spaced, offset, tint } from './geometry.js'
import { Kit, flat, atlas, polyHit, shape, bounds } from './fabric.js'
import { riversideLawn, paveLayer } from './paving.js'
import { onSideCrossing } from './layout.js'
import { cycleRows } from './parking.js'
import { canvas } from './materials.js'
import { sculptures } from './art.js'
import { barriers, siteTrees, towerEntries } from './enclosure-plan.js'
const regions = atlas.water.map((p) => ({ p, ...bounds(p[0]) }))
export function wet(x, z) {
  return regions.some((r) => x >= r.xmin && x <= r.xmax && z >= r.zmin && z <= r.zmax && polyHit([x, z], r.p))
}
// The chart of soft ground shadows is calculated from the generated floor plans,
// tree radii and paving. No aerial imagery is sampled by the renderer.
export function shadeGround(lights) {
  const S = 3072,
    span = 1900,
    ox = -890,
    oz = -830
  const layer = canvas(S),
    ctx = canvas(S),
    dot = canvas(80),
    scale = S / span
  let t = dot.createRadialGradient(40, 40, 1, 40, 40, 40)
  t.addColorStop(0, '#000')
  t.addColorStop(0.47, 'rgba(0,0,0,.65)')
  t.addColorStop(1, 'rgba(0,0,0,0)')
  dot.fillStyle = t
  dot.fillRect(0, 0, 80, 80)

  function begin(g) {
    g.setTransform(scale, 0, 0, scale, -ox * scale, -oz * scale)
  }
  function draw(g, rings) {
    g.beginPath()
    for (const ring of rings) {
      g.moveTo(...ring[0])
      for (let i = 1; i < ring.length; i++) g.lineTo(...ring[i])
      g.closePath()
    }
    g.fill('evenodd')
  }
  function clear(g) {
    g.resetTransform()
    g.clearRect(0, 0, S, S)
    begin(g)
  }
  function shade(radius, opacity) {
    ctx.resetTransform()
    ctx.filter = 'blur(' + radius + 'px)'
    ctx.globalAlpha = opacity
    ctx.drawImage(layer.canvas, 0, 0)
    ctx.globalAlpha = 1
    ctx.filter = 'none'
    begin(ctx)
  }
  const lamp = canvas(64)
  t = lamp.createRadialGradient(32, 32, 0, 32, 32, 32)
  t.addColorStop(0, '#ff0000')
  t.addColorStop(0.4, 'rgba(255,0,0,.39)')
  t.addColorStop(1, 'transparent')
  lamp.fillStyle = t
  lamp.fillRect(0, 0, 64, 64)
  function update(o) {
    clear(ctx)
    ctx.fillStyle = 'white'
    ctx.fillRect(ox, oz, span, span)
    clear(layer)
    layer.fillStyle = 'black'
    for (const poly of atlas.water) draw(layer, poly)
    shade(3, 0.59)
    clear(layer)
    for (const b of atlas.buildings) if (!b.base) for (const poly of b.geo) draw(layer, poly)
    for (const { wings } of towerEntries) for (const ring of wings) draw(layer, [ring])
    shade(16, 0.3)
    shade(3, 0.51)
    clear(layer)
    layer.beginPath()
    for (const { points } of barriers) {
      layer.moveTo(...points[0])
      for (let i = 1; i < points.length; i++) layer.lineTo(...points[i])
    }
    layer.lineWidth = 0.85
    layer.strokeStyle = 'black'
    layer.stroke()
    shade(1.6, 0.36)
    if (o.forest) {
      ctx.globalAlpha = 0.66
      for (const [x, z, kind, h, width = 1] of siteTrees) {
        const r = h * width * (kind === 1 ? 0.37 : kind === 6 ? 1.1 : 0.56)
        ctx.drawImage(dot.canvas, x - r, z - r, 2 * r, 2 * r)
      }
      ctx.globalAlpha = 1
    }
    if (o.time !== 'day' && o.props) {
      for (const [x, z] of lights) ctx.drawImage(lamp.canvas, x - 9, z - 9, 18, 18)
    }
  }
  return (flags) => {
    update(flags)
    return ctx.canvas
  }
}
export function makeTerrain(mats) {
  const a = new Build(mats),
    S = atlas.surfaces
  const grass = 0x9bac75
  a.group('滩地与草坪', () => {
    flat(a, 'lawn', S.grass, 0, grass)
    for (const [k, p] of atlas.land) {
      // Urban parcels have a landscaped ground treatment, with paving only around actual volumes.
      flat(
        a,
        k === 'parks' ? 'lawn' : 'soil',
        p,
        k === 'parks' ? 0.012 : 0.006,
        k === 'parks'
          ? 0x819859
          : k === 'industrial'
            ? 0xb1ad98
            : k === 'construction'
              ? 0xbda583
              : k === 'residential'
                ? 0x9eaa81
                : 0xbab6a8
      )
    }
    for (const [sp, parts] of atlas.fields)
      flat(a, 'soil', parts, 0.022, sp.includes('soccer') ? 0x729453 : sp.includes('tennis') ? 0x638e80 : 0x988978)
    for (const [outer, ...holes] of atlas.water) {
      for (const path of [outer, ...holes]) {
        for (let i = 0; i < path.length; i++) {
          const p = path[i],
            q = path[(i + 1) % path.length]
          const points = [[...q], [...p], [...p], [...q]].map(([x, z], k) => [x, k < 2 ? -1.48 : 0, z])
          const color = [tint(0x524f43, 0.63), tint(0x524f43, 0.63), tint(0x979073, 1), tint(0x979073, 1)]
          a.face('bank', points, color)
        }
        if (Math.abs(path[0][0]) < 950 && Math.abs(path[0][1]) < 1020)
          a.strip('soil', path, 0.53, 0.017, 0x827858, true)
      }
    }
  })
  a.group('道路与街坊', () => {
    flat(a, 'soil', S.apron, 0.015, 0xb4b0a7)
    flat(a, 'paving', S.plaza, 0.022, 0xcac5bc)
    a.surface('lawn', riversideLawn, 0.026, 0x829652)
    paveLayer(a, 'paving', S.walk, 0.031, 0xd1c6b5)
    paveLayer(a, 'paving', S.lip, 0.038, 0xc3b8a6)
    paveLayer(a, 'asphalt', S.minor, 0.044, 0x918d87)
    paveLayer(a, 'paving', S.edges, 0.05, 0xbeb9aa)
    flat(a, 'paving', S.axis, 0.057, 0xe6d5bd)
    paveLayer(a, 'asphalt', S.asphalt, 0.064, 0x666769)
    flat(a, 'asphalt', S.deck, 0.073, 0x858481)
  })
  const land = a.finish('临港 · 地表')
  const r = new Build(mats)
  r.group('路面标线', () => {
    for (const [, , type, w, path, local, bridge] of atlas.roads) {
      if (!['city', 'highway', 'ring', 'road'].includes(type) || w < 6.7 || path.length < 2) continue
      const far = type === 'highway' || type === 'city'
      const y = bridge ? 0.088 : 0.076
      if (far || type === 'ring' || w > 9) {
        for (const s of [-1, 1]) r.strip('paint', offset(path, s * (w / 2 - 0.34)), 0.135, y, 0xd3cfc0)
      }
      if (far) {
        const n = Math.max(2, Math.round(w / 3.65))
        for (let j = 1; j < n; j++)
          spaced(
            offset(path, (j / n - 0.5) * w),
            12,
            ([x, z], a) => {
              if (onSideCrossing(x, z, 2.6)) return
              r.surface('paint', shape(x, z, 0.18, 5, a), y + 0.002, 0xe6e1ce)
            },
            5
          )
      } else {
        spaced(
          path,
          7.9,
          ([x, z], a) => {
            if ((local && wet(x, z)) || onSideCrossing(x, z, 1.7)) return
            r.surface('paint', shape(x, z, 0.14, 3.3, a), y + 0.002, w >= 9 ? 0xe7c075 : 0xded9cc)
          },
          3
        )
      }
    }
    for (const [x, z, angle, w] of [
      [-49, 299, 0, 10.5],
      [60, 298, 0, 10.5],
      [50, 300, 0, 10.5],
      [-131, 299, 0.24, 10],
      [-133, 399, 0, 7.3],
      [62, 398, 0, 7.3],
      [183, 399, 0, 7.3],
      [-249, -130, 1.54, 10],
      [344, -304, 0.77, 10],
      [407, -59, 1.45, 10],
      [285, 174, 0.78, 10],
      [158, -381, 0, 10],
      [42, -354, -0.49, 10],
      [391, -343, 0.78, 24],
      [465, 68, -0.78, 8.5],
      [195, 265, 0.73, 10],
    ]) {
      r.frame(x, z, angle, () => {
        for (let a = -w * 0.5 + 0.48; a < w * 0.5; a += 0.88)
          r.surface('paint', shape(0, a, 3.7, 0.39), 0.087, 0xe7e2cb)
      })
    }
  })
  land.add(r.finish('城区路面标线'))
  return land
}
// The racks remain fixed when people and vehicles are hidden. Keep the
// knee-high retaining rail in the walk grid below the GLB section cut.
function cycleStands(g) {
  g.surface('paving', shape(227.69, 391.87, 70.43, 6.03), 0.074, 0xbdb7a9)
  for (const { x, z, yaw, n, cover, width, depth } of cycleRows) {
    const pale = cover === 'white'
    g.frame(x, z, yaw, () => {
      const half = width / 2
      if (cover !== 'white') g.surface('paving', shape(0, 0, width + 0.34, depth + 0.18), 0.074, 0xb2ada0)
      if (cover) {
        const steel = pale ? 0x989e9a : 0x586a68
        const top = pale ? 0xe4e1d4 : 0x49796f
        // Shallow transverse fall, one pair of eaves and open ends.
        g.trim(0, 2.26, 0, depth, 0.117, width, top, PI / 2, 0.076)
        for (const s of [-1, 1])
          g.trim(0, 2.24 - s * depth * 0.038, s * (depth / 2 - 0.04), width, 0.15, 0.084, steel)
        for (let i = 0; i <= n; i++) {
          const u = (i - n / 2) * 2.8
          g.trim(u, 0.073, -depth * 0.425, 0.083, 2.27, 0.083, steel)
          g.trim(u, 2.192, 0, depth - 0.11, 0.098, 0.081, steel, PI / 2, 0.076)
          g.trim(u, 0.074, -depth * 0.425, 0.148, 0.24, 0.151, 0x918e86)
        }
      }
      // Leave the non-roofed rows open to the sky. The two rails and
      // a narrow strip of paving stay put even at low occupancy.
      for (const h of [0.24, 0.52]) g.trim(0, h, -0.931, width, 0.039, 0.047, 0x808785)
      for (let i = 0; i <= n; i++) g.trim(i * 2.8 - half, 0.072, -0.931, 0.053, 0.501, 0.056, 0x686e6f)
      g.gateBlock(0, -0.931, width + 0.1, 0.22)
    })
  }
}

export function makeCommons(mats) {
  const g = new Kit(mats),
    r = rng(1912)
  const line = (points, w, c, y = 0.083) => {
    if (points.length < 4) {
      g.strip('paint', points, w, y, c)
      return
    }
    let stroke = []
    function flush() {
      if (stroke.length > 1) g.strip('paint', stroke, w, y, c)
      stroke = []
    }
    spaced(points, 1.4, (p) => {
      if (wet(...p)) flush()
      else stroke.push(p)
    })
    flush()
  }
  const signs = [1, -1]
  function roundSquare(cx, cz, rad, flower = false) {
    g.frame(cx, cz, PI / 4, () => {
      g.cyl('stone', 0, -1.64, 0, rad + 0.68, 1.7, 0xbeb2a4, 96)
      g.ring('pavers', 0, 0, rad - 0.21, rad + 0.6, 0, TAU, 0.068, 0.087, 0xb0a48d, 90)
      const ring = (i, o, y, c, a = 0, b = TAU, h = 0, m = 'paving') =>
        g.ring(m, 0, 0, i, o, a, b, y, h, c, Math.ceil((b - a) * 19))
      ring(0, rad, 0.079, 0xe2d9cc)
      for (let f of [0.14, 0.26, 0.35, 0.63, 0.68, 0.97]) ring(f * rad - 0.32, f * rad + 0.32, 0.085, 0xaba69d)
      for (let f of [0.175, 0.22, 0.3, 0.39, 0.53, 0.589, 0.735, 0.755, 0.943])
        ring(f * rad - 0.077, f * rad + 0.077, 0.088, 0xa1978e)
      if (flower) {
        ring(0, 6, 0.1, 0x718440, 0, TAU, 0.19, 'lawn')
        for (let k = 0; k < 14; k++) {
          if (k === 0 || k === 13 || k === 6 || k === 7) continue
          const a = (k * TAU) / 14
          ring(7.3, 13.2, 0.09, k % 2 ? 0x728944 : 0x4b782f, a + 0.014, a + 0.436, 0.24, 'lawn')
          ring(8.4, 12.4, 0.34, k % 2 ? 0xa43e21 : 0xa42820, a + 0.039, a + 0.409, 0.18, 'solid')
          for (let j = 0; j < 5; j++) {
            let t = a + 0.073 * j + 0.061
            g.cyl('solid', 10.74 * sin(t), 0.52, 10.74 * cos(t), 0.83, 0.21, tint(0xc53229, 0.78 + r() * 0.42), 8)
          }
        }
        ring(0, 4.5, 0.36, 0x879742, 0, TAU, 0.3, 'lawn')
        for (let k = 0; k < 9; k++) {
          const a = (k * TAU) / 9,
            rad = 2.98
          g.cyl('solid', sin(a) * rad, 0.66, cos(a) * rad, 0.87, 0.39, 0x567737, 10, 0.61)
        }
        for (let t of signs) g.surface('paint', shape(0, t * 13, 5.5, 14), 0.094, 0xe8dfcb)
      } else {
        g.ring('stone', 0, 0, 0, 5.1, 0, TAU, 0.09, 0.014, 0xb9ae9c, 54)
        for (let k = 0; k < 24; k++) {
          const angle = (k * TAU) / 24
          g.frame(0, 0, angle, () => {
            g.surface('paint', shape(0, rad * 0.69, 0.14, rad * 0.61), 0.093, 0x877c71)
            if (k % 3 === 0) g.surface('paint', shape(0, rad * 0.68, 2.9, rad * 0.59), 0.096, 0xcfbca8)
          })
          if (k % 3 !== 0) {
            ring(rad * 0.74, rad * 0.937, 0.096, 0x899654, angle + 0.004, angle + TAU / 24 - 0.012, 0.17, 'lawn')
            ring(rad * 0.735, rad * 0.752, 0.1, 0xbdb4a4, angle, angle + TAU / 24, 0.23, 'stone')
          }
        }
      }
    })
  }
  g.group('图文广场与花坛', () => {
    roundSquare(92, -52, 36.9)
    roundSquare(154, -112, 20, true)
    g.frame(92, -52, PI / 4, () => {
      for (let i of signs) g.surface('paving', shape(0, 30 * i, 10, 18), 0.121, 0xe7ddcb)
      g.surface('paving', shape(32, 0, 18, 10), 0.12, 0xe7ddcb)
      for (let j = -2; j <= 2; j++) g.trim(29, 0.125, j * 1.11, 8, 0.026, 0.074, 0xb9b1a3)
      for (let s of signs) {
        for (let j = 0; j < 5; j++) g.trim(15 * s, 0.094, 34 + (j - 2) * 1.54, 1.22, 0.58, 1.48, 0x63813f)
        g.trim(14 * s, 0.078, 34, 1.08, 0.49, 7.67, 0x74814a)
        g.trim(14 * s, 0.55, 34, 0.82, 0.24, 7.61, 0x648349)
      }
    })
    g.frame(154, -112, PI / 4, () => {
      g.surface('paving', shape(0, 28, 6.6, 16.3), 0.126, 0xdacdb6)
      for (let i = 0; i < 13; i++) g.trim(0, 0.131, 20 + i, 6.5, 0.022, 0.09, 0x998871)
      for (let s of signs)
        g.strip(
          'paving',
          [
            [s * 8, -17],
            [s * 16, -17],
            [s * 16, -13],
            [s * 23, -13],
            [s * 23, -6],
            [s * 29, -6],
            [s * 29, 7],
            [s * 22, 7],
            [s * 22, 17],
            [s * 32, 17],
            [s * 32, 24],
          ],
          1.12,
          0.062,
          0xbc9973
        )
    })
    for (const s of signs) {
      line(offset(atlas.axis, s * 14), 0.64, 0x7a7167)
      line(offset(atlas.axis, s * 9.7), 0.21, 0x9d8574)
      line(offset(atlas.axis, s * 9.2), 0.095, 0x9f8a75)
      line(offset(atlas.axis, s * 5.5), 0.34, 0x8c8275)
    }
    spaced(
      atlas.axis,
      8.7,
      ([x, z], a) => {
        if (wet(x, z)) return
        g.frame(x, z, a, () => {
          g.surface('paint', shape(0, 0, 28, 0.27), 0.086, 0xac9a87)
          for (const s of signs)
            for (const d of [7, 12.5]) {
              g.surface('paint', shape(s * d, 0, 1.94, 1.94), 0.091, 0x7c7762)
              g.surface('lawn', shape(s * d, 0, 1.6, 1.6), 0.094, 0x6d8744)
            }
        })
      },
      3
    )
    for (let s of signs)
      line(
        [
          [15 + s * 3, -15 + s * 3],
          [79 + s * 3, -79 + s * 3],
        ],
        0.48,
        0xa79b90
      )
    for (let i = 0; i < 13; i++)
      line(
        [
          [4 + i * 3, -14],
          [4 + i * 3, -64],
        ],
        0.06,
        0x948c81
      )
    // Terrace gardens and two parking courts.
    for (const [x, z, w, d] of [
      [-12, -68, 64, 5],
      [-36, -42, 5, 34],
      [41, 76, 4, 34],
      [-34, 53, 6, 31],
      [-22, 66, 17, 7],
      [3, 70, 24, 4],
      [-15, -78, 38, 3],
    ]) {
      g.trim(x, 0.065, z, w, 0.19, d, 0xa69e8e)
      g.box('grass', x, 0.2, z, w - 0.55, 0.37, d - 0.55, 0x607b39)
    }
    g.frame(5, 26, -PI / 2, () => sculptures(g))
  })
  g.group('南部示范园 · 环湖步道', () => {
    const [x, z] = [-126.6, 741]
    g.ring('paving', x, z, 48.1, 56, 0, TAU, 0.079, 0, 0xcbbaa6, 160)
    g.ring('paint', x, z, 50, 52.3, 0, TAU, 0.083, 0, 0xb95848, 160)
    g.ring('paint', x, z, 50.1, 50.2, 0, TAU, 0.086, 0, 0xf1d693, 160)
    for (let i = 0; i < 48; i++) {
      const a = (TAU * i) / 48
      g.frame(x + sin(a) * 48.7, z + cos(a) * 48.7, a, () => {
        g.trim(0, 0.03, 0, 0.16, 1.04, 0.16, 0x72655a)
        g.trim(0, 0.96, 0, 6.47, 0.09, 0.1, 0x715748)
      })
    }
    for (const [ox, oz, angle] of [
      [-214, 561, -0.44],
      [-172, 686, 0.9],
    ]) {
      g.frame(ox, oz, angle, () => {
        g.cyl('paving', 0, -1.55, 0, 9.3, 1.68, 0xd6bfab, 36)
        g.ring('stone', 0, 0, 6.7, 7.36, 0.35, 3.54, 0.12, 0.44, 0xcabbac, 24)
      })
    }
    for (const [x, z] of [[-207, 652]]) {
      g.cyl('paint', x, 0.077, z, 8, 0.012, 0x719eaf, 30)
      g.cyl('grass', x, 0.09, z, 2.56, 0.31, 0x9ab44f, 24)
    }
  })
  g.group('明湖 · 试验水面', () => {
    for (const [x, z, a] of [
      [-7, 104, 0.05],
      [9, 110, 0.09],
      [-147, 51, 0.23],
    ]) {
      g.frame(x, z, a, () => {
        for (let i = -3; i <= 3; i++) {
          g.trim(i * 2.9, -1.24, 0, 0.21, 0.18, 10.3, 0xb1c2c5)
          if (i % 2 === 0) g.trim(0, -1.24, i * 2.5, 17.6, 0.17, 0.18, 0x94c7cc)
        }
      })
    }
  })
  g.group('自行车棚与停车架', () => cycleStands(g))
  return g.finish('公共空间')
}

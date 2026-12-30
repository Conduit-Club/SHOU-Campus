import { len, mix2 } from './geometry.js'
import { span } from './fabric.js'
import { course, parapet, splitRoof } from './architecture.js'
import { hotelHeight } from './shangyuan-plan.js'

const stone = 0xe2d9ca,
  edge = 0xebe6dc,
  slate = 0x79736c,
  glass = 0x3f5256
const sides = [-1, 1]
const { low, high, terrace, top } = hotelHeight
const at = (a, b, d) => mix2(a, b, d / len(a, b))

// On the court side the paired windows share a dark surround below
// the eave. The last row sits in a single recessed continuous band.
function bay(g, x, y, w, rail) {
  g.trim(x, y - 0.106, 0.085, w + 0.18, 2.06, 0.22, 0xb4a998)
  g.pane(x, y, 0.194, w, 1.83, 0.164, glass)
  for (const s of sides) g.trim(x + s * w * 0.276, y, 0.297, 0.071, 1.82, 0.061, 0x757572)
  g.trim(x, y + 1.291, 0.301, w, 0.063, 0.062, 0x80807b)
  g.trim(x, y - 0.114, 0.195, w + 0.26, 0.12, 0.393, edge)
  if (!rail) return
  for (const dy of [0.24, 0.47, 0.71]) g.trim(x, y + dy, 0.359, w + 0.19, 0.049, 0.076, 0x8c8679)
  for (const s of sides) g.trim(x + s * w * 0.48, y - 0.02, 0.306, 0.056, 0.761, 0.167, slate)
}

function wall(g, p, q, n, levels, start = 0, spacing = 3.44) {
  span(g, p, q, (w) => {
    const pitch = w / n,
      cap = levels === 5 ? high : low
    const y0 = start === 0 ? 0.091 : terrace - 0.09
    const band = cap - 2.84
    g.trim(0, y0, -0.122, w, cap - y0, 0.327, stone)
    g.trim(0, band, 0.046, w, 2.78, 0.105, slate)
    g.trim(0, band - 0.2, 0.112, w, 0.231, 0.255, edge)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - n / 2) * pitch
      for (let j = start; j < levels; j++) {
        const last = j === levels - 1
        const y = last ? band + 0.401 : 2.04 + j * spacing
        bay(g, x, y, pitch * (last ? 0.85 : 0.689), !last)
      }
      if (i === 0 || i % 2 === 1) {
        const a = i
        const u = (a - n / 2) * pitch
        g.trim(u, y0, 0.078, 0.438, band - y0, 0.224, slate)
        g.trim(u + 0.253, y0, 0.167, 0.127, band - y0 - 0.14, 0.322, edge)
      }
      g.trim(x + pitch / 2, band, 0.205, 0.18, cap - band, 0.45, edge)
    }
    g.trim(w / 2, y0, 0.096, 0.384, band - y0, 0.281, slate)
    g.trim(0, cap - 0.41, 0.095, w + 0.1, 0.34, 0.459, edge)
  })
}

// A deep, flat stair landing cuts into the two legs of the hotel
// at the change in storey count. The long window is perpendicular to
// the housing access road opposite the building.
function stair(g, tall, stair) {
  g.prism('stone', stair, high - 0.36, top - high - 0.42, stone, 'roof', 0x86827b)
  parapet(g, stair, top - 0.78, stone, 0.21, 0.69)
  const [a, b] = [tall[0], tall[5]]
  span(g, a, b, (l) => {
    g.trim(0, 0.067, -0.043, l, top - 0.84, 0.18, stone)
    for (let k = 0; k < 5; k++) {
      const y = 1.41 + k * 3.54
      g.pane(l * 0.174, y, 0.117, 1.42, 2.79, 0.186, glass)
      g.trim(l * 0.174, y + 2.23, 0.223, 1.41, 0.068, 0.081, 0x88887d)
    }
    for (const s of sides) g.trim(l * 0.174 + s * 0.747, 1.37, 0.191, 0.116, 17.14, 0.224, edge)
    g.trim(0, top - 1.06, 0.086, l, 0.32, 0.28, stone)
  })
}

// The shorter roof is cut off along the street, rather than square to
// its ridge. Interpolate both sheets to the same compound end wall.
function westRoof(g, [a, b, c, d]) {
  const rim = low + 2.56
  const line = (t) => [mix2(a, d, t), mix2(b, c, t)]
  const v = ([x, z], y) => [x, y, z]
  for (const sign of sides) {
    const outer = line(sign < 0 ? 0 : 1),
      lip = line(0.5 + sign * 0.127)
    const [p, q] = outer,
      [u, w] = lip
    const sheet = [v(p, low), v(q, low), v(w, rim), v(u, rim)]
    g.face('tile', sign < 0 ? sheet.reverse() : sheet, 0x505156)
    course(g, outer, low - 0.31, 0.37, 0.497, edge, false)
    course(g, lip, low - 0.06, rim - low + 0.081, 0.27, stone, false)
    course(g, lip, rim + 0.012, 0.108, 0.374, edge, false)
    const end = [v(p, low - 0.03), v(u, rim), v(u, low - 0.03)]
    g.face('solid', sign < 0 ? end.reverse() : end, stone)
    g.beam('metal', v(p, low + 0.02), v(u, rim + 0.037), 0.212, 0.136, slate)
  }
  const [p, q] = line(0.373),
    [u, w] = line(0.627)
  for (let i = 0; i <= 8; i++) {
    const a = mix2(p, q, i / 8),
      b = mix2(u, w, i / 8)
    g.line('stone', a, b, rim - 0.27, 0.27, 0.226, edge)
  }
  const x = at(a, b, len(a, b) * 0.589),
    z = at(d, c, len(d, c) * 0.476)
  span(g, x, z, (w) => {
    g.trim(0, low - 0.2, 0, w, 3.11, 3.86, stone)
    g.trim(0, low + 2.91, 0, w + 0.07, 0.076, 3.97, slate)
    g.trim(0, low + 2.986, 0, w - 0.53, 0.051, 3.424, 0x757470)
  })
}

// Two connected wings sit on the retail podium. Keep the re-entrant
// corner flat. Extruding the whole street footprint would seal it in.
export function hotelWings(g, { ground, ring: r, hotel }) {
  const { axis, face, tall, short, stair: head } = hotel
  g.prism('stone', ground, 0.072, terrace - 0.372, stone, 'roof', 0xb2a798)
  g.prism('stone', tall, terrace - 0.198, high - terrace + 0.198, stone, 'roof', 0x928b82)
  g.prism('stone', short, terrace - 0.153, low - terrace + 0.153, stone, 'roof', 0x978e86)
  splitRoof(g, axis, high, 6.477, 1.54, 2.91)
  westRoof(g, short)
  stair(g, tall, head)
  // Blank ends, slit windows and the gray returns are on the back lane.
  wall(g, at(r[2], r[1], 4.37), at(r[1], r[2], 0.4), 8, 5)
  wall(g, at(r[1], r[0], 0.54), at(r[0], r[1], 5.51), 5, 5)
  wall(g, at(ground[9], ground[8], 6.18), at(ground[8], ground[9], 7.74), 10, 4, 0, 3.23)
  span(g, ground[2], ground[1], (w) => {
    g.trim(-w / 2 + 2.1, 0.089, -0.06, 4.23, high - 0.441, 0.319, slate)
  })
  span(g, r[3], r[2], (w) => {
    for (let i = 0; i < 5; i++) {
      const y = 1.74 + 3.48 * i
      const x = w * 0.127
      g.trim(x, y - 0.133, -0.089, 1.302, 2.013, 0.263, 0xc9bba7)
      g.pane(x, y, 0.051, 1.086, 1.76, 0.154, glass)
      g.trim(x, y + 1.16, 0.142, 1.098, 0.063, 0.108, slate)
      g.trim(x, y - 0.069, 0.083, 1.248, 0.112, 0.244, edge)
    }
  })
  // From the pavement, two courses rise above the shop signs on the
  // long side and one on the side returning to the path to Gate 4.
  wall(g, at(face[0], face[1], 12.76), at(face[1], face[0], 0.22), 5, 5, 3)
  wall(g, at(face[1], face[2], 0.22), at(face[2], face[1], 0.94), 10, 5, 3)
  wall(g, at(short[3], short[2], 0.64), at(short[2], short[3], 0.74), 10, 4, 3)
  wall(g, at(short[0], short[3], 0.38), at(short[3], short[0], 0.38), 4, 4, 3)
  for (let f = 0; f < 2; f++) {
    const y = 5.09 + 3.7 * f
    span(g, ground[6], ground[5], (w) => {
      for (let i = -2; i <= 2; i++) {
        const x = (i * w) / 5
        g.pane(x, y, 0.047, w / 5 - 0.35, 2.37, 0.187, glass)
        for (const s of sides) g.trim(x + s * 0.914, y, 0.156, 0.075, 2.37, 0.085, slate)
      }
    })
  }
  course(g, [r[6], r[5], r[4]], terrace - 0.05, 0.52, 0.27, edge, false)
}

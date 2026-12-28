import { PI } from './geometry.js'

const skirting = 0x958d83,
  granite = 0xcfc9bb,
  edge = 0xe7e1d2,
  steel = 0x596164

// Local +Z points out of the building. All dimensions, including the
// elevation of the door sill, are relative to the surrounding pavement.
export function rail(g, a, b, posts) {
  const [x, y, z] = a,
    [u, h, v] = b
  for (const lift of [0.5, 0.9]) g.beam('metal', [x, y + lift, z], [u, h + lift, v], 0.052, 0.056, steel)
  for (let j = 0; j <= posts; j++) {
    const t = j / posts
    g.trim(x + (u - x) * t, y + (h - y) * t - 0.05, z + (v - z) * t, 0.056, 0.95, 0.056, steel)
  }
  g.guard([x, z], [u, v])
}

// The side return is level at the door. Long climbs break at a flat
// turning pad. The walking surface is baked by the same calls as the mesh.
function sideRamp(g, side, half, front, base, top) {
  const d = 1.87,
    z = front - d / 2,
    flights = top - base > 0.75 ? 2 : 1,
    // At 1:12.5 each 10 cm of run lifts 8 mm. Round in mm before
    // taking the ceiling to keep e.g. a 560 mm rise exactly 7 m long.
    run = Math.ceil(Math.round((top - base) * 1000) / (8 * flights)) / 10
  if (front > d) {
    g.trim(side * (half + 0.05), top, (front - d) / 2, 0.11, 0.098, front - d, granite)
    g.guard([side * half, 0], [side * half, front - d])
  }
  let start = half,
    y = top
  for (let i = 1; i <= flights; i++) {
    const end = start + run,
      h = top + ((base - top) * i) / flights
    if (side > 0) g.ramp(start, end, z, d, y, h, 0xbdb8af)
    else g.ramp(-end, -start, z, d, h, y, 0xbdb8af)
    const stop = i === flights ? end : end + 1.69
    if (stop > end) g.tread((side * (end + stop)) / 2, 0.04, z, stop - end, h - 0.04, d, granite)
    for (const v of [front - d + 0.055, front - 0.055]) {
      const a = side * start,
        b = side * end
      g.beam('stone', [a, y + 0.045, v], [b, h + 0.045, v], 0.127, 0.105, granite)
      rail(g, [a, y, v], [b, h, v], Math.ceil(run / 1.52))
      if (stop > end) {
        g.trim((side * (end + stop)) / 2, h, v, stop - end, 0.092, 0.127, granite)
        rail(g, [b, h, v], [side * stop, h, v], 1)
      }
    }
    start = stop
    y = h
  }
}

// Count includes the rise onto the landing. Give each step a solid
// riser and a separate light nosing, including the top step at the door.
export function entrySteps(
  g,
  { width, front, count, top, run = 0.38, base = 0.083, ramps = [], rails = true, landing = granite, openSide = 0 }
) {
  const half = width / 2,
    rise = (top - base) / count,
    foot = front + (count - 1) * run
  for (let i = 0; i < count; i++) {
    const y = top - i * rise,
      end = front + i * run,
      depth = i ? run : front
    g.trim(0, 0.035, end - depth / 2, width, y - 0.085, depth, skirting)
    g.tread(0, y - 0.05, end - depth / 2, width, 0.05, depth, i ? granite : landing, i ? 'stone' : 'pavers')
    g.trim(0, y - 0.05, end + 0.007, width, 0.046, 0.015, edge)
    g.trim(0, y, end - 0.061, width, 0.004, 0.026, 0x797671)
  }
  for (const s of [-1, 1]) {
    const x = s * (half + 0.116),
      hasRamp = ramps.includes(s)
    if (hasRamp) sideRamp(g, s, half, front, base, top)
    // Sloping cheeks start at the edge of the landing. Leave the return
    // clear on the ramp side so a visitor can turn without a step.
    const open = hasRamp || s === openSide
    const start = open ? front : 0.06
    g.frame(x, 0, -PI / 2, () => {
      const profile = [
        [start, 0.035],
        [foot + 0.15, 0.035],
        [foot + 0.15, base + 0.153],
        [front, top + 0.085],
      ]
      if (!open) profile.push([start, top + 0.085])
      g.wall('stone', profile, [], 0, 0.236, skirting)
    })
    g.beam('stone', [x, top + 0.101, front], [x, base + 0.17, foot + 0.15], 0.275, 0.057, edge)
    if (!open) g.trim(x, top + 0.072, front / 2, 0.275, 0.057, front, edge)
    if (rails) {
      rail(g, [x, top + 0.1, front], [x, base + 0.17, foot + 0.15], Math.ceil((foot + 0.15 - front) / 1.42))
      if (!hasRamp) rail(g, [x, top + 0.1, 0.22], [x, top + 0.1, front], Math.ceil(front / 1.55))
    } else g.guard([x, start], [x, foot + 0.15])
  }
  return foot
}

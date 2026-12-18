export const { sin, cos, atan2, PI, abs, max, min } = Math
export const TAU = PI * 2
export const clamp = (x, a, b) => max(a, min(b, x))
export const lerp = (a, b, t) => a + (b - a) * t
export function inside(p, poly) {
  const [x, y] = p
  let flag = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i],
      b = poly[j]
    if (a[1] > y != b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) flag = !flag
  }
  return flag
}
export function bounds(poly) {
  let xmin = Infinity,
    xmax = -Infinity,
    zmin = Infinity,
    zmax = -Infinity
  for (const [x, z] of poly) {
    xmin = Math.min(x, xmin)
    zmin = Math.min(z, zmin)
    xmax = Math.max(x, xmax)
    zmax = Math.max(z, zmax)
  }
  return { xmin, xmax, zmin, zmax, x: (xmin + xmax) / 2, z: (zmin + zmax) / 2, w: xmax - xmin, d: zmax - zmin }
}
export function polyHit([x, z], p) {
  return inside([x, z], p[0]) && !p.slice(1).some((r) => inside([x, z], r))
}

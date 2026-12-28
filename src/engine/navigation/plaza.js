// The paving behind the inscription and the edge along the avenue
// stay at street level. Two shallow planes rise to a common landing
// over the lakeside footway. Dimensions are in campus coordinates.
export const square = {
  radius: 37.58,
  west: 109.53,
  east: 77.45,
  transition: 22.5,
  rise: 1.152,
  toe: 41.36,
  low: -0.877,
}

export function squareLift(x, z) {
  const distance = Math.min(x - z - square.west, square.east - x - z)
  return square.rise * Math.max(0, Math.min(1, distance / square.transition))
}

// The eastern planted bank slopes back to the garden path. The
// lakeside has a vertical face and a separate lower walking surface.
export function squareGrade(x, z) {
  const dx = x - 92,
    dz = z + 52
  if (Math.abs(dx) > square.toe || Math.abs(dz) > square.toe) return 0
  const r = Math.hypot(dx, dz)
  if (r <= square.radius) return squareLift(x, z)
  if (r >= square.toe || dz > 0 || dx < -dz * Math.tan((34.25 * Math.PI) / 180) - 1e-6) return 0
  const k = square.radius / r
  return (squareLift(92 + dx * k, -52 + dz * k) * (square.toe - r)) / (square.toe - square.radius)
}

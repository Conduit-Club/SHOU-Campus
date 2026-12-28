// Ribs follow the cross-section in local XY. Use the same unit box as
// straight mullions, tilted before applying the building's yaw.
export function rib(g, [x, y, z], [u, v], width, thickness, color) {
  const dx = u - x,
    dy = v - y
  g.unit(
    'zincRib',
    (x + u) / 2,
    (y + v - thickness) / 2,
    z,
    Math.hypot(dx, dy),
    thickness,
    width,
    color,
    0,
    Math.atan2(dy, dx)
  )
}

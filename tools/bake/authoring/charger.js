const white = 0xe7e7df,
  rubber = 0x34383a

export function charger(g, fast) {
  const w = fast ? 0.558 : 0.294
  g.trim(0, 0.077, 0, 0.58, 0.126, 0.406, 0xaba99e)
  g.trim(0, 0.188, 0, fast ? 0.42 : 0.14, 0.976, 0.162, white)
  g.trim(0, fast ? 0.37 : 1.071, 0, w, fast ? 1.34 : 0.513, 0.219, white)
  g.pane(0, 1.155, 0.112, w - 0.078, 0.324, 0.036, 0x324248)
  g.unit('illuminated', 0, 1.236, 0.138, w - 0.144, 0.039, 0.022, fast ? 0x48bdaa : 0x46a9cc)
  const cable = [
    [-w * 0.44, 1.27],
    [-w * 0.67, 1.13],
    [-w * 0.75, 0.57],
    [-w * 0.57, 0.42],
    [0, 0.367],
    [w * 0.69, 0.432],
    [w * 0.87, 0.73],
    [w * 0.74, 1.06],
    [w * 0.46, 1.13],
  ]
  for (let i = 1; i < cable.length; i++) {
    const [x, y] = cable[i - 1],
      [u, v] = cable[i]
    g.trim(
      (x + u) / 2,
      (y + v - 0.031) / 2,
      0.134,
      Math.hypot(u - x, v - y) + 0.012,
      0.031,
      0.031,
      rubber,
      0,
      Math.atan2(v - y, u - x)
    )
  }
  g.trim(w * 0.66, 0.996, 0.133, 0.078, 0.183, 0.076, 0x373f42)
}

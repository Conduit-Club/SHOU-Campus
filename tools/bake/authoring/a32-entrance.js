// The fourth compound drill photos show A032 opening directly in
// the balcony bay. The two solid cheeks rise above all four steps.
export function westCourtDoor(g) {
  const cream = 0xf1ede2,
    granite = 0xb8ab9a,
    dark = 0x465457
  const sill = 0.643,
    end = 1.052,
    going = 0.334
  const half = 1.56
  g.tread(0, 0, (end - 0.66) / 2, 2 * half, sill, end + 0.66, 0xb7aa96, 'stone')
  for (let j = 0; j < 3; j++) {
    const v = end + (j + 0.5) * going,
      h = sill - (j + 1) * 0.14
    g.tread(0, 0, v, 2 * half, h, going, granite, 'stone')
    g.trim(0, h - 0.027, v + going / 2, 3.11, 0.026, 0.014, 0xd7cbbb)
  }
  for (const s of [-1, 1]) {
    g.trim(s * 1.606, 0.013, -0.41, 0.194, 3.312, 1.434, cream)
    g.trim(s * 1.584, 0.054, 1.149, 0.217, 0.812, 1.814, 0xdedacf)
    g.trim(s * 1.584, 0.866, 1.149, 0.232, 0.05, 1.834, 0xf1eee9)
    g.gateBlock(s * 1.584, 1.17, 0.217, 1.78)
    g.pane(s * 0.71, sill, -0.444, 1.396, 2.214, 0.072, 0x394c55)
    g.trim(s * 1.4, sill, -0.402, 0.105, 2.264, 0.126, dark)
    g.trim(s * 0.907, sill, -0.391, 0.061, 2.231, 0.12, dark)
    g.trim(s * 0.049, sill, -0.391, 0.083, 2.231, 0.12, dark)
    g.trim(s * 0.134, 1.302, -0.233, 0.038, 0.64, 0.049, 0xcdd0c6)
    for (const y of [1.348, 1.899]) g.trim(s * 0.134, y, -0.318, 0.032, 0.042, 0.164, 0xaaa99d)
  }
  g.trim(0, 0.04, -0.949, 3.11, 3.31, 0.918, 0x4d5353)
  for (const y of [sill, 1.416, 2.708]) g.trim(0, y, -0.371, 2.91, 0.081, 0.12, dark)
  g.trim(0, 2.81, -0.509, 3.36, 0.72, 1.592, cream)
  g.trim(0, 2.793, -0.223, 1.201, 0.018, 0.216, 0x858884)
  g.unit('illuminated', 0, 2.777, -0.223, 1.116, 0.019, 0.143, 0xffeed0)
  g.trim(1.645, 2.478, 0.335, 0.298, 0.115, 0.061, 0xc4a571)
}

// The plan and its offset normal differ between the two turning
// drives. Use the same radial cuts for the road, walls and kerbs.
export function garageLane(g, descent, beside, rampHalf) {
  function point(row, offset, y = row.h) {
    const [x, z] = beside(row, offset)
    return [x, y, z]
  }

  // Sweep the four faces along the same radial cuts as the drive.
  // Square-ended beams would leave wedge-shaped gaps on every outer turn.
  function kerb(centre, half, bottom, height, color) {
    // Flip the cross-section on the opposite hand of turn so that
    // vertical wall normals continue to face the roadway.
    const [start, next] = descent
    const [x, z] = beside(start, 1)
    if ((next.x - start.x) * (z - start.z) > (next.z - start.z) * (x - start.x)) half = -half
    let last
    for (const row of descent) {
      const y = bottom(row)
      const section = [
        point(row, centre - half, y),
        point(row, centre - half, y + height),
        point(row, centre + half, y + height),
        point(row, centre + half, y),
      ]
      if (last) {
        for (let k = 0; k < 4; k++) {
          const n = (k + 1) % 4
          g.face('stone', [last[k], section[k], section[n], last[n]], color)
        }
      } else g.face('stone', section, color)
      last = section
    }
    g.face('stone', last.reverse(), color)
  }

  function pavement(a, b) {
    // Share every vertex with the collision surface, including the
    // changes of cross-section at both tangents. A single tilted plane
    // across the entire radius would lift the inside tyre off the road.
    for (let k = -2; k < 2; k++) {
      const u = (k * rampHalf) / 2,
        v = u + rampHalf / 2
      g.grade('concrete', [point(a, u), point(a, v), point(b, v), point(b, u)], 0xaaa79d)
    }
  }
  return { point, kerb, pavement }
}

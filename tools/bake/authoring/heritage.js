import { PI } from './geometry.js'
import { haidaFu, reopening, seaRights } from './avenue-stones.js'
import { sextant, winch, fishBone } from './avenue-instruments.js'
import { founders, fishers, delicacy } from './avenue-statues.js'
import { globe, fledgling } from './avenue-seventh.js'
import { youth } from './avenue-youth.js'
import { avenueArt } from './avenue-art-plan.js'
import { onWalk, stations } from './avenue-plan.js'
import { history } from './heritage-inscriptions.js'
import { historicGate } from './heritage-gates.js'
import { promenadeGardens } from './avenue-gardens.js'
import { bridgeWalk } from './avenue-bridge.js'
import { avenueFurniture } from './avenue-furniture.js'

// The last tablet faces Yuanding Road. Preserve the order of the
// catalogue and rotate the actual gate and both cameras together.
export const gates = stations.map(([frame, t], i) => [
  ...onWalk(frame, 0, t),
  (frame.yaw * 180) / PI + (i === 6 ? 0 : 180),
  history[i][1],
])

export function heritage(g) {
  gates.forEach(([x, z, yaw, name], i) =>
    g.group('朝海路 · ' + name, () => g.frame(x, z, (yaw * PI) / 180, () => historicGate(g, i), 0.083))
  )
  bridgeWalk(g)
  promenadeGardens(g)
  avenueFurniture(g)
  const pieces = {
    haidaFu,
    reopening,
    seaRights,
    sextant,
    winch,
    fishBone,
    founders,
    fishers,
    delicacy,
    youth,
    globe,
    fledgling,
  }
  for (const p of avenueArt)
    g.group('朝海路 · ' + p.title, () => g.frame(p.x, p.z, p.yaw, () => pieces[p.id](g), p.y))
}

// Use separate pick volumes for masonry, leaving views right through
// the four small arches and the slot between the two cantilevers.
export function avenueSelections() {
  const hits = []
  function box(id, frame, u, w, d, lo, hi) {
    const ring = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([a, b]) => onWalk(frame, u + (a * w) / 2, (b * d) / 2))
    hits.push([id, lo, hi, ring])
  }
  gates.forEach(([x, z, deg], i) => {
    const frame = { x, z, yaw: (deg * PI) / 180 }
    const id = 'heritage' + (i + 1)
    function pair(l, r, lo, hi) {
      for (const s of [-1, 1]) box(id, frame, (s * (l + r)) / 2, r - l, 0.946, lo, hi)
    }
    if (i === 0 || i === 6) {
      pair(1.366, 4.434, 0.083, 3.841)
      box(id, frame, 0, 2.84, 0.842, 3.263, 3.413)
    } else if (i === 1 || i === 5) {
      pair(1.722, 4.392, 0.083, 3.681)
      box(id, frame, 0, 3.51, 0.97, 2.441, 2.715)
    } else if (i === 3) {
      pair(2.354, 4.41, 0.083, 3.851)
      pair(0.663, 2.46, 3.13, 3.851)
    } else {
      pair(1.029, 1.793, 0.083, 3.478)
      pair(2.917, 3.742, 0.083, 3.16)
      pair(1.766, 2.931, 2.393, 3.186)
      box(id, frame, 0, 2.169, 0.878, 2.979, 3.916)
    }
  })
  for (const p of avenueArt) {
    const [w, d, h] = p.size
    box(p.id, p, 0, w, d, p.y, p.y + h)
  }
  return hits
}

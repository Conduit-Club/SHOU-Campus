import assert from 'node:assert/strict'
import { offset } from '../tools/bake/authoring/geometry.js'
import { labShortcut, groveWalk } from '../tools/bake/authoring/aquaculture-a-plan.js'
import { northGrade, southGrade } from '../tools/bake/authoring/aquaculture-a-levels.js'
import { shoreTrail } from '../tools/bake/authoring/aquaculture-plan.js'
import { shoreGrade } from '../tools/bake/authoring/aquaculture-levels.js'

const shelterAisle = [
  [-190.72, -216.585],
  [-189.547, -217.273],
  [-148.67, -217.273],
]
const westBranch = [
  [-200.97, -237.44],
  [-192.96, -228.18],
  [-190.62, -223.38],
  [-190.72, -216.585],
]
const labPaths = [
  ['Life A west slope', labShortcut, 0.506],
  ['Life B grove walk', groveWalk, 0.657],
  ['North shelter aisle', shelterAisle, 0.561],
  ['Western entry beside the bays', westBranch, 0.572],
  [
    'Between the roofs',
    [
      [-172.951, -217.273],
      [-172.935, -222.97],
      [-175.38, -225.987],
    ],
    0.733,
  ],
  [
    'Life B bicycle court',
    [
      [-175.247, -174.817],
      [-206.14, -174.817],
    ],
    0.534,
  ],
  [
    'Under the link',
    [
      [-173.39, -195.95],
      [-173.39, -189.521],
      [-174.33, -185.154],
      [-174.33, -182.453],
      [-174.136, -171.878],
    ],
    0.918,
  ],
]
export const waterPaths = [
  ['Life A north turn', [-122.11, -218.48], [-132.21, -217.273], [-144.565, -217.273], [-144.565, -213.226]],
  ['Life A down to the shelter', [-144.565, -217.273], [-150.763, -217.273]],
  ['Both Life A entrances', [-166.514, -197.44], [-166.514, -187.773], [-142.938, -187.773], [-142.938, -197.38]],
  ...labPaths.flatMap(([name, path, r]) =>
    [-r, 0, r].map((d) => [name + ' ' + d, ...(d ? offset(path, d) : path)])
  ),
  ['Zhu, between bicycle rows', [-139.81, -142.42], [-146.82, -142.42]],
  [
    'North of Zhu to the palm bed',
    [-166.81, -142.42],
    [-159.69, -147.296],
    [-135.24, -147.296],
    [-120.61, -147.048],
    [-118.63, -142.19],
    [-106.94, -142.19],
  ],
  ['From Life B to the lake', [-156.196, -142.42], [-156.196, -131.074], ...shoreTrail, [-193.162, -79.03]],
  ...[-0.54, 0.54].map((d) => ['Both edges of the slope ' + d, ...offset(shoreTrail, d)]),
  [
    'From the stair to the courtyard doors',
    [-184.349, -135.83],
    [-185.229, -151.34],
    [-194.165, -151.34],
    [-194.165, -154.166],
  ],
  ['Below the east windows', [-183.38, -143.419], [-183.38, -151.68], [-178.9, -151.68]],
]

// Sample both edges of each graded walk. At the bend beside A the
// older contours produced a short 21% descent next to a level landing.
export function checkLabPaths(walker, ground) {
  for (const [name, path, r] of labPaths)
    for (const d of [-r, 0, r]) {
      const points = d ? offset(path, d) : path
      let previous
      for (let i = 1; i < points.length; i++) {
        const [x, z] = points[i - 1],
          [u, v] = points[i]
        const length = Math.hypot(x - u, z - v),
          n = Math.ceil(length / 0.054)
        for (let j = i === 1 ? 0 : 1; j <= n; j++) {
          const a = x + ((u - x) * j) / n,
            b = z + ((v - z) * j) / n,
            h = walker.at(a, b)
          const label = name + ' ' + [a, b]
          assert.notEqual(h, null, label)
          assert(Math.abs(h - 0.083 - northGrade.at(a, b) - southGrade.at(a, b)) < 0.002, label + ' height')
          const { surface, height } = ground(a, b, h + 0.032)
          assert.match(surface, /^(concrete|paving|asphalt)$/, label)
          assert(Math.abs(h - height) < 0.073, label + ' grade')
          if (previous !== undefined)
            assert(Math.abs(h - previous) < (0.081 * length) / n + 0.00031, label + ' slope')
          previous = h
        }
      }
    }
}

// Reproject the walk onto the exported triangles through the slope
// changes, even where the narrow trail meets the crown of the road.
export function checkShore(walker, ground) {
  for (const d of [-0.565, 0, 0.565]) {
    const run = offset(shoreTrail, d)
    let prev
    for (let i = 1; i < run.length; i++) {
      const [x, z] = run[i - 1],
        [u, v] = run[i]
      const length = Math.hypot(u - x, v - z),
        n = Math.ceil(length / 0.062)
      for (let j = 1; j <= n; j++) {
        const a = x + ((u - x) * j) / n,
          b = z + ((v - z) * j) / n
        const h = walker.at(a, b)
        assert.notEqual(h, null, 'Obstruction on the lake trail ' + [a, b])
        const { surface, height } = ground(a, b, h + 0.044)
        assert.match(surface, /^(concrete|paving|asphalt)$/)
        assert(Math.abs(h - shoreGrade.at(a, b) - 0.083) < 0.002, 'Trail height ' + [a, b])
        assert(Math.abs(h - height) < 0.087, 'Floating trail surface ' + [a, b])
        if (prev !== undefined)
          assert(Math.abs(h - prev) < (0.068 * length) / n + 0.0003, 'Abrupt step by the lake')
        prev = h
      }
    }
    assert(Math.abs(prev + 0.981) < 0.002, 'Lake road elevation')
  }
}

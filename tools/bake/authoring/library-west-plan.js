import { rectangle } from './research-plan.js'

// Campus coordinates. The two stairs in DJI_0859 face the street.
// Their first risers lie on the same line, but lead to different levels.
export const westCourt = {
  lip: -38.21,
  back: -23.12,
  apron: 0.083,
  north: 15.87,
  stair: 20.65,
  flank: 27.91,
  depth: 0.34,
  count: 5,
  rise: 0.15,
  slopeEnd: -32.32,
  slopeStart: 18.56,
  well: 31.681,
  width: 1.912,
  drop: 0.16,
  treads: 15,
  run: 0.329,
  end: -31.02,
}
const { lip, slopeStart, flank, well, width, end, apron, count, rise } = westCourt
export const westPlate = apron + count * rise
export const westOpening = rectangle([(lip + end) / 2, well + width / 2, end - lip + 0.125, width + 0.118])
export const courtBeds = [
  // Two raised beds, the tree island on the landing and the
  // narrow strip beside the slope leading towards the archive.
  [lip, flank, -30.42, well - 0.094, 1.155],
  [-36.11, 21.89, -33.53, 25.68, 1.196],
  [lip, 16.06, -32.32, slopeStart - 0.095, 0.683],
]
export const courtPlanting = [
  [-34.65, 23.83, 0, 4.37, 0.96, 0x75893d, 1.18],
  [-35.76, 22.35, 6, 0.66, 1.29, 0x697e39, 1.18],
  [-35.76, 25.16, 6, 0.82, 1.12, 0x657938, 1.18],
  [-36.87, 29.59, 4, 3.08, 0.93, 0x945c47, 1.14],
  [-32.53, 29.73, 0, 4.42, 0.84, 0x4f782c, 1.14],
  [-37.49, 28.63, 6, 1.04, 1.06, 0x8d9644, 1.14],
  [-35.74, 30.76, 6, 0.91, 1.23, 0x6d8645, 1.14],
  [-34.18, 29.5, 6, 1.44, 1.08, 0x697831, 1.14],
  [-32.61, 32.59, 6, 1.12, 0.87, 0x6a8138, 1.214],
  [-31.34, 32.71, 6, 0.87, 1.07, 0x49642b, 1.214],
  [-34.38, 17.83, 4, 3.44, 0.51, 0x986455, 0.67],
  [-37.14, 17.34, 6, 1.07, 1.12, 0x70723f, 0.67],
]

import { PerspectiveCamera, Vector3 } from "three";
const opening = [
  {
    time: 0,
    pos: [6, 29, 38],
    look: [0, 4, -32],
    line: "Five cities went dark on the same night.",
  },
  {
    time: 4,
    pos: [3, 9, 35],
    look: [0, 1, 6],
    line: "Ironhaven got the blame. The Registry kept the power.",
  },
  {
    time: 8,
    pos: [-1, 1.5, 31.8],
    look: [0, 1.2, 29],
    line: "Adrian Vale   /   Market Ward   •   Day one",
  },
  { time: 10, pos: [0, 3.06, 33.89], look: [0, 2.02, 29], line: "" },
];
const arrival = [
  {
    time: 0,
    pos: [4, 24, 36],
    look: [0, 7, -20],
    line: "Blackstone District   /   Kiln Nine",
  },
  {
    time: 3,
    pos: [1, 5, 23],
    look: [0, 3, -26],
    line: "Leon   •   Three shifts a day. Then one night, no names on the board.",
  },
  {
    time: 6,
    pos: [-2, 2, 33],
    look: [0, 1.4, 29],
    line: "Adrian   •   Let’s find the original ledger.",
  },
  { ...opening[3], time: 8 },
];
const wilderness = [
  {
    time: 0,
    pos: [-9, 23, 36],
    look: [0, 5, -33],
    line: "Beyond Kiln Nine   /   Ashwood Wilderness",
  },
  {
    time: 3.7,
    pos: [2, 6, 21],
    look: [-5, 2, 8],
    line: "Leon   •   This is where the power came from.",
  },
  {
    time: 6.7,
    pos: [-2, 3, 32],
    look: [0, 1.7, 29],
    line: "Maya   •   Find the high-water mark. We need a date.",
  },
  { time: 9, pos: [0, 3.74, 33.89], look: [0, 2.7, 29], line: "" },
];
export function cinema(camera: PerspectiveCamera, t: number, region = 0) {
  const shots = region === 2 ? wilderness : region ? arrival : opening;
  const i = shots.findIndex((a) => a.time > t);
  if (i < 1) return null;
  const a = shots[i - 1],
    b = shots[i],
    v = (t - a.time) / (b.time - a.time),
    k = v * v * (3 - 2 * v);
  const mix = (p: number[], q: number[]) =>
    new Vector3().fromArray(p).lerp(new Vector3().fromArray(q), k);
  camera.position.copy(mix(a.pos, b.pos));
  camera.lookAt(mix(a.look, b.look));
  return a.line;
}

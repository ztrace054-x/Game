import { PerspectiveCamera, Vector3 } from "three";
const shots = [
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
export function cinema(camera: PerspectiveCamera, t: number) {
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

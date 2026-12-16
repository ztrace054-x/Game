export const regions = [
  ["Ironhaven City", "Market Ward", "urban"],
  ["Blackstone District", "Kiln Nine", "industrial"],
  ["Ashwood Wilderness", "Needle Ford", "forest"],
  ["Crimson Harbor", "Tide Exchange", "coast"],
  ["Dominion Capital", "Registry Square", "capital"],
];
export const companions = [
  ["Leon Cross", "Guard", 100],
  ["Maya Reed", "Engineer", 80],
  ["Elias Stone", "Forager", 90],
  ["Nova Quinn", "Courier", 85],
  ["Marcus Hale", "Coordinator", 110],
];
export type Point = { x: number; z: number };
export const at = (x: number, z: number) => ({ x, z });
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.z - b.z);
export const blocks: (Point & {
  w: number;
  d: number;
  h: number;
  style: number;
})[] = [];
for (const side of [-1, 1])
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 3; i++)
      for (let col = 0; col < 2; col++) {
        const style = (row * 3 + i + col + (side + 1) * 2) % 7;
        blocks.push({
          ...at(side * (16 + col * 12), 31 - row * 38 - i * 10),
          w: 11.9,
          d: 9.95,
          h: [10, 17, 12, 8, 14, 21, 11][style] + col * 6,
          style,
        });
      }
export const shop = at(8, 1),
  home = at(-8, -18),
  relay = at(0, -43),
  meet = at(-5, 12);
export const supplies = [at(-7, 5), at(-3, 1), at(3, 4)];
export const barriers = [
  ...blocks,
  ...[-1, 1].flatMap((s) =>
    [-48, -31, -10, 7, 26].map((z) => ({
      ...at(s * 7, z),
      w: 0.7,
      d: 0.7,
      h: 5,
    })),
  ),
  ...[-1, 1].flatMap((s) =>
    [-37, -16, 14, 32].map((z) => ({
      ...at(s * 5.6, z),
      w: 0.8,
      d: 0.8,
      h: 6,
    })),
  ),
];
const supports = [-8, 8].flatMap((x) =>
  [-53, 39].map((z) => ({ x, z, w: 1, d: 2, h: 7 })),
);
const solids = [...barriers, ...supports];
export function clear(p: Point, r = 0.42, extra?: Point | null, y = 0) {
  return (
    Math.abs(p.x) < 33 - r &&
    p.z < 39 - r &&
    p.z > -57 + r &&
    (!extra ||
      Math.abs(p.x - extra.x) > 1 + r ||
      Math.abs(p.z - extra.z) > 1 + r) &&
    !solids.some(
      (b) =>
        y < b.h &&
        Math.abs(p.x - b.x) < b.w / 2 + r &&
        Math.abs(p.z - b.z) < b.d / 2 + r,
    )
  );
}
export function move(p: Point, dx: number, dz: number, extra?: Point | null) {
  if (clear(at(p.x + dx, p.z), 0.42, extra)) p.x += dx;
  if (clear(at(p.x, p.z + dz), 0.42, extra)) p.z += dz;
}
export function sight(a: Point, b: Point, extra?: Point | null) {
  const n = distance(a, b) * 4;
  for (let i = 1; i < n; i++)
    if (
      !clear(
        at(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n),
        0.05,
        extra,
      )
    )
      return false;
  return true;
}

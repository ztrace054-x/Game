import type { Point } from "./world";

export const ford = { x: 0, z: 21 },
  pathfinder = { x: -4, z: 8 },
  clearing = { x: 0, z: -15 };
export const harvest = [
  { x: -5, z: 0, name: "cedar", wood: 6, stone: 0, food: 0 },
  { x: 5, z: 0, name: "slate", wood: 0, stone: 4, food: 0 },
  { x: 0, z: -6, name: "berries", wood: 0, stone: 0, food: 3 },
];
export const costs = {
  cabin: { wood: 4, stone: 2 },
  fire: { wood: 2, stone: 2 },
};
export type Kit = keyof typeof costs;
export type Site = Point & { turn: number };
export const frontier = () => ({
  elias: false,
  wood: 0,
  stone: 0,
  food: 0,
  energy: 75,
  picked: [] as number[],
  cabin: null as Site | null,
  fire: null as Site | null,
  fordOwned: false,
});
export type Camp = ReturnType<typeof frontier>;
type Survivor = Camp & {
  p: Point;
  region: number;
  hp: number;
  stage: number;
  maya: boolean;
};
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export function ground(x: number, z: number) {
  const bank = Math.max(0, Math.min(1, (Math.abs(z - 15) - 4) / 6));
  const rise = Math.max(0, Math.abs(x) - 10);
  return (
    bank * rise * (0.16 + 0.07 * Math.sin(z * 0.26 + x * 0.14)) +
    Math.max(0, z - 21) * 0.085 +
    Math.max(0, -z - 48) * 0.21
  );
}
export const huts = [
  { x: -14, z: 4 },
  { x: 14, z: -8 },
  { x: -16, z: -20 },
  { x: 18, z: -33 },
];
export const rocks = [
  { x: -8, z: 24 },
  { x: 9, z: 7 },
  { x: 8, z: -34 },
  { x: -9, z: -40 },
  { x: 12, z: -23 },
];
export const pines: Point[] = [];
for (let i = 0; i < 260; i++) {
  const x = (Math.sin(i * 81.21) * 0.5 + 0.5) * 66 - 33,
    z = ((i * 31.79) % 94) - 56;
  if (
    Math.abs(x) < (z > 20 ? 6 : 11) ||
    Math.abs(z - 15) < 5 ||
    huts.some((p) => dist(p, { x, z }) < 5) ||
    pines.some((p) => dist(p, { x, z }) < 2.8)
  )
    continue;
  pines.push({ x, z });
}
const obstacles = [
  ...huts.map((p) => ({ ...p, r: 3 })),
  ...rocks.map((p) => ({ ...p, r: 1.4 })),
  ...pines.map((p) => ({ ...p, r: 0.32 })),
];
// Index only nearby solids for the player, squad and obstruction samples.
const cells = new Map<number, typeof obstacles>();
const cell = (x: number, z: number) =>
  Math.floor(x / 8) + 32 * Math.floor(z / 8);
for (const p of obstacles)
  for (const i of [-1, 0, 1])
    for (const j of [-32, 0, 32]) {
      const key = cell(p.x, p.z) + i + j;
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key)!.push(p);
    }
export function canPass(p: Point, r: number, c: Camp, y: number) {
  if (Math.abs(p.x) >= 33 - r || p.z >= 39 - r || p.z <= -57 + r) return false;
  if (Math.abs(p.z - 15) < 3.6 + r && Math.abs(p.x) > 2.6 - r && y < 1.4)
    return false;
  if (
    cells
      .get(cell(p.x, p.z))
      ?.some(
        (o) => Math.abs(p.x - o.x) < r + o.r && Math.abs(p.z - o.z) < r + o.r,
      )
  )
    return false;
  if (c.fire && dist(p, c.fire) < 0.55 + r && y < 1.1) return false;
  if (!c.cabin || y > 3.8) return true;
  const { x, z, turn } = c.cabin;
  let u = p.x - x,
    v = p.z - z;
  for (let i = 0; i < turn; i++) [u, v] = [-v, u];
  // Walls in cabin space, with an open south entrance before rotation.
  return !(
    Math.abs(u) < 2.16 + r &&
    Math.abs(v) < 2.16 + r &&
    (Math.abs(u) > 1.84 - r ||
      v < -1.84 + r ||
      (v > 1.84 - r && Math.abs(u) > 1 - r))
  );
}
export function plot(p: Site) {
  return (
    Number.isInteger(p.turn) &&
    p.turn >= 0 &&
    p.turn < 4 &&
    Number.isFinite(p.x) &&
    Number.isFinite(p.z) &&
    Math.abs(p.x) <= 7 &&
    Math.abs(p.z + 15) <= 4
  );
}
export function allowed(s: Survivor, k: Kit, b: Site) {
  const cost = costs[k],
    other = k === "fire" ? s.cabin : s.fire;
  return (
    s.region === 2 &&
    s.stage >= 16 &&
    s.elias &&
    s.maya &&
    !s[k] &&
    plot(b) &&
    (!other || dist(b, other) > 4.9) &&
    dist(s.p, b) >= 3.2 &&
    dist(s.p, b) < 4.6 &&
    s.wood >= cost.wood &&
    s.stone >= cost.stone
  );
}
export function install(s: Survivor, k: Kit, b: Site) {
  if (!allowed(s, k, b)) return false;
  s[k] = { ...b };
  s.wood -= costs[k].wood;
  s.stone -= costs[k].stone;
  return true;
}
export function salvage(s: Survivor, k: Kit) {
  const obj = s[k];
  if (s.region !== 2 || !obj || dist(s.p, obj) > 4.5) return false;
  s[k] = null;
  s.wood += costs[k].wood;
  s.stone += costs[k].stone;
  return true;
}
export function gather(s: Survivor, i: number) {
  const node = harvest[i];
  if (
    !node ||
    !Number.isInteger(i) ||
    s.region !== 2 ||
    !s.elias ||
    s.stage !== 15 ||
    s.picked.includes(i) ||
    dist(s.p, node) > 3
  )
    return false;
  s.picked.push(i);
  s.wood += node.wood;
  s.stone += node.stone;
  s.food += node.food;
  return true;
}
export function eat(s: Survivor) {
  if (s.food < 1 || (s.energy >= 100 && s.hp >= 100)) return false;
  s.food--;
  s.energy = Math.min(100, s.energy + 40);
  s.hp = Math.min(100, s.hp + 15);
  return true;
}
export function refuge(s: Survivor) {
  return (
    s.region === 2 &&
    ((s.cabin && dist(s.p, s.cabin) < 1.85) ||
      (s.fire && dist(s.p, s.fire) < 3))
  );
}
export function rest(s: Survivor) {
  if (!refuge(s)) return false;
  s.hp = s.energy = 100;
  return true;
}
export function trek(s: Survivor, dt: number, running: boolean) {
  if (s.region !== 2) return;
  if (refuge(s)) {
    s.hp = Math.min(100, s.hp + dt * 4);
    return;
  }
  s.energy = Math.max(
    0,
    s.energy - dt * (running ? 1.2 : 0.34) * (s.elias ? 0.55 : 1),
  );
}
export function validCamp(s: Survivor) {
  if (
    s.elias !== s.stage >= 15 ||
    s.fordOwned !== (s.stage === 18) ||
    !Number.isFinite(s.energy) ||
    s.energy < 0 ||
    s.energy > 100 ||
    !Array.isArray(s.picked) ||
    s.picked.length > 3 ||
    new Set(s.picked).size !== s.picked.length ||
    !s.picked.every((i) => Number.isInteger(i) && !!harvest[i]) ||
    (s.stage < 15
      ? s.picked.length !== 0
      : s.stage === 15
        ? s.picked.length >= 3
        : s.picked.length !== 3)
  )
    return false;
  for (const k of ["cabin", "fire"] as const) {
    const b = s[k];
    if (b !== null && (!b || s.stage < 16 || !plot(b))) return false;
  }
  if (s.cabin && s.fire && dist(s.cabin, s.fire) <= 4.9) return false;
  return (
    s.wood ===
      (s.picked.includes(0) ? 6 : 0) - (s.cabin ? 4 : 0) - (s.fire ? 2 : 0) &&
    s.stone ===
      (s.picked.includes(1) ? 4 : 0) - (s.cabin ? 2 : 0) - (s.fire ? 2 : 0) &&
    Number.isInteger(s.food) &&
    s.food >= 0 &&
    s.food <= (s.picked.includes(2) ? 3 : 0)
  );
}

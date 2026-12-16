import {
  at,
  clear,
  distance,
  meet,
  shop,
  home,
  relay,
  supplies,
  type Point,
} from "./world";
export const ward = {
  id: "market",
  region: 0,
  requires: 5,
  income: 5,
  threat: 3,
  resource: "credits",
};
export const gear = {
  name: "Arc",
  price: 30,
  capacity: 8,
  damage: 34,
  delay: 0.22,
};
export const missions = [
  [
    "A New Beginning",
    "Reach Market Street",
    "Ironhaven cut our power. Someone here knows why.",
  ],
  [
    "The First Ally",
    "Speak with Leon Cross",
    "Leon • Help me get the grid back and I’ll watch your back.",
  ],
  [
    "Starting From Zero",
    "Recover three cell packs",
    "Leon • The exchange still pays for recovered cells.",
  ],
  [
    "Equipped for Tomorrow",
    "Buy an Arc at the exchange",
    "Dealer • Keep it charged. The Wardens own the relay.",
  ],
  [
    "A Place to Call Home",
    "Build a shelter by Haven 09",
    "Leon • First lights on in weeks. Let’s wake up the whole street.",
  ],
  [
    "First Dominion",
    "Clear the Wardens and claim the relay",
    "Leon • That outage order came from Blackstone. Signed before the collapse.",
  ],
];
export const fresh = () => ({
  version: 1,
  p: at(0, 29),
  hp: 100,
  money: 0,
  stage: 0,
  collected: [] as number[],
  scrap: 0,
  arc: false,
  ammo: 8,
  equipped: false,
  base: null as Point | null,
  ally: false,
  bond: 0,
  leonHP: 100,
  owned: false,
  time: 0,
});
export type State = ReturnType<typeof fresh>;
export function goal(s: State) {
  return [
    at(0, 18),
    meet,
    supplies
      .filter((_, i) => !s.collected.includes(i))
      .sort((a, b) => distance(a, s.p) - distance(b, s.p))[0],
    shop,
    home,
    relay,
  ][s.stage] as Point | undefined;
}
export function placeable(b: Point) {
  return distance(home, b) <= 4 && clear(b, 1.1) && distance(b, shop) > 3;
}
export function transact(s: State, cost: number) {
  if (!Number.isSafeInteger(cost) || cost <= 0 || cost > s.money) return false;
  s.money -= cost;
  return true;
}
export function advance(
  s: State,
  stage: number,
  index = -1,
  b?: Point,
  remaining = 3,
) {
  if (
    stage !== s.stage ||
    stage < 0 ||
    stage >= missions.length ||
    !Number.isInteger(stage)
  )
    return false;
  const target = stage === 2 ? supplies[index] : goal(s);
  if (!target || distance(s.p, target) > 3) return false;
  switch (stage) {
    case 1:
      s.ally = true;
      break;
    case 2:
      if (!Number.isInteger(index) || s.collected.includes(index)) return false;
      s.collected.push(index);
      s.scrap++;
      if (s.collected.length < 3) return true;
      s.money += 50;
      break;
    case 3:
      if (!transact(s, gear.price)) return false;
      s.arc = s.equipped = true;
      break;
    case 4:
      if (!b || !placeable(b) || s.scrap < 3 || distance(b, s.p) < 1.9)
        return false;
      s.scrap -= 3;
      s.base = b;
      break;
    case 5:
      if (remaining !== 0) return false;
      s.owned = true;
      s.money += 80;
      s.bond++;
  }
  s.stage++;
  return true;
}
export function decode(raw: string | null): State | null {
  try {
    const s: State = JSON.parse(raw || "null");
    const int = (n: number, max: number) =>
      Number.isSafeInteger(n) && n >= 0 && n <= max;
    const point = (p: Point) => Number.isFinite(p.x) && Number.isFinite(p.z);
    if (
      s.version !== 1 ||
      !int(s.stage, 6) ||
      !int(s.money, 1e9) ||
      (s.stage === 3 && s.money < gear.price) ||
      !int(s.ammo, 8) ||
      !int(s.bond, 1) ||
      s.bond !== +(s.stage === 6) ||
      !Number.isFinite(s.time) ||
      s.time < 0 ||
      ![s.hp, s.leonHP].every(
        (h) => Number.isFinite(h) && h >= 0 && h <= 100,
      ) ||
      !s.hp ||
      !point(s.p) ||
      !clear(s.p, 0.42, s.base) ||
      s.arc !== s.stage >= 4 ||
      typeof s.equipped !== "boolean" ||
      (s.equipped && !s.arc) ||
      s.ally !== s.stage >= 2 ||
      s.owned !== (s.stage === 6) ||
      (s.stage >= 5 ? !(point(s.base!) && placeable(s.base!)) : s.base !== null)
    )
      return null;
    const c = s.collected;
    if (
      !Array.isArray(c) ||
      new Set(c).size !== c.length ||
      !c.every((n) => int(n, 2)) ||
      (s.stage < 2
        ? c.length !== 0
        : s.stage === 2
          ? c.length >= 3
          : c.length !== 3) ||
      s.scrap !== (s.base ? 0 : c.length)
    )
      return null;
    return s;
  } catch {
    return null;
  }
}

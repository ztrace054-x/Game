import {
  frontier,
  validCamp,
  gather,
  install,
  clearing,
  ford,
  pathfinder,
  harvest,
} from "./frontier";
import {
  at,
  bay,
  council,
  engineer,
  ledger,
  crates,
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
  [
    "Beyond Ironhaven",
    "M  •  Take the freight line",
    "Leon • The order carries a Kiln Nine stamp.",
  ],
  [
    "Echoes of Industry",
    "Read the shift ledger",
    "Leon • They listed my brother as gone. I saw him board that shift.",
  ],
  [
    "The Engineer",
    "Find Maya inside the west shed",
    "Maya • I built their heat grid. Now I build for the people they cut off.",
  ],
  [
    "Brothers in Purpose",
    "Gather both allies by the whistle",
    "Leon • We open the floor to every shift. Nobody gets locked out again.",
  ],
  [
    "Rebuilding Tomorrow",
    "Salvage both crates, then build in Bay 9",
    "Maya • Bench online. I can tune your Arc here.",
  ],
  [
    "Blackstone Rising",
    "Clear the collectors and claim Kiln Nine",
    "Maya • The Registry diverted power upriver. Follow the line to Ashwood.",
  ],
  [
    "Beyond the Industrial Horizon",
    "M　Travel to Ashwood",
    "Leon • We’ll follow the missing power upriver.",
  ],
  [
    "Into the Unknown",
    "Survey the water marks at Needle Ford",
    "Maya • These marks put the reservoir above capacity on blackout night.",
  ],
  [
    "The Last Pathfinder",
    "Meet Elias across the bridge",
    "Elias • Stay close. The lee of the ridge will save your strength.",
  ],
  [
    "Nature Provides",
    "Gather cedar, slate and berries",
    "Elias • That clearing was home to five families. Keep their names off the maps.",
  ],
  [
    "Foundations of Tomorrow",
    "Build a cabin in the clearing",
    "Maya • The door faces home. Rest inside when the cold gets to you.",
  ],
  [
    "The Frontier Rises",
    "Clear the spillway and restore the flow",
    "Adrian • That’s my delivery number. I carried the order to cut the grid.",
  ],
];
const expansion = () => ({
  region: 0,
  maya: false,
  broken: [] as number[],
  metal: 0,
  bench: null as Point | null,
  tuned: false,
  kiln: false,
  guardHP: [100, 100, 100],
});
export const fresh = () => ({
  version: 3,
  ...frontier(),
  ...expansion(),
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
  if (s.stage >= 12) {
    if (s.stage === 18) return undefined;
    if (s.region !== 2) return undefined;
    if (s.stage === 13) return ford;
    if (s.stage === 14) return pathfinder;
    if (s.stage === 15)
      return harvest
        .filter((_, i) => !s.picked.includes(i))
        .sort((a, b) => distance(s.p, a) - distance(s.p, b))[0];
    return s.cabin ? relay : clearing;
  }
  if (s.stage >= 6 && !s.region) return relay;
  if (s.stage === 10)
    return (
      crates
        .filter((_, i) => !s.broken.includes(i))
        .sort((a, b) => distance(s.p, a) - distance(s.p, b))[0] ?? bay
    );
  return [
    at(0, 18),
    meet,
    supplies
      .filter((_, i) => !s.collected.includes(i))
      .sort((a, b) => distance(a, s.p) - distance(b, s.p))[0],
    shop,
    home,
    relay,
    relay,
    ledger,
    engineer,
    council,
    bay,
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
  if (stage === 6 || (stage > 6 && !s.region)) return false;
  if (stage >= 12 && (s.region !== 2 || stage === 12)) return false;
  if (stage === 16) {
    if (!b || !install(s, "cabin", { ...b, turn: index })) return false;
    s.stage++;
    return true;
  }
  const target =
    stage === 2 ? supplies[index] : stage === 15 ? harvest[index] : goal(s);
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
      s.guardHP = [100, 100, 100];
      break;
    case 8:
      if (s.maya) return false;
      s.maya = true;
      break;
    case 9:
      if (!s.maya || index !== 2) return false;
      break;
    case 10: {
      const i = crates.indexOf(target);
      if (i >= 0) {
        s.broken.push(i);
        s.metal += 2;
        return true;
      }
      if (!b || !validBench(s, b) || distance(s.p, b) < 1.9) return false;
      s.bench = b;
      s.metal -= 4;
      break;
    }
    case 11:
      if (remaining !== 0 || !s.bench) return false;
      s.kiln = true;
      s.money += 120;
      s.guardHP = [100, 100, 100];
      break;
    case 14:
      if (s.elias || !s.maya) return false;
      s.elias = true;
      break;
    case 15:
      if (!gather(s, index)) return false;
      if (s.picked.length < 3) return true;
      break;
    case 17:
      if (!s.cabin || remaining !== 0) return false;
      s.fordOwned = true;
      s.money += 160;
      break;
  }
  s.stage++;
  return true;
}
export function decode(raw: string | null): State | null {
  try {
    const s: State = JSON.parse(raw || "null");
    if (s.version === 1 && s.stage <= 6)
      Object.assign(s, expansion(), { version: 2 });
    if (s.version === 2 && s.stage <= 12 && s.region <= 1) {
      Object.assign(s, frontier(), { version: 3 });
      if (s.stage === 12) s.guardHP = [100, 100, 100];
    }
    const int = (n: number, max: number) =>
      Number.isSafeInteger(n) && n >= 0 && n <= max;
    const point = (p: Point) => Number.isFinite(p.x) && Number.isFinite(p.z);
    if (
      s.version !== 3 ||
      !validCamp(s) ||
      (s.region === 2 && s.stage < 13) ||
      !int(s.region, 2) ||
      (s.region === 1 && s.stage < 7) ||
      s.maya !== s.stage >= 9 ||
      s.kiln !== s.stage >= 12 ||
      !Array.isArray(s.guardHP) ||
      s.guardHP.length !== 3 ||
      !s.guardHP.every((n) => Number.isFinite(n) && n >= 0 && n <= 100) ||
      typeof s.tuned !== "boolean" ||
      (s.tuned && !s.bench) ||
      !Array.isArray(s.broken) ||
      !s.broken.every((n) => int(n, 1)) ||
      new Set(s.broken).size !== s.broken.length ||
      (s.stage < 10 && s.broken.length !== 0) ||
      (s.stage >= 11 && s.broken.length !== 2) ||
      s.metal !== (s.stage >= 11 ? 0 : s.broken.length * 2) ||
      (s.stage >= 11
        ? !(s.bench && point(s.bench) && benchSpace(s, s.bench))
        : s.bench !== null) ||
      !int(s.stage, 18) ||
      !int(s.money, 1e9) ||
      (s.stage === 3 && s.money < gear.price) ||
      !int(s.ammo, 8) ||
      !int(s.bond, 1) ||
      s.bond !== +(s.stage >= 6) ||
      !Number.isFinite(s.time) ||
      s.time < 0 ||
      ![s.hp, s.leonHP].every(
        (h) => Number.isFinite(h) && h >= 0 && h <= 100,
      ) ||
      !s.hp ||
      !point(s.p) ||
      !clear(s.p, 0.42, terrain(s)) ||
      s.arc !== s.stage >= 4 ||
      typeof s.equipped !== "boolean" ||
      (s.equipped && !s.arc) ||
      s.ally !== s.stage >= 2 ||
      s.owned !== s.stage >= 6 ||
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

export const terrain = (s: State) => (s.region ? s : s.base);
export const encounter = (s: State) =>
  s.stage === 5 ||
  (s.stage === 11 && s.region === 1) ||
  (s.stage === 17 && s.region === 2 && !!s.cabin);
function benchSpace(s: State, p: Point) {
  return (
    distance(bay, p) <= 4 && clear(p, 1.1, { broken: s.broken, bench: null })
  );
}
export function validBench(s: State, p: Point) {
  return !!s.region && s.maya && s.metal >= 4 && !s.bench && benchSpace(s, p);
}
export function tune(s: State) {
  if (
    s.region !== 1 ||
    !s.bench ||
    distance(s.p, s.bench) > 3 ||
    s.tuned ||
    !transact(s, 40)
  )
    return false;
  s.tuned = true;
  return true;
}
export function travel(s: State, to: number) {
  if (
    !s.owned ||
    s.stage < 6 ||
    ![0, 1, 2].includes(to) ||
    (to === 2 && !s.kiln) ||
    s.region === to
  )
    return false;
  if (s.stage === 6) s.stage++;
  if (s.stage === 12 && to === 2) s.stage++;
  s.region = to;
  s.p = at(0, to ? 29 : -43);
  return true;
}

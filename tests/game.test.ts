import { it, expect } from "vitest";
import {
  advance,
  decode,
  fresh,
  gear,
  placeable,
  transact,
  ward,
} from "../src/game";
import {
  at,
  clear,
  home,
  meet,
  move,
  relay,
  shop,
  supplies,
} from "../src/world";
import { squad } from "../src/ai";
import { defaults, settings } from "../src/audio";
it("rejects locked and distant missions and recruits once", () => {
  const s = fresh();
  expect(advance(s, 1)).toBe(false);
  expect(advance(s, 0)).toBe(false);
  s.p = at(0, 18);
  expect(advance(s, 0)).toBe(true);
  s.p = meet;
  expect(advance(s, 1)).toBe(true);
  expect(s.ally).toBe(true);
  expect(advance(s, 1)).toBe(false);
});
it("prevents repeated pickups, rewards and premature control", () => {
  const s = { ...fresh(), stage: 2, ally: true };
  supplies.forEach((p, i) => {
    s.p = p;
    expect(advance(s, 2, i)).toBe(true);
    expect(advance(s, 2, i)).toBe(false);
  });
  expect(s.money).toBe(50);
  expect(s.scrap).toBe(3);
  s.p = shop;
  advance(s, 3);
  expect(s.money).toBe(20);
  expect(s.arc).toBe(true);
  s.p = home;
  expect(advance(s, 4, -1, home)).toBe(false);
  expect(advance(s, 4, -1, at(-8, -20))).toBe(true);
  expect(s.scrap).toBe(0);
  s.p = relay;
  expect(advance(s, 5)).toBe(false);
  expect(advance(s, 5, -1, undefined, 0)).toBe(true);
  expect(advance(s, 5, -1, undefined, 0)).toBe(false);
  expect(s.money).toBe(100);
  expect(s.owned).toBe(true);
  expect(decode(JSON.stringify(s))).toEqual(s);
});
it("checks funds and units", () => {
  const s = fresh();
  s.money = 30;
  for (const n of [-1, 0, 0.5, 31, NaN, Infinity])
    expect(transact(s, n)).toBe(false);
  expect(transact(s, 30)).toBe(true);
  expect(s.money).toBe(0);
});
it("rejects malformed and inconsistent saves", () => {
  for (const data of [
    { stage: 7 },
    { money: -1 },
    { p: at(16, 21) },
    { version: 4 },
    { hp: null },
    { collected: [0, 0] },
    { ally: true },
    { owned: true },
    { arc: true },
    { base: home },
  ]) {
    expect(decode(JSON.stringify({ ...fresh(), ...data }))).toBeNull();
  }
  expect(decode("{")).toBeNull();
  expect(decode(null)).toBeNull();
  expect(decode(JSON.stringify(fresh()))).toEqual(fresh());
});
it("prevents building in walls, trees or outside Haven", () => {
  expect(placeable(at(-10, -17))).toBe(false);
  expect(placeable(at(-7, -10))).toBe(false);
  expect(placeable(shop)).toBe(false);
  expect(placeable(home)).toBe(true);
});
it("slides along buildings and blocks shelter entry", () => {
  const p = at(9, 21);
  for (let i = 0; i < 50; i++) move(p, 0.1, 0.02);
  expect(p.x).toBeLessThan(10);
  expect(p.z).toBeGreaterThan(21);
  expect(clear(home, 0.42, home)).toBe(false);
});
it("recalls Leon across large gaps and recovers", () => {
  const s = { ...fresh(), ally: true, p: at(0, -30) },
    a = squad();
  a.tick(s, 0.1, 0);
  expect(a.leon.z).toBeLessThan(-27);
  s.leonHP = 0;
  for (let i = 0; i < 100; i++) a.tick(s, 0.1, 0);
  expect(s.leonHP).toBeGreaterThan(0);
});
it("checks encounter balance constants and falls back on bad settings", () => {
  expect(gear.price).toBeGreaterThan(0);
  expect(ward.threat).toBe(squad().guards.length);
  Object.assign(globalThis, {
    localStorage: { dominionOptions: '{"quality":99}' },
  });
  expect(settings()).toEqual(defaults);
});
it("blocks rail supports and rejects a stranded purchase checkpoint", () => {
  expect(clear(at(-8, -53))).toBe(false);
  expect(
    decode(
      JSON.stringify({
        ...fresh(),
        stage: 3,
        ally: true,
        collected: [0, 1, 2],
        scrap: 3,
      }),
    ),
  ).toBeNull();
});
import { travel, tune, validBench, terrain } from "../src/game";
import { bay, council, crates, engineer, ledger, regions } from "../src/world";
it("migrates old saves, gates travel and completes the foundry exactly once", () => {
  const old = {
    version: 1,
    p: at(0, -43),
    hp: 74,
    money: 100,
    stage: 6,
    collected: [0, 1, 2],
    scrap: 0,
    arc: true,
    ammo: 4,
    equipped: true,
    base: at(-8, -20),
    ally: true,
    bond: 1,
    leonHP: 80,
    owned: true,
    time: 70,
  };
  const s = decode(JSON.stringify(old))!;
  expect(s.version).toBe(3);
  expect(s.money).toBe(100);
  expect(regions[1][0]).toContain("Blackstone");
  expect(travel(fresh(), 1)).toBe(false);
  expect(travel(s, 2)).toBe(false);
  expect(travel(s, 1)).toBe(true);
  expect(clear(s.p, 0.42, terrain(s))).toBe(true);
  expect(advance(s, 8)).toBe(false);
  s.p = ledger;
  expect(advance(s, 7)).toBe(true);
  s.p = engineer;
  expect(advance(s, 8)).toBe(true);
  expect(advance(s, 8)).toBe(false);
  expect(s.maya).toBe(true);
  s.p = council;
  expect(advance(s, 9)).toBe(false);
  expect(advance(s, 9, 2)).toBe(true);
  expect(validBench(s, bay)).toBe(false);
  for (const c of crates) {
    s.p = at(c.x, c.z + 2);
    expect(advance(s, 10)).toBe(true);
    expect(advance(s, 10)).toBe(false);
  }
  expect(s.metal).toBe(4);
  s.p = bay;
  expect(advance(s, 10, -1, at(0, -20))).toBe(false);
  expect(advance(s, 10, -1, at(0, -16))).toBe(true);
  expect(tune(s)).toBe(true);
  expect(tune(s)).toBe(false);
  s.p = relay;
  expect(advance(s, 11, -1, undefined, 0)).toBe(true);
  expect(advance(s, 11, -1, undefined, 0)).toBe(false);
  expect(s.money).toBe(180);
  expect(s.metal).toBe(0);
  for (const to of [0, 1, 0, 1]) {
    expect(travel(s, to)).toBe(true);
    expect(decode(JSON.stringify(s))).toEqual(s);
  }
  expect(decode(JSON.stringify({ ...s, metal: -1 }))).toBeNull();
});
it("orders both recruits to hold and regroups in the active terrain", () => {
  const s = {
    ...fresh(),
    ally: true,
    maya: true,
    region: 1,
    stage: 10,
    p: at(0, 0),
  };
  const team = squad(s);
  team.command(s, "Wait");
  const old = team.maya.x;
  s.p.x = 4;
  team.tick(s, 0.1, 0);
  expect(team.maya.x).toBe(old);
  expect(team.leon.stay).toBe(true);
  team.command(s, "Regroup");
  for (const actor of [team.leon, team.maya]) {
    expect(actor.stay).toBe(false);
    expect(clear(actor, 0.42, terrain(s))).toBe(true);
    expect(Math.abs(actor.x - s.p.x)).toBeLessThan(2);
  }
});

import {
  eat,
  rest,
  trek,
  install,
  salvage,
  ford,
  pathfinder,
  harvest,
  ground,
} from "../src/frontier";
const oldKiln = {
  version: 2,
  p: at(0, -43),
  hp: 80,
  money: 189,
  stage: 12,
  collected: [0, 1, 2],
  scrap: 0,
  arc: true,
  ammo: 4,
  equipped: true,
  base: at(-8, -20),
  ally: true,
  bond: 1,
  leonHP: 80,
  owned: true,
  time: 90,
  region: 1,
  guardHP: [0, 0, 0],
  maya: true,
  kiln: true,
  tuned: true,
  broken: [0, 1],
  metal: 0,
  bench: at(0, -16),
};
function atFord() {
  const s = decode(JSON.stringify(oldKiln))!;
  expect(s.version).toBe(3);
  expect(s.tuned).toBe(true);
  expect(s.guardHP).toEqual([100, 100, 100]);
  expect(travel(s, 2)).toBe(true);
  expect(advance(s, 14)).toBe(false);
  s.p = ford;
  expect(advance(s, 13)).toBe(true);
  s.p = pathfinder;
  expect(advance(s, 14)).toBe(true);
  expect(advance(s, 14)).toBe(false);
  return s;
}
it("migrates cleared Kiln saves and gates harvesting, consumption and claim", () => {
  const s = atFord();
  expect(install(s, "fire", { x: 0, z: -15, turn: 0 })).toBe(false);
  for (const [i, n] of harvest.entries()) {
    s.p = at(n.x, n.z);
    expect(advance(s, 15, i)).toBe(true);
    expect(advance(s, 15, i)).toBe(false);
    expect(decode(JSON.stringify(s))).toEqual(s);
  }
  expect(s.wood).toBe(6);
  expect(s.food).toBe(3);
  trek(s, 10, true);
  expect(s.energy).toBeLessThan(75);
  expect(eat(s)).toBe(true);
  expect(s.food).toBe(2);
  s.p = at(0, -11);
  expect(advance(s, 16, 0, at(0, -10))).toBe(false);
  expect(advance(s, 16, 4, at(0, -15))).toBe(false);
  expect(advance(s, 16, 1, at(0, -15))).toBe(true);
  expect(clear(at(2, -15), 0.42, terrain(s))).toBe(true);
  expect(clear(at(-2, -15), 0.42, terrain(s))).toBe(false);
  s.p = at(0, -15);
  expect(rest(s)).toBe(true);
  expect(salvage(s, "cabin")).toBe(true);
  expect(salvage(s, "cabin")).toBe(false);
  s.p = at(0, -11);
  expect(install(s, "cabin", { x: 0, z: -15, turn: 0 })).toBe(true);
  s.p = at(6, -11);
  expect(install(s, "fire", { x: 6, z: -15, turn: 0 })).toBe(true);
  expect(s.wood + s.stone).toBe(0);
  s.p = relay;
  expect(advance(s, 17)).toBe(false);
  expect(advance(s, 17, -1, undefined, 0)).toBe(true);
  expect(advance(s, 17, -1, undefined, 0)).toBe(false);
  expect(s.money).toBe(349);
  for (const region of [0, 1, 2]) {
    expect(travel(s, region)).toBe(true);
    expect(decode(JSON.stringify(s))).toEqual(s);
  }
  expect(decode(JSON.stringify({ ...s, wood: 1 }))).toBeNull();
  expect(decode(JSON.stringify({ ...s, p: at(10, 15) }))).toBeNull();
});
it("keeps the crossing open and regroups three followers on solid ground", () => {
  const s = atFord();
  s.p = at(0, 15);
  expect(clear(s.p, 0.42, terrain(s))).toBe(true);
  expect(clear(at(5, 15), 0.42, terrain(s))).toBe(false);
  expect(ground(20, -5)).toBeGreaterThan(0);
  const team = squad(s);
  team.command(s, "Wait");
  expect(team.elias.stay).toBe(true);
  team.command(s, "Follow");
  Object.assign(team.elias, at(22, -30));
  team.tick(s, 0.05, 0);
  expect(Math.abs(team.elias.x)).toBeLessThan(2);
  for (const a of [team.leon, team.maya, team.elias])
    expect(clear(a, 0.42, terrain(s))).toBe(true);
});

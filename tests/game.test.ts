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
    { version: 2 },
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

import { pathfinder } from "./frontier";
import {
  at,
  engineer,
  type Terrain,
  move,
  distance,
  meet,
  sight,
  clear,
  type Point,
} from "./world";
import { gear, encounter, terrain, type State } from "./game";
import { sound } from "./audio";
export function squad(state?: State) {
  const leon = { ...meet, stay: false, stuck: 0, timer: 0, down: 0 };
  const guards = [-1, 0, 1].map((i) => ({
    ...at(i * 3, -43 + i * 2),
    hp: state?.guardHP[i + 1] ?? 100,
    timer: 1.6 + i * 0.3,
    mode: "idle",
    flash: 0,
  }));
  const live = () => guards.filter((g) => g.hp > 0);
  function walk(p: Point, to: Point, step: number, base: Terrain) {
    const d = Math.max(0.01, distance(p, to));
    move(p, ((to.x - p.x) * step) / d, ((to.z - p.z) * step) / d, base);
  }
  function hit(g: (typeof guards)[number], amount: number) {
    g.hp = Math.max(0, g.hp - amount);
    g.flash = 0.15;
    g.mode = g.hp ? "engage" : "defeated";
    sound(g.hp ? 155 : 72, 0.17, false, "triangle");
  }
  function fire(s: State, yaw: number) {
    if (!encounter(s)) return false;
    const g = live()
      .filter((e) => {
        const d = distance(s.p, e);
        return (
          d < 20 &&
          -Math.sin(yaw) * (e.x - s.p.x) - Math.cos(yaw) * (e.z - s.p.z) >
            d * 0.91 &&
          sight(s.p, e, terrain(s))
        );
      })
      .sort((a, b) => distance(s.p, a) - distance(s.p, b))[0];
    if (g) hit(g, gear.damage + (s.tuned ? 16 : 0));
    return g;
  }
  const elias = { ...pathfinder, stay: false, stuck: 0 };
  const maya = { ...engineer, stay: false, stuck: 0 };
  function regroup(s: State, only?: typeof maya) {
    const seated: Point[] = only
      ? [leon, maya, elias].filter((a) => a !== only)
      : [];
    for (const [i, a] of [leon, maya, elias].entries()) {
      if (![s.ally, s.maya, s.elias][i]) continue;
      if (only && only !== a) continue;
      a.stay = false;
      a.stuck = 0;
      for (let j = 0; j < 16; j++) {
        const angle = j * 0.4 + i * Math.PI * 0.67;
        const p = at(
          s.p.x + 1.7 * Math.cos(angle),
          s.p.z + 1.7 * Math.sin(angle),
        );
        if (
          seated.every((v) => distance(p, v) > 0.9) &&
          clear(p, 0.43, terrain(s)) &&
          sight(s.p, p, terrain(s))
        ) {
          Object.assign(a, p);
          seated.push(p);
          break;
        }
      }
    }
  }
  function command(s: State, order: "Follow" | "Wait" | "Regroup") {
    if (order === "Regroup") regroup(s);
    else elias.stay = leon.stay = maya.stay = order === "Wait";
  }
  function follow(
    a: typeof maya,
    side: number,
    s: State,
    dt: number,
    yaw: number,
  ) {
    if (a.stay) return;
    const back = side === 0 ? 2.45 : 1,
      offset = side === 0 ? 0.85 : side * 1.35;
    const d = distance(a, s.p),
      target = at(
        s.p.x + offset * Math.cos(yaw) + back * Math.sin(yaw),
        s.p.z - offset * Math.sin(yaw) + back * Math.cos(yaw),
      );
    const before = distance(a, target);
    if (before > 0.3) walk(a, target, dt * (d > 4 ? 8 : 4), terrain(s));
    if (before > 1 && distance(a, target) > before - dt * 0.4) {
      a.stuck += dt;
      if (a.stuck > 0.25)
        walk(
          a,
          at(
            a.x + (side || 1) * (s.p.z - a.z),
            a.z - (side || 1) * (s.p.x - a.x),
          ),
          dt * 2,
          terrain(s),
        );
    } else a.stuck = Math.max(0, a.stuck - dt);
    if (d > 18 || (a.stuck > 2 && d > 3)) regroup(s, a);
  }
  if (state) regroup(state);
  function tick(s: State, dt: number, yaw: number) {
    if (!s.ally) return;
    if (s.elias) follow(elias, 0, s, dt, yaw);
    if (s.maya) follow(maya, -1, s, dt, yaw);
    if (s.leonHP <= 0) {
      leon.down += dt;
      if (leon.down > 9) {
        s.leonHP = 55;
        leon.down = 0;
        leon.stuck = 4;
      }
    } else {
      follow(leon, 1, s, dt, yaw);
      leon.timer -= dt;
      const enemy =
        encounter(s) &&
        live().find(
          (g) => distance(leon, g) < 11 && sight(leon, g, terrain(s)),
        );
      if (enemy && leon.timer <= 0) {
        hit(enemy, 18 + 4 * s.bond);
        leon.timer = 1.45;
      }
      if (!enemy) s.leonHP = Math.min(100, s.leonHP + dt * 3);
    }
    if (!encounter(s)) return;
    for (const [i, g] of guards.entries()) {
      if (!g.hp) continue;
      g.flash = Math.max(0, g.flash - dt);
      const target =
        s.leonHP && distance(g, leon) < distance(g, s.p) ? leon : s.p;
      const range = distance(g, target);
      if (range > 17 || target.z > -25 || !sight(g, target, terrain(s))) {
        g.mode = g.hp < 100 ? "recover" : range > 35 ? "idle" : "patrol";
        if (g.mode === "recover") g.hp = Math.min(100, g.hp + dt * 3);
        if (g.mode !== "idle")
          walk(g, at((i - 1) * 3 + Math.sin(s.time), -43), dt, terrain(s));
        g.timer = 1.25 + i * 0.25;
        continue;
      }
      g.timer -= dt;
      g.mode =
        g.hp < 30 && range < 6
          ? "retreat"
          : range > (s.region === 2 && i === 1 ? 4 : 8)
            ? "detect"
            : "engage";
      if (g.mode !== "engage")
        walk(
          g,
          target,
          dt *
            (g.mode === "retreat"
              ? -1
              : s.region === 2 && i === 1
                ? 2.45
                : 1.55),
          terrain(s),
        );
      if (range < 10 && g.timer <= 0) {
        if (target === leon) s.leonHP = Math.max(0, s.leonHP - 10);
        else s.hp -= 8;
        g.timer = (s.region ? 1.6 : 2.1) + i * 0.17;
        sound(95, 0.16, false, "sawtooth");
      }
    }
  }
  return { guards, maya, elias, command, leon, tick, fire, live };
}

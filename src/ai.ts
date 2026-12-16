import { at, move, distance, meet, sight, clear, type Point } from "./world";
import { gear, type State } from "./game";
import { sound } from "./audio";
export function squad() {
  const leon = { ...meet, stay: false, stuck: 0, timer: 0, down: 0 };
  const guards = [-1, 0, 1].map((i) => ({
    ...at(i * 3, -43 + i * 2),
    hp: 100,
    timer: 1.6 + i * 0.3,
    mode: "idle",
    flash: 0,
  }));
  const live = () => guards.filter((g) => g.hp > 0);
  function walk(p: Point, to: Point, step: number, base: Point | null) {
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
    if (s.stage !== 5) return false;
    const g = live()
      .filter((e) => {
        const d = distance(s.p, e);
        return (
          d < 20 &&
          -Math.sin(yaw) * (e.x - s.p.x) - Math.cos(yaw) * (e.z - s.p.z) >
            d * 0.91 &&
          sight(s.p, e, s.base)
        );
      })
      .sort((a, b) => distance(s.p, a) - distance(s.p, b))[0];
    if (g) hit(g, gear.damage);
    return g;
  }
  function tick(s: State, dt: number, yaw: number) {
    if (!s.ally) return;
    const d = distance(leon, s.p);
    if (s.leonHP <= 0) {
      leon.down += dt;
      if (leon.down > 9) {
        s.leonHP = 55;
        leon.down = 0;
        leon.stuck = 4;
      }
    } else {
      if (!leon.stay) {
        const target = at(
          s.p.x + 1.35 * Math.cos(yaw) + Math.sin(yaw),
          s.p.z - 1.35 * Math.sin(yaw) + Math.cos(yaw),
        );
        const before = distance(leon, target);
        if (before > 0.3) walk(leon, target, dt * (d > 4 ? 8 : 4), s.base);
        leon.stuck =
          d > 4 && distance(leon, target) > before - dt * 0.4
            ? leon.stuck + dt
            : 0;
        if (d > 18 || leon.stuck > 2) {
          for (let i = 0; i < 12; i++) {
            const p = at(s.p.x + 1.6 * Math.cos(i), s.p.z + 1.6 * Math.sin(i));
            if (clear(p, 0.44, s.base) && sight(s.p, p, s.base)) {
              Object.assign(leon, p);
              break;
            }
          }
        }
      }
      leon.timer -= dt;
      const enemy =
        s.stage === 5 &&
        live().find((g) => distance(leon, g) < 11 && sight(leon, g, s.base));
      if (enemy && leon.timer <= 0) {
        hit(enemy, 18 + 4 * s.bond);
        leon.timer = 1.45;
      }
      if (!enemy) s.leonHP = Math.min(100, s.leonHP + dt * 3);
    }
    if (s.stage !== 5) return;
    for (const [i, g] of guards.entries()) {
      if (!g.hp) continue;
      g.flash = Math.max(0, g.flash - dt);
      const target =
        s.leonHP && distance(g, leon) < distance(g, s.p) ? leon : s.p;
      const range = distance(g, target);
      if (range > 17 || target.z > -25 || !sight(g, target, s.base)) {
        g.mode = g.hp < 100 ? "recover" : range > 35 ? "idle" : "patrol";
        if (g.mode === "recover") g.hp = Math.min(100, g.hp + dt * 3);
        if (g.mode !== "idle")
          walk(g, at((i - 1) * 3 + Math.sin(s.time), -43), dt, s.base);
        g.timer = 1.25 + i * 0.25;
        continue;
      }
      g.timer -= dt;
      g.mode =
        g.hp < 30 && range < 6 ? "retreat" : range > 8 ? "detect" : "engage";
      if (g.mode !== "engage")
        walk(g, target, dt * (g.mode === "retreat" ? -1 : 1.55), s.base);
      if (range < 10 && g.timer <= 0) {
        if (target === leon) s.leonHP = Math.max(0, s.leonHP - 10);
        else s.hp -= 8;
        g.timer = 2.1 + i * 0.17;
        sound(95, 0.16, false, "sawtooth");
      }
    }
  }
  return { guards, leon, tick, fire, live };
}

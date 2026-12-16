import "./style.css";
import { effects } from "./effects";
import { createView, put } from "./render";
import { el, panel, title, button, settingsUI, hud } from "./ui";
import { sound, options } from "./audio";
import {
  fresh,
  decode,
  advance,
  missions,
  goal,
  gear,
  placeable,
  ward,
} from "./game";
import { at, distance, move, home, supplies, clear } from "./world";
import { squad } from "./ai";
import { cinema } from "./cinema";
const view = createView(),
  fx = effects(view.scene),
  canvas = view.renderer.domElement,
  keys = new Set<string>();
view.resize(options.quality);
let atTitle = true;
let s = fresh(),
  ai = squad(),
  mode = "menu",
  yaw = 0,
  pitch = 0.21,
  zoom = 5,
  y = 0,
  vy = 0,
  vx = 0,
  vz = 0,
  stamina = 100,
  phase = 0,
  film = 0,
  shoot = 0,
  reload = 0,
  building = false,
  held = false,
  toastTime = 0,
  music = 0,
  hudTime = 0,
  autosave = 0;
function toast(msg: string) {
  el("toast").textContent = msg;
  toastTime = 3.3;
}
function read() {
  try {
    return decode(localStorage.dominion);
  } catch {
    return null;
  }
}
function save() {
  try {
    if (!decode(JSON.stringify(s))) throw Error();
    localStorage.dominion = JSON.stringify(s);
    return true;
  } catch {
    toast("Save unavailable • Check browser storage");
    return false;
  }
}
function screen(next: string, heading = "") {
  mode = next;
  keys.clear();
  held = false;
  building = false;
  const menu = !["play", "film"].includes(mode);
  panel.hidden = el("shade").hidden = !menu;
  el("hud").hidden = mode !== "play";
  el("film").hidden = mode !== "film";
  panel.innerHTML = heading ? "<h2>" + heading + "</h2>" : "";
  if (menu) document.exitPointerLock?.();
  if (mode === "play" && navigator.userActivation.isActive)
    canvas.requestPointerLock?.()?.catch(() => {});
  hudTime = 0;
}
function settings(back: () => void) {
  screen("settings");
  settingsUI(() => {
    view.resize(options.quality);
    try {
      localStorage.dominionOptions = JSON.stringify(options);
    } catch {
      toast("Settings could not be saved");
    }
  });
  button("Back", back);
}
function controls(back: () => void) {
  screen("controls", "Controls");
  panel.insertAdjacentHTML(
    "beforeend",
    "<p>WASD　Move　 •　 Shift　Sprint　 •　 Space　Jump<br>Mouse or right drag　Look　 •　 Wheel　Zoom<br>E　Interact / confirm　 •　 Q　Cancel build<br>F　Leon hold / recall　 •　 I　Journal & inventory<br>1 / 2　Unarmed / Arc　 •　 R　Recharge<br>Click　Pulse toward nearest foe in forward cone<br>Esc / P　Pause　 •　 Enter　Skip film</p>",
  );
  button("Back", back, true);
}
function reset() {
  const p = s.base ? home : at(0, 29);
  s.p = at(0, p.z);
  s.hp = 100;
  y = vy = vx = vz = yaw = 0;
  pitch = 0.21;
  stamina = 100;
  building = false;
  ai = squad();
  if (s.ally) Object.assign(ai.leon, at(2, p.z));
  save();
}
function start(resume: boolean) {
  atTitle = false;
  el("toast").textContent = "";
  s = resume ? (read() ?? fresh()) : fresh();
  ai = squad();

  film = y = vy = vx = vz = yaw = reload = shoot = 0;
  pitch = 0.21;
  zoom = 5;
  stamina = 100;
  view.hero.root.rotation.y = 0;
  if (!resume) save();
  else if (s.ally)
    Object.assign(
      ai.leon,
      clear(at(s.p.x + 1.5, s.p.z), 0.42, s.base)
        ? at(s.p.x + 1.5, s.p.z)
        : s.p,
    );
  screen(resume ? "play" : "film");
  sound(82, 4, true);
}
function menu() {
  atTitle = true;
  el("toast").textContent = "";
  screen("menu");
  title();
  const has = !!read();
  if (has) button("Continue", () => start(true), true);
  button(
    "New Game",
    () => {
      if (!has) return start(false);
      screen("confirm", "Replace local save?");
      button("Cancel", menu, true);
      button("Start over", () => start(false));
    },
    !has,
  );
  button("Settings", () => settings(menu));
  button("Controls", () => controls(menu));
  button("Credits", () => {
    screen("credits", "Credits");
    panel.insertAdjacentHTML(
      "beforeend",
      "<p>Project Dominion　 /　 Ironhaven<br>Original procedural world, characters and score<br>Three.js　•　MIT<br>Barlow & Barlow Condensed　•　Jeremy Tribby, OFL</p>",
    );
    button("Back", menu);
  });
}
const play = () => screen("play");
function pause() {
  screen("pause", "Paused");
  button("Resume", play, true);
  button("Journal & Inventory", journal);
  button("Settings", () => settings(pause));
  button("Controls", () => controls(pause));
  button("Respawn", () => {
    reset();
    play();
  });
  button("Save Game", () => {
    if (save()) toast("Saved locally");
  });
  button("Save & Exit", () => {
    if (save()) menu();
  });
}
function journal() {
  screen("journal", "Field journal");
  panel.insertAdjacentHTML(
    "beforeend",
    "<p>" +
      missions
        .map(
          ([name], i) =>
            (s.stage > i ? "✓ " : s.stage === i ? "◆ " : "○ ") + name,
        )
        .join("<br>") +
      "</p><p>" +
      s.money +
      " ₡　 /　 " +
      s.scrap +
      " cells　 /　 " +
      (s.arc ? "Arc" : "Unarmed") +
      "<br>Market Ward　" +
      (s.owned ? "Allied" : "Contested") +
      "　 •　 Influence " +
      Math.round((s.stage / 6) * 100) +
      "%<br>Leon　" +
      (s.ally ? "Bond " + (1 + s.bond) : "Unknown") +
      "</p>",
  );
  button("Resume", play, true);
}
function checkpoint(stage: number, index = -1) {
  if (!advance(s, stage, index, site(), ai.live().length)) return;
  if (stage === 2) fx.burst(supplies[index], "#ffb635", 0.6);
  sound(660, 0.32);
  sound(990, 0.48);
  toast(
    s.stage === stage
      ? "Cell recovered"
      : (stage === 2 ? "+50 ₡　" : stage === 5 ? "+80 ₡　" : "") +
          missions[stage][2],
  );
  building = false;
  save();
  hudTime = 0;
}
function site() {
  return at(s.p.x - Math.sin(yaw) * 2.25, s.p.z - Math.cos(yaw) * 2.25);
}
function near() {
  const t = goal(s);
  return t && distance(s.p, t) <= 3;
}
function interact() {
  if (!near()) return;
  if (s.stage === 3) {
    screen("shop", "Market Exchange");
    panel.insertAdjacentHTML(
      "beforeend",
      "<p>Arc　 /　 Rechargeable pulse　 •　 8 charges<br>Balance　" +
        s.money +
        " ₡</p>",
    );
    button(
      "Buy Arc　30 ₡",
      () => {
        checkpoint(3);
        play();
      },
      true,
    );
    button("Leave", play);
  } else if (s.stage === 4 && !building) building = true;
  else checkpoint(s.stage, supplies.indexOf(goal(s)!));
}
function prompt() {
  if (building)
    return placeable(site()) && near()
      ? "E　Build shelter　 /　 3 cells　 •　 Q　Cancel"
      : "Move closer to Haven on clear ground　 •　 Q　Cancel";
  if (s.stage === 5 && ai.live().length)
    return (
      "Wardens　" +
      ai.live().length +
      "　 •　 2　Arc　 /　 Click　Pulse　 /　 R　Recharge"
    );
  if (near())
    return [
      "",
      "E　Recruit Leon",
      "E　Collect cell",
      "E　Exchange",
      "E　Preview shelter",
      "E　Claim Market Ward",
    ][s.stage];
  return s.stage === 0
    ? "WASD　Move　 /　 Mouse　Look　 /　 Shift　Sprint"
    : s.stage === 2
      ? "F　Leon hold / recall"
      : "";
}
function skip() {
  play();
  toast("Adrian Vale　 /　 Find a way to bring the power back.");
}
addEventListener("keydown", (e) => {
  if (e.repeat) return;
  const k = e.code;
  if (mode === "film" && ["Enter", "Space", "Escape"].includes(k)) {
    skip();
    return;
  }
  if (mode !== "play") {
    if (
      (mode === "pause" && k === "KeyP") ||
      (mode === "journal" && k === "KeyI")
    )
      play();
    else if (k === "Escape")
      Array.from(panel.querySelectorAll("button"))
        .find(
          (b) =>
            ["Back", "Leave", "Cancel"].includes(b.innerText.trim()) ||
            ["Back", "Leave", "Cancel"].includes(b.textContent || ""),
        )
        ?.click();
    return;
  }
  keys.add(k);
  if (k === "Escape" || k === "KeyP") pause();
  if (k === "KeyI") journal();
  if (k === "KeyE") interact();
  if (k === "KeyQ") building = false;
  if (k === "KeyF" && s.ally) ai.leon.stay = !ai.leon.stay;
  if (k === "Space" && y === 0) vy = 6;
  if (k === "Digit1") s.equipped = false;
  if (k === "Digit2" && s.arc) s.equipped = true;
  if (k === "KeyR" && s.arc && !reload) reload = 1.25;
});
addEventListener("keyup", (e) => keys.delete(e.code));
document.addEventListener("pointerlockchange", () => {
  if (!document.pointerLockElement && mode === "play") pause();
});
addEventListener("blur", () => {
  if (mode === "play") pause();
});
addEventListener("pagehide", () => {
  if (mode === "play" || mode === "pause") save();
});
addEventListener("contextmenu", (e) => e.preventDefault());
addEventListener("mousemove", (e) => {
  if (mode !== "play" || (!document.pointerLockElement && !(e.buttons & 2)))
    return;
  const n = 0.0006 + 0.00004 * options.sensitivity;
  yaw -= e.movementX * n;
  pitch = Math.max(-0.15, Math.min(1, pitch + e.movementY * n));
});
addEventListener("wheel", (e) => {
  zoom = Math.max(2, Math.min(8, zoom + Math.sign(e.deltaY) * 0.5));
});
function fire() {
  if (!s.equipped || reload || shoot > 0) return;
  if (!s.ammo) {
    reload = 1.25;
    return;
  }
  s.ammo--;
  shoot = gear.delay;
  sound(320, 0.14, false, "triangle");
  const victim = ai.fire(s, yaw);
  if (victim) fx.burst(victim, "#77faff");
  el("reticle").textContent = victim ? "×" : "•";
}
canvas.onmousedown = (e) => {
  if (mode === "play" && !document.pointerLockElement)
    canvas.requestPointerLock?.()?.catch(() => {});
  if (mode === "play" && !e.button) {
    held = true;
    fire();
  }
};
addEventListener("mouseup", () => (held = false));
document.addEventListener("click", (e) => {
  if (e.target instanceof HTMLButtonElement) sound();
});
function step(dt: number) {
  const key = (code: string) => Number(keys.has(code)),
    x = key("KeyD") - key("KeyA"),
    z = key("KeyS") - key("KeyW"),
    len = Math.hypot(x, z);
  const run = !!(key("ShiftLeft") && len && stamina > 1);
  stamina = Math.min(100, Math.max(0, stamina + dt * (run ? -16 : 10)));
  const speed = (run ? 7 : 3.9) / Math.max(1, len),
    a = 1 - Math.exp(-14 * dt);
  vx += ((x * Math.cos(yaw) + z * Math.sin(yaw)) * speed - vx) * a;
  vz += ((z * Math.cos(yaw) - x * Math.sin(yaw)) * speed - vz) * a;
  move(s.p, vx * dt, vz * dt, s.base);
  vy -= 17 * dt;
  y = Math.max(0, y + vy * dt);
  if (!y) vy = 0;
  if (len || s.equipped)
    view.hero.root.rotation.y = s.equipped ? yaw : Math.atan2(-vx, -vz);
  const prev = phase;
  phase += Math.hypot(vx, vz) * dt * 2.5;
  if (!y && Math.floor(prev / Math.PI) !== Math.floor(phase / Math.PI))
    sound(62, 0.08);
  if (!s.stage && near()) checkpoint(0);
  if (s.owned && Math.floor(s.time / 60) !== Math.floor((s.time + dt) / 60))
    s.money += ward.income;
  s.time += dt;
  autosave += dt;
  if (reload) {
    reload = Math.max(0, reload - dt);
    if (!reload) s.ammo = gear.capacity;
  }
  shoot -= dt;
  if (held) fire();
  if (shoot <= 0) el("reticle").textContent = "+";
  const hp = s.hp;
  ai.tick(s, dt, yaw);
  if (s.hp < hp) {
    el("hit").style.opacity = "1";
    setTimeout(() => (el("hit").style.opacity = "0"), 250);
  }
  if (s.hp <= 0) {
    reset();
    toast("Recovered at checkpoint");
  }
  if (s.base && distance(s.p, s.base) < 5) s.hp = Math.min(100, s.hp + dt * 10);
  if (autosave > 12) {
    save();
    autosave = 0;
  }
}
function render(dt: number, t: number) {
  if (mode === "play") {
    for (let left = dt; left > 0; left -= 1 / 60) step(Math.min(left, 1 / 60));
    view.chase(s.p, y, yaw, pitch, zoom, s.base);
    hudTime -= dt;
    if (hudTime <= 0) {
      hud(
        s,
        goal(s),
        ai.leon,
        s.stage === 5 ? ai.live() : [],
        yaw,
        stamina,
        ai.leon.stay,
        prompt(),
        reload,
      );
      hudTime = 0.09;
    }
  } else if (mode === "film") {
    film += dt;
    const line = cinema(view.camera, film);
    if (line === null) skip();
    else el("film").innerHTML = line + "<small>ENTER　 Skip</small>";
  } else if (atTitle) {
    view.camera.position.set(-0.73, 1.32, 31.35);
    view.camera.lookAt(-1.9, 1.65, 21);
  }
  const front = atTitle;
  if (front) {
    view.hero.root.visible = true;
    view.hero.root.rotation.y = 0;
  }
  put(view.hero.root, front ? at(0, 29) : s.p, front ? 0 : y);
  view.hero.pose(
    phase,
    front ? 0 : Math.min(1, Math.hypot(vx, vz) / 5),
    !front && s.equipped,
  );
  const l = ai.leon;
  view.leon.root.visible = !front || !s.ally;
  view.leon.root.rotation.y = s.ally
    ? Math.atan2(l.x - s.p.x, l.z - s.p.z)
    : Math.PI;
  view.leon.root.rotation.z = s.leonHP ? 0 : 1.35;
  put(view.leon.root, l);
  view.leon.pose(
    t * 10,
    s.ally && !l.stay && distance(l, s.p) > 2 ? 0.65 : 0,
    s.stage === 5,
  );
  view.guards.forEach((obj, i) => {
    const g = ai.guards[i];
    obj.root.visible = s.stage === 5 && !!g.hp;
    put(obj.root, g);
    obj.root.rotation.y = Math.atan2(g.x - s.p.x, g.z - s.p.z);
    obj.root.rotation.x = g.flash * 2;
    obj.pose(
      t * 9,
      ["patrol", "detect", "retreat"].includes(g.mode) ? 0.6 : 0,
      true,
    );
  });
  view.boxes.forEach((obj, i) => (obj.visible = !s.collected.includes(i)));
  view.flag.material.color.set(s.owned ? "#5ad6c0" : "#db3929");
  view.base.visible = !!s.base;
  if (s.base) put(view.base, s.base);
  view.preview.visible = building;
  put(view.preview, site(), 1);
  view.preview.material.color.set(
    near() && placeable(site()) ? "#55ffbf" : "#ff5432",
  );
  const target = goal(s);
  view.beacon.visible = mode === "play" && !!target;
  if (target) {
    put(view.beacon, target, 2.65 + 0.15 * Math.sin(t * 3));
    view.beacon.rotation.y = t;
  }
  if (["play", "film"].includes(mode) && (music -= dt) < 0) {
    music = 4;
    sound(55, 6, true);
    sound(
      [110, 130.81, 164.81, 146.83][Math.floor((s.time + film) / 4) % 4],
      5,
      true,
    );
  }
  fx.tick(mode === "play" || front ? dt : 0);
  view.draw(front ? 0 : s.time, front ? at(0, 29) : s.p);
}
let last = performance.now();
menu();
view.renderer.setAnimationLoop((now) => {
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
  last = now;
  if ((toastTime -= dt) <= 0) el("toast").textContent = "";
  render(dt, now / 1000);
});

import "./style.css";
import { effects } from "./effects";
import { createView, put } from "./render";
import { el, panel, title, button, settingsUI, hud } from "./ui";
import { sound, options } from "./audio";
import {
  fresh,
  travel,
  tune,
  terrain,
  encounter,
  validBench,
  decode,
  advance,
  missions,
  goal,
  gear,
  placeable,
  ward,
} from "./game";
import { at, crates, distance, move, home, supplies, clear } from "./world";
import { squad } from "./ai";
import { cinema } from "./cinema";
const view = createView(),
  fx = effects(view.scene),
  canvas = view.renderer.domElement,
  keys = new Set<string>();
view.resize(options.quality);
let atTitle = true,
  gesture = 0;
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
    return decode(localStorage.dominion) ?? decode(localStorage.dominionBackup);
  } catch {
    return null;
  }
}
function save() {
  try {
    if (!decode(JSON.stringify(s))) throw Error();
    const old = localStorage.dominion;
    if (old && decode(old)) localStorage.dominionBackup = old;
    else if (old) localStorage.dominionInvalid = old;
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
    "<p>WASD　Move　 •　 Shift　Sprint　 •　 Space　Jump<br>Mouse or right drag　Look　 •　 Wheel　Zoom<br>E　Interact / confirm　 •　 Q　Cancel build<br>F　Hold / follow　 •　 G　Regroup　 •　 C　Squad　 •　 M　Travel　 •　 I　Journal & inventory<br>1 / 2　Unarmed / Arc　 •　 R　Recharge<br>Click　Pulse toward nearest foe in forward cone<br>Esc / P　Pause　 •　 Enter　Skip film</p>",
  );
  button("Back", back, true);
}
function reset() {
  const p = s.region ? at(0, 29) : s.base ? home : at(0, 29);
  s.p = at(0, p.z);
  s.hp = 100;
  y = vy = vx = vz = yaw = 0;
  pitch = 0.21;
  stamina = 100;
  building = false;
  ai = squad(s);
  save();
}
function start(resume: boolean) {
  atTitle = false;
  el("toast").textContent = "";
  s = resume ? (read() ?? fresh()) : fresh();
  ai = squad(s);
  view.load(s.region);

  film = y = vy = vx = vz = yaw = reload = shoot = 0;
  pitch = 0.21;
  zoom = 5;
  stamina = 100;
  view.hero.root.rotation.y = 0;
  if (!resume) save();
  screen(resume ? "play" : "film");
  sound(82, 4, true);
}
function menu() {
  atTitle = true;
  view.load(0);
  el("toast").textContent = "";
  screen("menu");
  title();
  const has = !!read();
  try {
    if (localStorage.dominion && !decode(localStorage.dominion))
      toast(
        has
          ? "Latest save unreadable. Continue uses the backup."
          : "Unreadable save. New Game will archive it.",
      );
  } catch {}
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
  if (s.owned) button("Freight map", mapMenu);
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
      Math.round((Math.min(6, s.stage) / 6) * 100) +
      "%<br>Leon　" +
      (s.ally ? "Bond " + (1 + s.bond) : "Unknown") +
      (s.owned
        ? "<br>Kiln Nine　" +
          (s.kiln ? "Allied" : "Contested") +
          "　 •　 " +
          s.metal +
          " metal" +
          (s.maya ? "<br>Maya　 •　 Workshop unlocked" : "")
        : "") +
      "</p>",
  );
  button("Resume", play, true);
}
function mapMenu() {
  screen("map", "Freight line");
  panel.insertAdjacentHTML(
    "beforeend",
    "<p>01　IRONHAVEN　•　Market Ward　" +
      (s.region ? "" : "◆") +
      "<br>│　Allied　 /　 Haven 09<br>02　BLACKSTONE　•　Kiln Nine　" +
      (s.region ? "◆" : "") +
      "<br>　　" +
      (s.kiln ? "Allied" : "Contested") +
      "　 /　 Fabrication bay</p>",
  );
  button(
    s.region ? "Return to Ironhaven" : "Travel to Blackstone",
    () => {
      const first = s.stage === 6;
      if (!travel(s, 1 - s.region)) return;
      canvas.animate([{ opacity: 0.22 }, { opacity: 1 }], { duration: 650 });
      film = y = vy = vx = vz = yaw = shoot = reload = 0;
      pitch = 0.21;
      music = 0;
      ai = squad(s);
      view.load(s.region);
      save();
      screen(first ? "film" : "play");
      toast(
        first
          ? ""
          : s.region
            ? "Blackstone　 /　 Kiln Nine"
            : "Ironhaven　 /　 Market Ward",
      );
      sound(s.region ? 65 : 110, 3, true);
    },
    true,
  );
  button("Back", play);
}
function order(value: "Wait" | "Follow" | "Regroup") {
  ai.command(s, value);
  toast("Squad　 /　 " + value);
}
function commands() {
  screen("squad", "Squad orders");
  for (const name of ["Follow", "Wait", "Regroup"] as const)
    button(name, () => {
      order(name);
      play();
    });
  button("Back", play);
}
function atBench() {
  return s.region && s.bench && distance(s.p, s.bench) <= 3;
}
function ready() {
  return s.leonHP > 0 && [ai.leon, ai.maya].every((a) => distance(a, s.p) < 5);
}
function canBuild() {
  return near() && (s.region ? validBench(s, site()) : placeable(site()));
}
function checkpoint(stage: number, index = -1) {
  const previous = goal(s);
  if (stage === 9 && ready()) index = 2;
  if (!advance(s, stage, index, site(), ai.live().length)) return;
  if (stage === 10 && previous) fx.burst(previous, "#ffa533");
  gesture = 0.48;
  if (stage === 8) ai.command(s, "Regroup");
  if (stage === 2) fx.burst(supplies[index], "#ffb635", 0.6);
  sound(660, 0.32);
  sound(990, 0.48);
  toast(
    s.stage === stage
      ? stage === 10
        ? "+2 metal　 •　 " + s.metal + " / 4"
        : "Cell recovered"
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
  if (s.stage === 6 || (s.stage > 6 && !s.region)) return mapMenu();
  if (atBench()) {
    screen("bench", "Fabrication bay");
    panel.insertAdjacentHTML(
      "beforeend",
      "<p>Maya Reed　 /　 " +
        (s.tuned
          ? "Arc tuned　 •　 50 pulse power"
          : "Tune the Arc from 34 to 50 pulse power") +
        "</p>",
    );
    if (!s.tuned)
      button(
        "Tune Arc　40 ₡",
        () => {
          if (tune(s)) {
            save();
            toast("Arc tuned");
            play();
          } else toast("Insufficient credit");
        },
        true,
      );
    button("Back", play);
    return;
  }
  if (s.stage === 8 && near()) {
    screen("maya", "Maya Reed");
    panel.insertAdjacentHTML(
      "beforeend",
      "<p>“My furnaces heated every home on this line. The Registry shut them down and billed us anyway. Give my crew a place at the table and I’ll get your workshop running.”</p>",
    );
    button(
      "Recruit Maya",
      () => {
        checkpoint(8);
        play();
      },
      true,
    );
    button("Back", play);
    return;
  }
  if (s.stage === 9 && near() && !ready()) {
    order("Regroup");
    return;
  }
  if (s.stage === 10 && s.metal === 4 && near() && !building) {
    building = true;
    return;
  }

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
  if (s.owned && !s.region) return "M　Freight map　 /　 Blackstone";
  if (atBench()) return "E　Workshop　 •　 Maya Reed";
  if (s.stage === 10 && building)
    return canBuild()
      ? "E　Build workbench　 •　 4 metal　 /　 Q　Cancel"
      : "Place on clear ground in Bay 9　 /　 Q　Cancel";
  if (s.region && near() && s.stage < 11)
    return [
      "E　Read shift ledger",
      "E　Meet Maya Reed",
      ready() ? "E　Make the pact" : "E　Regroup squad",
      s.metal < 4 ? "E　Break crate for metal" : "E　Preview workbench",
    ][s.stage - 7];
  if (s.stage === 11 && !ai.live().length && near())
    return "E　Claim Kiln Nine";

  if (building)
    return placeable(site()) && near()
      ? "E　Build shelter　 /　 3 cells　 •　 Q　Cancel"
      : "Move closer to Haven on clear ground　 •　 Q　Cancel";
  if (encounter(s) && ai.live().length)
    return (
      (s.region ? "Collectors　" : "Wardens　") +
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
      ? "F　Hold / follow　 •　 G　Regroup　 •　 C　Squad　 •　 M　Travel"
      : "";
}
function skip() {
  play();
  toast(
    s.region
      ? "Leon　 /　 Look for the shift ledger."
      : "Adrian Vale　 /　 Find a way to bring the power back.",
  );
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
  if (k === "KeyM" && s.owned) return mapMenu();
  if (k === "KeyC" && s.ally) return commands();
  if (k === "KeyG" && s.ally) order("Regroup");

  if (k === "Escape" || k === "KeyP") pause();
  if (k === "KeyI") journal();
  if (k === "KeyE") interact();
  if (k === "KeyQ") building = false;
  if (k === "KeyF" && s.ally) order(ai.leon.stay ? "Follow" : "Wait");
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
  if (!atTitle) save();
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
  if (victim) {
    el("reticle").style.color = "#ffba47";
    setTimeout(() => (el("reticle").style.color = ""), 160);
  }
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
  move(s.p, vx * dt, vz * dt, terrain(s));
  gesture = Math.max(0, gesture - dt);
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
    s.money += ward.income + (s.kiln ? 10 : 0);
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
  if (encounter(s)) ai.guards.forEach((g, i) => (s.guardHP[i] = g.hp));
  if (s.hp < hp) {
    el("hit").style.opacity = "1";
    setTimeout(() => (el("hit").style.opacity = "0"), 250);
  }
  if (s.hp <= 0) {
    reset();
    toast("Recovered at checkpoint");
  }
  if (s.region ? atBench() : s.base && distance(s.p, s.base) < 5)
    s.hp = Math.min(100, s.hp + dt * 10);
  if (autosave > 12) {
    save();
    autosave = 0;
  }
}
function render(dt: number, t: number) {
  if (mode === "play") {
    for (let left = dt; left > 0; left -= 1 / 60) step(Math.min(left, 1 / 60));
    view.chase(s.p, y, yaw, pitch, zoom, terrain(s));
    hudTime -= dt;
    if (hudTime <= 0) {
      hud(
        s,
        goal(s),
        ai.leon,
        encounter(s) ? ai.live() : [],
        yaw,
        stamina,
        ai.leon.stay,
        prompt(),
        reload,
        ai.maya,
      );
      hudTime = 0.09;
    }
  } else if (mode === "film") {
    film += dt;
    const line = cinema(view.camera, film, !!s.region);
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
    Math.min(1, y),
    reload ? 0.9 : gesture * 2 + Math.max(0, shoot),
  );
  const m = ai.maya;
  view.maya.root.visible = !front && (s.maya || !!s.region);
  put(view.maya.root, m);
  view.maya.root.rotation.y = Math.atan2(m.x - s.p.x, m.z - s.p.z);
  view.maya.pose(t * 9, s.maya && !m.stay && distance(m, s.p) > 2 ? 0.65 : 0);
  view.residents.forEach((a, i) => {
    const x = i ? 8 : -8,
      z = (i ? 21 : 0) + Math.sin(t * 0.38 + i) * 4;
    a.root.visible = (front || !s.region) && distance(s.p, at(x, z)) < 38;
    put(a.root, at(x, z));
    a.root.rotation.y = Math.cos(t * 0.38 + i) > 0 ? Math.PI : 0;
    a.pose(t * 6, 0.43);
  });
  view.salvage.forEach(
    (o, i) => (o.visible = !front && !!s.region && !s.broken.includes(i)),
  );
  view.bench.visible = !front && !!s.region && !!s.bench;
  if (s.bench) put(view.bench, s.bench);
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
    encounter(s),
  );
  view.guards.forEach((obj, i) => {
    const g = ai.guards[i];
    obj.root.visible = !front && encounter(s) && !!g.hp;
    put(obj.root, g);
    obj.root.rotation.y = Math.atan2(g.x - s.p.x, g.z - s.p.z);
    obj.root.rotation.x = g.flash * 2;
    obj.pose(
      t * 9,
      ["patrol", "detect", "retreat"].includes(g.mode) ? 0.6 : 0,
      true,
    );
  });
  view.boxes.forEach(
    (obj, i) => (obj.visible = !s.region && !s.collected.includes(i)),
  );
  view.flag.material.color.set(
    (s.region ? s.kiln : s.owned) ? "#5ad6c0" : "#db3929",
  );
  view.base.visible = !front && !s.region && !!s.base;
  if (s.base) put(view.base, s.base);
  view.preview.visible = building;
  put(view.preview, site(), 1);
  view.preview.material.color.set(canBuild() ? "#55ffbf" : "#ff5432");
  const target = goal(s);
  view.beacon.visible = mode === "play" && !!target;
  if (target) {
    put(view.beacon, target, 2.65 + 0.15 * Math.sin(t * 3));
    view.beacon.rotation.y = t;
  }
  if (["play", "film"].includes(mode) && (music -= dt) < 0) {
    music = 4;
    sound(s.region ? 41 : 55, 6, true);
    if (s.region) sound(123, 0.65, true, "triangle");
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

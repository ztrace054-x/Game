import { options } from "./audio";
import { missions, type State } from "./game";
import { blocks, type Point } from "./world";
export const el = (id: string) => document.getElementById(id)!;
export const panel = el("panel");
export function button(name: string, action: () => void, primary = false) {
  const node = document.createElement("button");
  node.textContent = name;
  node.onclick = action;
  if (primary) node.className = "primary";
  panel.append(node);
}
export function title() {
  panel.innerHTML = `<header><svg viewBox="0 0 48 42"><path d="M0 4l13 10 11-14 11 14L48 4l-7 26H7zm9 30h30l-2 5H11z"/><path fill="#111d24" d="M24 10l6 10-6 6-6-6z"/></svg>Project Dominion<span>01 &nbsp; / &nbsp; Ironhaven City</span></header>
 <h1><small>Rise of</small>Dominion</h1><div class="subtitle">THE BROKEN WORLD</div>
 <footer>Act I &nbsp; — &nbsp; From Nothing <span>Build &nbsp; 0.1</span></footer>`;
}
export function settingsUI(change: () => void) {
  panel.innerHTML =
    "<h2>Settings</h2><label>Graphics<select><option>Low</option><option>Medium</option><option>High</option></select></label>";
  const select = panel.querySelector("select")!;
  select.selectedIndex = options.quality;
  select.onchange = () => {
    options.quality = select.selectedIndex;
    change();
  };
  for (const k of [
    "sensitivity",
    "master",
    "music",
    "effects",
    "mute",
  ] as const) {
    const label = document.createElement("label"),
      input = document.createElement("input");
    label.textContent = k.toUpperCase();
    input.type = k === "mute" ? "checkbox" : "range";
    input.value = String(options[k]);
    input.checked = options.mute;
    input.oninput = () => {
      if (k === "mute") options.mute = input.checked;
      else options[k] = +input.value;
      change();
    };
    label.append(input);
    panel.append(label);
  }
  button("Fullscreen", () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.();
  });
}
const map = (el("map") as HTMLCanvasElement).getContext("2d")!;
export function hud(
  s: State,
  target: Point | undefined,
  friend: Point,
  enemies: Point[],
  yaw: number,
  stamina: number,
  stay: boolean,
  prompt: string,
  reload: number,
) {
  const m = missions[s.stage];
  el("task").innerHTML = m
    ? `<b>0${s.stage + 1}　${m[0]}</b><br>${m[1]} ${s.stage === 2 ? s.collected.length + "/3" : ""}<br>${Math.round(Math.hypot(target!.x - s.p.x, target!.z - s.p.z))} m　 •　 Market Ward`
    : "<b>Market Ward　/　Allied</b><br>Free roam　+5 ₡ per minute";
  el("status").innerHTML =
    `<b>Vale　${Math.ceil(s.hp)}</b>　 ${s.money} ₡<i><span style="width:${s.hp}%"></span></i><i><span style="width:${stamina}%"></span></i>${s.ally ? "Leon　" + (s.leonHP <= 0 ? "Recovering" : stay ? "Hold" : "Follow") + "　" + Math.ceil(s.leonHP) : "Solo"}`;
  el("equip").innerHTML =
    "<b>" +
    (s.equipped
      ? "Arc　" + (reload ? "Charging" : s.ammo + " / 8")
      : "Unarmed") +
    "</b><br>I　Journal　 •　 Esc　Pause";
  el("prompt").textContent = prompt;
  map.clearRect(0, 0, 160, 160);
  map.save();
  map.translate(80, 80);
  map.rotate(yaw);
  map.scale(1.65, 1.65);
  map.translate(-s.p.x, -s.p.z);
  map.fillStyle = "#586670";
  for (const b of blocks) map.fillRect(b.x - 6, b.z - 5, 12, 10);
  const dot = (p: Point, color: string, r = 2) => {
    map.fillStyle = color;
    map.beginPath();
    map.arc(p.x, p.z, r, 0, 7);
    map.fill();
  };
  if (target) dot(target, "#ffc443", 3);
  if (s.ally) dot(friend, "#67f7d4");
  for (const e of enemies) dot(e, "#ff594e");
  map.restore();
  map.fillStyle = "white";
  map.beginPath();
  map.moveTo(80, 72);
  map.lineTo(85, 86);
  map.lineTo(80, 84);
  map.lineTo(75, 86);
  map.fill();
}

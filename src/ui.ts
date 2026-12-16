import { options } from "./audio";
import { missions, type State } from "./game";
import { blocks, factories, type Point } from "./world";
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
 <footer>Act II &nbsp; — &nbsp; The Brotherhood <span>Build &nbsp; 0.2</span></footer>`;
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
  maya: Point,
) {
  const m = missions[s.stage];
  const zone = s.region
    ? "Blackstone • Kiln Nine" + (s.kiln ? " / Allied" : "")
    : "Market Ward" + (s.owned ? " / Allied" : "");
  el("task").innerHTML = m
    ? `<b>${String(s.stage + 1).padStart(2, "0")}　${m[0]}</b><br>${s.stage >= 6 && !s.region ? "M　Travel to Blackstone" : m[1]} ${s.stage === 2 ? s.collected.length + "/3" : s.stage === 10 ? s.metal + "/4" : ""}<br>${target ? Math.round(Math.hypot(target.x - s.p.x, target.z - s.p.z)) + " m　" : ""}${zone}`
    : "<b>" + zone + "</b><br>Free roam　+15 ₡ per minute";
  el("status").innerHTML =
    `<b>Vale　${Math.ceil(s.hp)}</b>　 ${s.money} ₡<i><span style="width:${s.hp}%"></span></i><i><span style="width:${stamina}%"></span></i>${s.ally ? "Leon　" + (s.leonHP <= 0 ? "Recovering" : stay ? "Hold" : "Follow") + "　" + Math.ceil(s.leonHP) : "Solo"}${s.maya ? "<br>Maya　" + (stay ? "Hold" : "Follow") + "　 •　 " + s.metal + " metal" : ""}`;
  el("equip").innerHTML =
    "<b>" +
    (s.equipped
      ? (s.tuned ? "Arc +　" : "Arc　") +
        (reload ? "Charging " + reload.toFixed(1) : s.ammo + " / 8")
      : "Unarmed") +
    "</b><br>I　Journal　 •　 Esc　Pause" +
    (s.ally ? "<br>C　Squad" + (s.owned ? "　 •　 M　Map" : "") : "");
  el("prompt").textContent = prompt;
  map.clearRect(0, 0, 160, 160);
  map.save();
  map.translate(80, 80);
  map.rotate(yaw);
  map.scale(1.65, 1.65);
  map.translate(-s.p.x, -s.p.z);
  map.fillStyle = "#586670";
  for (const b of s.region ? factories : blocks)
    map.fillRect(b.x - b.w / 2, b.z - b.d / 2, b.w, b.d);
  const dot = (p: Point, color: string, r = 2) => {
    map.fillStyle = color;
    map.beginPath();
    map.arc(p.x, p.z, r, 0, 7);
    map.fill();
  };
  if (s.maya) dot(maya, "#97dcff");
  if (s.region && s.bench) dot(s.bench, "#ffffff");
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

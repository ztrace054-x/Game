import * as T from "three";
import {
  ground,
  harvest,
  huts,
  pines,
  rocks,
  type Camp,
  type Kit,
  type Site,
} from "./frontier";
import type { Point } from "./world";

const leaf = new T.ConeGeometry(0.5, 1, 9),
  boulder = new T.DodecahedronGeometry(0.55, 0),
  box = new T.BoxGeometry(),
  log = new T.CylinderGeometry(0.5, 0.5, 1, 8);
// Irregular silhouettes avoid repeating the same cone across ridges and tree crowns.
function ridged(rings: number, segments: number, jitter: number) {
  const geo = new T.ConeGeometry(0.5, 1, segments, rings, true).toNonIndexed();
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const angle = Math.atan2(z, x),
      weight = 0.5 - y;
    const factor =
      1 +
      jitter *
        (0.48 * Math.cos(5 * angle) + 0.4 * Math.sin(angle * 9 + y * 12));
    pos.setXYZ(
      i,
      x * factor + 0.08 * y,
      y + jitter * weight * 0.17 * Math.sin(3 * angle),
      z * factor,
    );
  }
  geo.computeVertexNormals();
  return geo;
}
const peak = ridged(4, 11, 0.64),
  fir = ridged(2, 13, 0.5);
type Add = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: string,
  g?: T.BufferGeometry,
  m?: T.Material,
  angle?: number,
) => void;
const bark = "#553c2c",
  plank = "#995e38",
  pine = "#284e3b",
  light = "#ce9b5b",
  dark = "#343f3d";
export function landscape(
  scene: T.Group,
  add: Add,
  rand: () => number,
  glow: T.Material,
) {
  // A shared height function keeps feet, landmarks and the triangulated path aligned.
  const geo = new T.PlaneGeometry(136, 150, 136, 150);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, -9);
  const pos = geo.attributes.position,
    colors: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      bank = Math.abs(z - 15);
    pos.setY(i, ground(x, z) - 0.03 - Math.max(0, Math.min(1, 4 - bank)));
    const path = Math.abs(x + 0.6 * Math.sin(z * 0.26)) < 1.8 + rand() * 0.5;
    const color = new T.Color(
      path
        ? "#b28a58"
        : bank < 6
          ? "#918572"
          : Math.abs(x) < 10
            ? "#929042"
            : "#586735",
    );
    color
      .multiplyScalar(
        0.75 + rand() * 0.36 + 0.14 * Math.sin(x * 0.5 + z * 0.18),
      )
      .toArray(colors, i * 3);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const land = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, flatShading: true }),
  );
  land.receiveShadow = true;
  scene.add(land);
  const river = new T.Mesh(
    new T.PlaneGeometry(133, 7.8),
    new T.MeshStandardMaterial({
      color: "#398795",
      roughness: 0.25,
      metalness: 0.16,
    }),
  );
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, -0.14, 15);
  river.receiveShadow = true;
  scene.add(river);
  for (let i = 0; i < 215; i++)
    add(
      rand() * 80 - 40,
      -0.123,
      11.3 + rand() * 7.4,
      rand() * 2 + 0.3,
      0.012,
      0.04 + rand() * 0.055,
      i % 3 ? "#8ec6c5" : "#477e8d",
    );
  for (let i = 0; i < 23; i++)
    add(0, 0.005, 10.6 + i * 0.4, 5.3, 0.14, 0.38, i % 3 ? plank : "#7d5337");
  for (const a of [-1, 1]) {
    for (let j = 0; j < 5; j++)
      add(a * 2.6, 0.46, 11 + j * 2, 0.21, 1.9, 0.21, bark);
    for (const y of [0.52, 1.22]) add(a * 2.6, y, 15, 0.15, 0.15, 8.6, light);
  }
  // Layered, jagged ridgelines and snowfields.
  for (let i = 0; i < 36; i++) {
    const x = rand() * 194 - 97,
      z = -77 - rand() * 32,
      h = 21 + rand() * 38,
      w = 22 + rand() * 30;
    add(x, h * 0.39, z, w, h, w, "#596e76", peak, undefined, i);
    add(
      x,
      h * 0.78,
      z,
      w * 0.235,
      h * 0.24,
      w * 0.235,
      "#ede9de",
      peak,
      undefined,
      i,
    );
    for (let k = 0; k < 3; k++)
      add(
        x + (rand() - 0.5) * w,
        h * 0.26,
        z + 6,
        w * 0.56,
        h * (0.5 + rand() * 0.47),
        w * 0.56,
        "#495b60",
        peak,
        undefined,
        k,
      );
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 28; i++) {
      const z = i * 5 - 82,
        h = 13 + rand() * 32;
      add(
        s * (48 + rand() * 17),
        h * 0.3,
        z,
        31,
        h,
        30,
        "#515d5b",
        boulder,
        undefined,
        rand() * 3,
      );
    }
  const tree = (x: number, z: number, h: number) => {
    const y = ground(x, z) - 0.15;
    add(x, y + h * 0.32, z, 0.41, h * 0.67, 0.41, bark, log);
    const hue = rand();
    for (let j = 0; j < 4; j++) {
      const w = h * (0.53 - j * 0.075);
      add(
        x,
        y + h * (0.42 + j * 0.147),
        z,
        w,
        h * 0.46,
        w,
        hue < 0.16
          ? ["#9f5624", "#c8782d", "#d89636", "#e3b645"][j]
          : hue < 0.6
            ? ["#193b34", pine, "#376347", "#57804f"][j]
            : ["#183430", "#214739", "#305745", "#446e5b"][j],
        fir,
        undefined,
        rand() * 4,
      );
    }
  };
  for (const p of pines) tree(p.x, p.z, 5 + rand() * 8);
  for (let i = 0; i < 160; i++) {
    const x = (rand() - 0.5) * 85,
      z = i < 100 ? -58 - rand() * 15 : rand() * 105 - 60;
    if (Math.abs(z - 15) > 5)
      tree(
        i < 100 ? x : (i % 2 ? 1 : -1) * (34 + rand() * 10),
        z,
        6 + rand() * 12,
      );
  }
  for (const p of rocks)
    add(p.x, ground(p.x, p.z) + 0.62, p.z, 3, 2.7, 3, "#797876", boulder);
  for (let i = 0; i < 2000; i++) {
    const x = rand() * 64 - 32,
      z = rand() * 96 - 57,
      y = ground(x, z);
    if (Math.abs(z - 15) < 4) continue;
    if (Math.abs(x) < 2.2) {
      add(x, y, z, 0.12, 0.055, 0.14, "#876647", boulder);
      continue;
    }
    const h = 0.1 + rand() * 0.48;
    add(x, y + h * 0.34, z, 0.21, h, 0.18, i % 3 ? "#87893a" : "#c7a74a", leaf);
    if (i % 7 === 0)
      add(
        x,
        y + h * 0.86,
        z,
        0.13,
        0.1,
        0.12,
        i % 2 ? "#fff2ab" : "#db6924",
        boulder,
      );
    if (i % 11 === 0) add(x, y, z, 0.7, 0.52, 0.64, "#736b5e", boulder);
  }
  // Flooded hamlet. Boarded windows, split rooflines and climbing chimneys.
  for (const { x, z } of huts) {
    const y = ground(x, z);
    add(x, y + 0.86, z, 6, 4.5, 6, plank);
    for (let j = 0; j < 6; j++)
      add(x, y + 3.15 + j * 0.32, z, 6.9 - j, 0.36, 6.8, dark);
    add(x + 1.75, y + 4, z - 1, 0.77, 3, 0.77, "#76665e");
    for (let i = 0; i < 10; i++)
      add(x, y + i * 0.31, z, 6.13, 0.08, 6.12, bark);
    for (const a of [-1, 1]) {
      add(x + a * 1.74, y + 1.66, z + 3.09, 1.3, 1.55, 0.1, dark);
      add(x + a * 1.74, y + 1.7, z + 3.17, 1.66, 0.25, 0.1, light);
      add(x + a * 3.09, y + 1.66, z, 0.1, 1.52, 1.55, "#233539");
    }
    add(x, y + 1.2, z + 3.1, 1.32, 2.42, 0.15, bark);
  }
  // Reservoir spillway and warning beacons
  for (let i = -5; i <= 5; i++) {
    const x = i * 5;
    add(x, 4, -53, 4.98, 11, 4, "#706e63");
    add(x - 2.4, 5, -50.8, 0.53, 11, 0.76, "#9d9780");
    add(x, 4, -50.95, 2.9, 6, 0.2, dark);
    for (let j = 0; j < 7; j++)
      add(x, 1 + j * 0.85, -50.76, 3, 0.17, 0.24, "#695347");
    add(x, 9.8, -50.6, 0.3, 0.42, 0.3, "#ffc665", box, glow);
  }
  add(0, 9.4, -51, 56, 0.5, 1.1, dark);
  for (const [x, z] of [
    [-2, 21],
    [2, 9],
    [-8.9, -9],
    [8.9, -24],
  ]) {
    add(x, 1, z, 0.16, 2, 0.16, bark);
    add(x, 1.7, z, 1.45, 0.46, 0.11, plank);
    if (z !== 21) add(x, 1.7, z + 0.07, 0.86, 0.08, 0.04, "#ffd867", box, glow);
  }
}

// Small instance streams for the reusable camp kit and harvest nodes.
function model(build: (add: Add) => void) {
  const root = new T.Group();
  const pieces = new Map<T.BufferGeometry, Array<[T.Matrix4, T.Color]>>();
  build((x, y, z, w, h, d, c, g = box, _m, angle = 0) => {
    if (!pieces.has(g)) pieces.set(g, []);
    pieces.get(g)!.push([
      new T.Matrix4()
        .makeRotationZ(angle)
        .scale(new T.Vector3(w, h, d))
        .setPosition(x, y, z),
      new T.Color(c),
    ]);
  });
  const mat = new T.MeshStandardMaterial();
  for (const [g, parts] of pieces) {
    const m = new T.InstancedMesh(g, mat, parts.length);
    parts.forEach(([transform, color], i) => {
      m.setMatrixAt(i, transform);
      m.setColorAt(i, color);
    });
    m.castShadow = m.receiveShadow = true;
    root.add(m);
  }
  return root;
}
export function campModels(scene: T.Scene) {
  const cabin = model((add) => {
    add(0, 0.04, 0, 4.3, 0.16, 4.3, bark);
    for (let j = 0; j < 10; j++) {
      const y = 0.25 + j * 0.255,
        c = j % 2 ? plank : "#ab7142";
      add(0, y, -2, 4.3, 0.245, 0.32, c);
      for (const a of [-1, 1]) {
        add(a * 1.5, y, 2, 1.06, 0.245, 0.32, c);
        if (j < 4 || j > 7) add(a * 2, y, 0, 0.32, 0.245, 4.3, c);
        else
          for (const b of [-1, 1])
            add(a * 2, y, b * 1.37, 0.32, 0.245, 1.45, c);
      }
    }
    add(0, 2.62, 2, 4.3, 0.23, 0.36, bark);
    for (const a of [-1, 1]) {
      add(
        a * 1.21,
        3.17,
        0,
        2.8,
        0.2,
        4.94,
        "#345456",
        box,
        undefined,
        -a * 0.48,
      );
      for (let i = 0; i < 7; i++)
        add(0, 2.76 + 0.14 * i, a * 2, 3.9 - i * 0.54, 0.15, 0.16, light);
      add(a, 1.33, 2, 0.15, 2.56, 0.43, bark);
      add(a * 1.28, 2.25, 2.21, 0.16, 0.34, 0.14, "#ffd060");
    }
    add(0, 3.84, 0, 0.25, 0.23, 5, dark);
    add(1.45, 3.46, -1, 0.46, 1.9, 0.52, "#786954");
    add(-1.31, 0.32, -0.55, 0.78, 0.38, 2, "#415553");
  });
  const fire = model((add) => {
    for (let i = 0; i < 10; i++)
      add(
        0.55 * Math.sin(i * 0.628),
        0.16,
        0.55 * Math.cos(i * 0.628),
        0.36,
        0.27,
        0.36,
        "#797873",
        boulder,
      );
    for (const a of [-1, 1])
      add(
        0.13 * a,
        0.42,
        0,
        0.49,
        0.97,
        0.42,
        "#ff802e",
        leaf,
        undefined,
        a * 0.24,
      );
    add(0, 0.42, 0.2, 0.43, 0.72, 0.4, "#ffdd52", leaf);
  });
  const nodes = harvest.map(({ x, z }, i) => {
    const node = model((add) => {
      for (let j = 0; j < 5; j++) {
        if (i === 0)
          add(
            0,
            0.16 + j * 0.25,
            0,
            0.32,
            1.95,
            0.32,
            j % 2 ? plank : bark,
            log,
            undefined,
            Math.PI / 2,
          );
        else if (i === 1)
          add(
            Math.sin(j) * 0.4,
            0.17 + j * 0.16,
            Math.cos(j) * 0.34,
            1,
            0.72,
            0.87,
            j % 2 ? "#838b85" : "#a4a7a2",
            boulder,
          );
        else {
          add(
            Math.sin(j) * 0.47,
            0.5,
            Math.cos(j) * 0.47,
            0.92,
            1,
            0.96,
            pine,
            boulder,
          );
          add(
            Math.sin(j) * 0.48,
            0.87,
            Math.cos(j) * 0.51,
            0.3,
            0.28,
            0.26,
            "#ef4643",
            boulder,
          );
        }
      }
    });
    node.position.set(x, ground(x, z), z);
    scene.add(node);
    return node;
  });
  const ghost = new T.Mesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    }),
  );
  const door = new T.Mesh(new T.BoxGeometry(1.9, 0.1, 0.45), ghost.material);
  const lamp = new T.PointLight("#ff882d", 0, 10);
  scene.add(cabin, fire, ghost, door, lamp);
  return (
    s: Camp | null,
    eye: Point,
    kit: Kit | null,
    b: Site,
    valid: boolean,
    time: number,
    quality: number,
  ) => {
    nodes.forEach((n, i) => (n.visible = !!s && !s.picked.includes(i)));
    for (const [key, obj] of [
      ["cabin", cabin],
      ["fire", fire],
    ] as const) {
      const site = s?.[key];
      obj.visible = !!site;
      if (site) {
        obj.position.set(site.x, 0, site.z);
        obj.rotation.y = (site.turn * Math.PI) / 2;
      }
    }
    if (s?.cabin) {
      const d = Math.hypot(s.cabin.x - eye.x, s.cabin.z - eye.z);
      // Fade the structure if the chase camera is inside a wall.
      const mat = (
        cabin.children[0] as T.InstancedMesh<
          T.BufferGeometry,
          T.MeshStandardMaterial
        >
      ).material;
      mat.transparent = true;
      mat.opacity = d < 2.65 ? 0.32 : 1;
    }
    lamp.visible = !!s?.fire && quality > 0;
    lamp.position.copy(fire.position);
    lamp.position.y = 1.22;
    lamp.intensity = 20 + 3 * Math.sin(time * 9);
    fire.scale.y = 1 + 0.11 * Math.sin(time * 11);
    ghost.visible = !!s && !!kit;
    door.visible = !!s && kit === "cabin";
    const size = kit === "cabin" ? 4 : 1.2;
    ghost.position.set(b.x, size * 0.38, b.z);
    ghost.scale.set(size, size * 0.75, size);
    ghost.material.color.set(valid ? "#7affe0" : "#ff5b43");
    door.rotation.y = (b.turn * Math.PI) / 2;
    door.position.set(
      b.x + 2.35 * Math.sin(door.rotation.y),
      0.12,
      b.z + 2.35 * Math.cos(door.rotation.y),
    );
  };
}

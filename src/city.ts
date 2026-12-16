import * as T from "three";
import { blocks, barriers } from "./world";
const cube = new T.BoxGeometry(),
  rock = new T.DodecahedronGeometry(0.6),
  tube = new T.CylinderGeometry(0.5, 0.5, 1, 10);
const lit = new T.MeshStandardMaterial({ roughness: 0.83 }),
  glow = new T.MeshBasicMaterial();
export function city(scene: T.Scene) {
  let seed = 41;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const batches = new Map<
    string,
    { g: T.BufferGeometry; m: T.Material; items: [T.Matrix4, T.Color][] }
  >();
  function add(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    g: T.BufferGeometry = cube,
    m: T.Material = lit,
    angle = 0,
  ) {
    const key = [Math.floor(x / 35), Math.floor(z / 35), g.id, m.id].join();
    if (!batches.has(key)) batches.set(key, { g, m, items: [] });
    const mat = new T.Matrix4()
      .makeRotationY(angle)
      .scale(new T.Vector3(w, h, d))
      .setPosition(x, y, z);
    batches.get(key)!.items.push([mat, new T.Color(c)]);
  }
  const dark = "#263439",
    iron = "#475356",
    cream = "#d5b894",
    gold = "#ffb64e";
  const slab = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
  ) => add(x, y, z, w, h, d, c);
  function sign(
    text: string,
    x: number,
    y: number,
    z: number,
    a: number,
    w: number,
    color = gold,
  ) {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#10242b";
    ctx.fillRect(0, 0, 768, 128);
    ctx.fillStyle = color;
    ctx.font = "bold 78px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(text, 384, 94, 735);
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, w / 6),
      new T.MeshBasicMaterial({
        map: Object.assign(new T.CanvasTexture(canvas), {
          colorSpace: T.SRGBColorSpace,
        }),
      }),
    );
    mesh.position.set(x, y, z);
    mesh.rotation.y = a;
    scene.add(mesh);
  }
  const asphalt = document.createElement("canvas");
  asphalt.width = asphalt.height = 512;
  const ctx = asphalt.getContext("2d")!;
  for (let i = 0; i < 512 * 512; i++) {
    const n = 50 + rand() * 35;
    ctx.fillStyle = "rgb(" + n + "," + (n + 6) + "," + (n + 12) + ")";
    ctx.fillRect(i % 512, i >> 9, 1, 1);
  }
  const tex = new T.CanvasTexture(asphalt);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(24, 24);
  tex.colorSpace = T.SRGBColorSpace;
  const ground = new T.Mesh(
    new T.PlaneGeometry(240, 240),
    new T.MeshStandardMaterial({ map: tex, roughness: 0.66 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.03;
  ground.receiveShadow = true;
  scene.add(ground);
  for (const s of [-1, 1]) {
    for (let z = -65; z < 46; z += 4) {
      slab(s * 0.13, 0, z, 0.08, 0.012, 3.91, "#dea04c");
      slab(s * 4.7, 0, z, 0.09, 0.01, 3.9, cream);
      if (z % 2) slab(s * 2.5, 0, z, 0.08, 0.01, 1.55, cream);
    }
    for (const z of [21, -17, -55]) {
      for (let i = -7; i <= 7; i++)
        slab(s * 20, 0.006, z + i * 2, 29.6, 0.08, 1.98, "#878585");
      slab(s * 5.25, 0.04, z, 0.23, 0.16, 30, cream);
      for (let i = -4; i <= 4; i++)
        slab(i, 0, z + s * 15, 0.55, 0.02, 2, cream);
    }
  }
  for (const { x, z, w, h, d, style } of blocks) {
    const side = Math.sign(x),
      face = x - side * 6;
    const wall = [
      "#885448",
      "#a89a83",
      "#675859",
      "#bd804e",
      "#557277",
      "#885941",
      "#938d79",
    ][style];
    slab(x, h / 2, z, w, h, d, wall);
    slab(x, h, z, 12.3, 0.42, 10.2, iron);
    slab(x, h + 0.9, z, 5, 1.7, 4, iron);
    add(x, h + 2, z, 2, 2, 2, dark, tube);
    slab(face, 1.7, z, 0.18, 3.4, 9.9, dark);
    for (let i = -4; i <= 4; i += 2) {
      slab(
        face - side * 0.13,
        1.35,
        z + i,
        0.12,
        2.45,
        1.74,
        i === 0 ? "#714839" : "#345362",
      );
      slab(face - side * 0.2, 2.42, z + i, 0.08, 0.12, 1.65, cream);
    }
    slab(face, 3.34, z, 1.9, 0.32, 9.85, style % 2 ? "#ad4633" : "#267176");
    for (let y = 5; y < h - 0.6; y += 3) {
      slab(face, y - 1.05, z, 0.36, 0.17, 10, cream);
      for (let i = -4; i <= 4; i += 2) {
        const color =
          rand() < 0.14
            ? "#ffc781"
            : ["#233641", "#375566", "#35464b"][style % 3];
        slab(face, y, z + i, 0.14, 1.66, 1.36, color);
        slab(face - side * 0.1, y + 0.25, z + i, 0.06, 0.08, 1.38, iron);
        for (const a of [-1, 1])
          slab(x + i, y, z + a * 5, 1.4, 1.6, 0.08, color);
      }
    }
    if (Math.abs(x) < 20) {
      slab(face - side * 0.16, h / 2, z - 4.88, 0.2, h, 0.21, iron);
      if (z === 1 || z === -17 || z === 11 || z === 31 || z === -45 || z === -7)
        sign(
          z === 1 && side > 0
            ? "EXCHANGE"
            : z === -17 && side < 0
              ? "HAVEN 09"
              : [
                  "EAST LINE",
                  "MOTEL",
                  "ARCADE",
                  "MARKET",
                  "UNION",
                  "TRANSIT",
                  "FOUNDRY",
                ][style],
          face - side * 0.23,
          3.99,
          z,
          (-side * Math.PI) / 2,
          7,
          style % 2 ? "#83efdc" : gold,
        );
    }
  }
  for (let i = 0; i < 95; i++) {
    const x = (rand() - 0.5) * 240,
      z = i < 60 ? -80 - rand() * 68 : rand() * 145 - 65;
    if (z > -75 && Math.abs(x) < 44) continue;
    const h = 12 + rand() * 50,
      w = 6 + rand() * 12;
    slab(x, h / 2, z, w, h, w, iron);
    slab(x, h, z, w * 0.67, h * 0.18, w * 0.7, dark);
    for (let y = 4; y < h; y += 2.8)
      slab(x, y, z, w + 0.2, 0.75, w + 0.2, "#7d9499");
    if (i % 3 === 0) add(x, h + 5, z, 0.22, 15, 0.22, dark, tube);
  }
  // elevated railway and district gateway
  for (const z of [-53, 39]) {
    slab(0, 7, z, 85, 1, 3, dark);
    for (const x of [-8, 8]) slab(x, 3.4, z, 1, 7, 2, iron);
    for (let x = -40; x < 41; x += 2) slab(x, 8, z + 1.5, 0.08, 1, 0.08, iron);
    slab(0, 8.45, z + 1.5, 85, 0.09, 0.1, iron);
  }
  sign("I R O N H A V E N", 0, 7, -51.4, 0, 12);
  for (const { x, z } of barriers.slice(blocks.length)) {
    const s = Math.sign(x);
    if (Math.abs(x) < 6) {
      add(x, 2.8, z, 0.12, 5.6, 0.12, dark, tube);
      slab(x - s * 0.82, 5.5, z, 1.8, 0.12, 0.14, dark);
      slab(x - s * 1.53, 5.39, z, 0.8, 0.11, 0.34, "#ffce79");
      add(x - s * 1.53, 5.32, z, 0.73, 0.08, 0.32, "#ffdd99", cube, glow);
      slab(x - s * 0.55, 3.7, z, 0.86, 1.9, 0.08, "#a33e24");
      slab(x - s * 0.55, 4.1, z + 0.05, 0.52, 0.15, 0.02, cream);
    } else {
      add(x, 2, z, 0.39, 4, 0.39, "#573f35", tube);
      slab(x, 0.24, z, 1.45, 0.5, 1.45, iron);
      for (let i = 0; i < 34; i++)
        add(
          x + rand() * 2.9 - 1.45,
          3.5 + rand() * 2.8,
          z + rand() * 2.9 - 1.45,
          1.65,
          1.9,
          1.7,
          ["#b86122", "#da8723", "#e3a534", "#9e4821"][i % 4],
          rock,
          lit,
          rand() * 6,
        );
    }
  }
  for (const z of [-37, -16, 14, 32]) {
    for (let i = 0; i < 20; i++)
      slab(
        -5.32 + i * 0.56,
        5.5 - Math.sin(i * 0.157) * 0.66,
        z,
        0.59,
        0.035,
        0.04,
        dark,
      );
  }
  for (let i = 0; i < 950; i++)
    add(
      rand() * 19 - 9.5,
      0.064,
      rand() * 106 - 62,
      0.06 + rand() * 0.13,
      0.015,
      0.08,
      i % 2 ? cream : "#ac571e",
      cube,
      lit,
      rand() * 5,
    );
  const chunks: T.InstancedMesh[] = [];
  for (const { g, m, items } of batches.values()) {
    const mesh = new T.InstancedMesh(g, m, items.length);
    items.forEach(([mat, c], i) => {
      mesh.setMatrixAt(i, mat);
      mesh.setColorAt(i, c);
    });
    mesh.castShadow = m === lit;
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    chunks.push(mesh);
    scene.add(mesh);
  }
  return (eye: T.Vector3, range: number) => {
    for (const chunk of chunks)
      chunk.visible = chunk.boundingSphere!.distanceToPoint(eye) < range;
  };
}

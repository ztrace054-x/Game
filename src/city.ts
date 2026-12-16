import { landscape } from "./ashwood";
import * as T from "three";
import { blocks, barriers, factories } from "./world";
import { masonry } from "./masonry";
const cube = new T.BoxGeometry(),
  rock = new T.DodecahedronGeometry(0.6),
  tube = new T.CylinderGeometry(0.5, 0.5, 1, 10);
const lit = new T.MeshStandardMaterial({ roughness: 0.83 }),
  glow = new T.MeshBasicMaterial();
export function city(scene: T.Group, region = 0) {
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
  let brick: T.Material = lit;
  if (region === 2) {
    landscape(scene, add, rand, glow);
    sign("NEEDLE   FORD", -2, 1.71, 21.19, 0, 2.3);
    sign("SPILLWAY    /    03", 0, 8.2, -50.3, 0, 9);
  } else {
    const asphalt = document.createElement("canvas");
    asphalt.width = asphalt.height = 512;
    const ctx = asphalt.getContext("2d")!;
    const pixels = ctx.createImageData(512, 512);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const n = 50 + rand() * 35;
      pixels.data[i] = n;
      pixels.data[i + 1] = n + 6;
      pixels.data[i + 2] = n + 12;
      pixels.data[i + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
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
    brick = masonry();
    if (region === 1) {
      const rust = "#a24c2c",
        steel = "#34434a",
        paint = "#d99431";
      for (const { x, z, w, d, h } of factories) {
        const hall = h > 6 && w > 5;
        add(
          x,
          h / 2,
          z,
          w,
          h,
          d,
          hall ? (x < 0 ? "#aa6651" : "#897969") : w === 3 ? rust : steel,
          cube,
          hall ? brick : lit,
        );
        if (!hall) continue;
        const face = x - (Math.sign(x) * w) / 2;
        slab(x, h, z, w + 0.8, 0.38, d + 0.8, dark);
        for (let j = -d / 2 + 1; j < d / 2; j += 3) {
          slab(face, h / 2, z + j, 0.48, h, 0.22, steel);
          for (let y = 4; y < h - 1; y += 3) {
            slab(face, y, z + j + 1.35, 0.16, 2.25, 2.35, dark);
            for (const a of [-0.51, 0.51])
              add(
                face - Math.sign(x) * 0.1,
                y,
                z + j + 1.35 + a,
                0.09,
                1.85,
                0.92,
                rand() < 0.22 ? "#ffb04d" : "#526f77",
                cube,
                glow,
              );
          }
        }
        for (let i = -w / 2 + 1; i < w / 2; i += 2) {
          slab(x + i, h * 0.58, z + d / 2, 0.17, h * 0.84, 0.25, steel);
          for (let y = 4; y < h - 1; y += 3)
            slab(x + i + 0.95, y, z + d / 2, 1.62, 1.93, 0.14, "#4e6064");
        }
        for (let j = 0; j < 14; j++)
          slab(
            face - Math.sign(x) * 0.2,
            0.13 + j * 0.22,
            z,
            0.18,
            0.19,
            4.4,
            j % 3 === 0 ? iron : steel,
          );
        for (let j = -4; j <= 4; j += 4)
          slab(x + j, h + 0.72, z, 2.8, 1.4, d * 0.83, iron);
      }
      // Open-sided dispatch room and roofed fabrication bay
      slab(-7, 5, 9, 9, 0.3, 9, steel);
      slab(0, 5, -15, 15, 0.35, 11, steel);
      for (let x = -6; x <= 6; x += 3) {
        slab(x, 4.7, -15, 0.16, 0.46, 10, iron);
        add(x, 4.42, -14, 0.15, 0.09, 3, "#b4fffa", cube, glow);
      }
      sign("09   /   FABRICATION", 0, 4.64, -9.42, 0, 8);
      sign("M. REED  •  REPAIRS", -6.8, 3.2, 5.55, 0, 6);
      sign("KILN   09", -15, 8.8, 33, 0, 8);
      sign("SHIFT  3   /   CLOSED", -6.9, 2.1, 13.74, 0, 6);
      for (const z of [25, -30]) {
        slab(0, 7, z, 32, 0.45, 1.8, steel);
        for (const y of [7.55, 8.25]) slab(0, y, z, 34, 0.55, 0.56, rust);
        for (let i = -14; i <= 14; i += 2) slab(i, 7.8, z, 0.15, 2, 1.7, iron);
        for (const x of [-7.4, 7.4])
          add(x, 6.2, z + 0.4, 0.7, 0.21, 0.4, gold, cube, glow);
      }
      sign("BLACKSTONE", 0, 7.1, 26, 0, 10);
      sign("REGISTRY   /   09", 0, 7, -29, 0, 10);
      for (const x of [-13, -9, 13, 18, 24, -24]) {
        const h = 26 + rand() * 21;
        add(x, h / 2, -58, 3, h, 3, rust, tube);
        for (let j = 2; j < h; j += 4)
          add(x, j, -58, 3.2, 0.36, 3.2, steel, tube);
        for (let j = 1; j <= 3; j++)
          add(x, h - j * 2, -58, 3.07, 1, 3.07, cream, tube);
        add(x, h, -58, 3.35, 0.65, 3.35, dark, tube);
      }
      // Freight sidings terminate at buffer stops before occupied buildings.
      for (const [x, start, end] of [
        [-6.5, 16, 42],
        [6.5, -7, 42],
        [-5, -58, -22],
        [5, -58, -22],
      ]) {
        for (let z = start; z < end; z += 0.84)
          slab(x, 0.018, z, 2.34, 0.08, 0.23, "#634537");
        for (const off of [-0.78, 0.78]) {
          slab(
            x + off,
            0.08,
            (start + end) / 2,
            0.095,
            0.115,
            end - start,
            "#96908a",
          );
          slab(
            x + off,
            0.48,
            start > -20 ? start : end,
            0.22,
            0.94,
            0.33,
            rust,
          );
        }
        slab(x, 0.92, start > -20 ? start : end, 2.14, 0.2, 0.24, paint);
      }
      for (const side of [-1, 1])
        for (let z = -57; z < 40; z += 3)
          slab(side * 4.1, 0.006, z, 0.12, 0.015, 2, paint);
      for (let i = -10.8; i <= -3.2; i += 0.38)
        slab(i, 2.4, 13.54, 0.09, 4.8, 0.16, iron);
      for (const y of [0.28, 3.5, 4.7]) slab(-7, y, 13.6, 8, 0.15, 0.25, rust);
      for (const x of [-9.4, -4.6]) {
        slab(x, 3.95, 13.63, 1.9, 0.68, 0.1, dark);
        add(x, 3.95, 13.71, 1.75, 0.52, 0.09, "#ffbc65", cube, glow);
      }
      for (const x of [-3, 3])
        for (const z of [-10, -19]) {
          slab(x, 2.38, z, 0.12, 4.76, 0.15, iron);
          for (const y of [0.5, 0.9, 1.3])
            slab(x, y, z, 0.18, 0.24, 0.19, paint);
        }
      for (let i = 0; i < 16; i++) {
        const x = 10.05,
          z = 7 + i * 1.4;
        slab(x, 1.1, z, 0.13, 2.2, 0.13, rust);
        for (const y of [0.4, 1.9]) slab(x, y, z + 0.7, 0.12, 0.1, 1.4, iron);
      }
      for (const s of [-1, 1]) {
        for (let j = 0; j < 3; j++) {
          const x = s * (9.6 + j * 4.3);
          add(x, 4, -26, 4, 8, 4, "#757c79", tube);
          for (const y of [0.4, 4, 7.7])
            add(x, y, -26, 4.15, 0.19, 4.15, rust, tube);
        }
        for (let i = 0; i < 20; i++)
          slab(s * 9 + i * 0.15 - 1.45, 1.55, -1.45, 0.08, 2.8, 0.16, paint);
        for (let j = 0; j < 22; j++) {
          slab(s * 30, 1.1, 36 - j * 4, 0.14, 2.2, 0.14, iron);
          for (const y of [0.6, 1.8])
            slab(s * 30, y, 34 - j * 4, 0.09, 0.12, 4, iron);
        }
      }
      slab(1.8, 0.6, 19, 1.3, 1.2, 0.3, steel);
      sign("ROLL   /   03", 1.8, 1, 19.17, 0, 1.25);
      slab(0, 0.04, 1, 3, 0.04, 3, paint);
      sign("SHIFT   WHISTLE", 0, 4.4, 1, 0, 4);
      slab(0, 4.83, 1, 23, 0.18, 0.19, rust);
      sign("FREIGHT   /   SOUTH", 0, 4, 38, Math.PI, 8);
    } else {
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
        add(x, h / 2, z, w, h, d, wall, cube, brick);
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
          if (
            z === 1 ||
            z === -17 ||
            z === 11 ||
            z === 31 ||
            z === -45 ||
            z === -7
          )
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
        for (let x = -40; x < 41; x += 2)
          slab(x, 8, z + 1.5, 0.08, 1, 0.08, iron);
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
      for (const s of [-1, 1]) {
        for (const z of [31, 11, 1, -17, -38]) {
          const x = 9.8 * s;
          for (let j = -3; j <= 3; j++)
            slab(
              x,
              3.12,
              z + j,
              1.45,
              0.19,
              0.96,
              j % 2 ? "#dfc9a9" : s === 1 ? "#b54128" : "#1a6564",
            );
          for (const j of [-3, 3]) {
            add(x, 0.48, z + j, 0.65, 0.88, 0.65, iron, tube);
            add(x, 1.1, z + j, 0.94, 1.1, 0.94, "#616d31", rock);
          }
        }
        for (const z of [21, -25]) {
          slab(9.5 * s, 0.51, z, 0.72, 0.16, 3.3, "#915531");
          slab(9.84 * s, 0.87, z, 0.12, 0.65, 3.3, "#915531");
          for (const a of [-1, 1])
            slab(9.5 * s, 0.27, z + a, 0.45, 0.54, 0.12, dark);
        }
      }
      for (const x of [-16, 16]) {
        add(x, 19, 1, 4, 5, 4, "#733c2c", tube);
        for (let y = 17; y <= 21; y++)
          add(x, y, 1, 4.15, 0.12, 4.15, iron, tube);
      }
      sign("09  /  SHELTER", -8.6, 2.64, -17, Math.PI / 2, 3.4, "#a8ffdf");
      sign("CELL  EXCHANGE", 8.6, 2.64, 1, -Math.PI / 2, 3.4);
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
  }
  const chunks: T.InstancedMesh[] = [];
  for (const { g, m, items } of batches.values()) {
    const mesh = new T.InstancedMesh(g, m, items.length);
    items.forEach(([mat, c], i) => {
      mesh.setMatrixAt(i, mat);
      mesh.setColorAt(i, c);
    });
    mesh.castShadow = m === lit || m === brick;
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

export function district(scene: T.Scene) {
  let active = -1,
    group = new T.Group(),
    activate: ReturnType<typeof city>;
  function load(id: number) {
    if (active === id) return;
    scene.remove(group);
    const mats = new Set<T.MeshStandardMaterial>();
    group.traverse((obj) => {
      if (!(obj instanceof T.Mesh)) return;
      if (obj instanceof T.InstancedMesh) obj.dispose();
      else obj.geometry.dispose();
      if (obj.material !== lit && obj.material !== glow) mats.add(obj.material);
    });
    mats.forEach((m) => {
      m.map?.dispose();
      m.dispose();
    });
    group = new T.Group();
    activate = city(group, id);
    active = id;
    scene.add(group);
  }
  load(0);
  return { load, update: (p: T.Vector3, r: number) => activate(p, r) };
}

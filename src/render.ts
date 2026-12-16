import { campModels } from "./ashwood";
import { ground } from "./frontier";
import { options } from "./audio";
import * as T from "three";
import { district } from "./city";
import { at, clear, relay, supplies, type Point } from "./world";
const cube = new T.BoxGeometry(),
  round = new T.DodecahedronGeometry(0.57);
const mats = new Map<string, T.MeshStandardMaterial>();
function part(
  parent: T.Object3D,
  c: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  g: T.BufferGeometry = cube,
) {
  if (!mats.has(c)) mats.set(c, new T.MeshStandardMaterial({ color: c }));
  const mesh = new T.Mesh(g, mats.get(c));
  mesh.scale.set(w, h, d);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}
export function put(obj: T.Object3D, p: Point, y = 0) {
  obj.position.set(p.x, y, p.z);
}
export function human(color: string) {
  const root = new T.Group(),
    dark = "#182128",
    skin = "#ba7e56",
    gold = "#ffac3a";
  const limbs: T.Group[] = [];
  part(root, color, 0, 1.14, 0, 0.58, 0.74, 0.39, round);
  part(root, color, 0, 1.08, 0, 0.46, 0.52, 0.32);
  part(root, dark, 0, 0.85, 0, 0.5, 0.11, 0.35);
  part(root, skin, 0, 1.57, -0.015, 0.35, 0.43, 0.355, round);
  part(root, "#281f20", 0, 1.7, 0.01, 0.38, 0.3, 0.39, round);
  part(root, "#281f20", 0, 1.61, 0.115, 0.32, 0.22, 0.15, round);
  part(root, "#a44722", 0, 1.43, 0, 0.54, 0.19, 0.46, round);
  part(root, "#27353b", 0, 1.18, 0.215, 0.4, 0.49, 0.19, round);
  part(root, "#39464b", 0, 1.12, 0.27, 0.34, 0.35, 0.13);
  part(root, dark, 0, 1.02, 0.35, 0.29, 0.14, 0.06);
  for (const s of [-1, 1]) {
    part(root, "#151e24", 0.166 * s, 1.23, 0.32, 0.037, 0.34, 0.05);
    part(root, gold, 0.042 * s, 1.2, 0.354, 0.034, 0.14, 0.023).rotation.z =
      -s * 0.6;
    const leg = new T.Group(),
      arm = new T.Group();
    limbs.push(leg, arm);
    root.add(leg, arm);
    leg.position.set(s * 0.131, 0.84, 0);
    arm.position.set(s * 0.312, 1.33, 0);
    part(leg, "#28343e", 0, -0.24, 0, 0.23, 0.52, 0.27, round);
    part(leg, "#24313a", 0, -0.57, 0, 0.17, 0.4, 0.2);
    part(leg, dark, 0, -0.749, -0.044, 0.2, 0.18, 0.31);
    part(leg, "#364047", s * 0.094, -0.3, 0, 0.07, 0.17, 0.18);
    part(arm, color, 0, -0.14, 0, 0.21, 0.44, 0.26, round);
    part(arm, dark, 0, -0.424, -0.035, 0.16, 0.33, 0.18, round);
    part(arm, "#513d33", 0, -0.607, -0.06, 0.135, 0.18, 0.15, round);
    part(arm, gold, 0, -0.209, 0, 0.195, 0.045, 0.217);
  }
  for (const side of [-1, 1]) {
    part(root, dark, side * 0.073, 1.606, -0.167, 0.048, 0.024, 0.022);
    part(root, skin, side * 0.174, 1.57, 0, 0.052, 0.1, 0.062, round);
    part(root, "#4a524d", side * 0.2, 0.88, 0.13, 0.125, 0.15, 0.18);
  }
  part(root, skin, 0, 1.55, -0.184, 0.05, 0.073, 0.05, round);
  const arc = part(
    limbs[3],
    "#58faff",
    0,
    -0.61,
    -0.18,
    0.16,
    0.17,
    0.26,
    round,
  );
  return {
    root,
    pose(t: number, speed: number, armed = false, jump = 0, action = 0) {
      arc.visible = armed;
      limbs.forEach(
        (limb, i) =>
          (limb.rotation.x =
            i === 3 && armed
              ? 1.38 - action * 0.65
              : (i % 2 === 0
                  ? jump * (i === 0 ? 0.62 : -0.38)
                  : action * 0.85) +
                Math.sin(t) * [1, -1, -1, 1][i] * speed * 0.64),
      );
      root.scale.y =
        1 +
        Math.abs(Math.sin(t)) * speed * 0.025 +
        0.004 * Math.sin(performance.now() * 0.0028) * (1 - speed);
    },
  };
}
// Keep the pose hierarchy off-scene. Two instance streams draw every visible actor.
function actorBatches(scene: T.Scene, actors: ReturnType<typeof human>[]) {
  const material = new T.MeshStandardMaterial();
  const streams = [cube, round].map((g) => {
    const batch = new T.InstancedMesh(g, material, actors.length * 64);
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    batch.frustumCulled = false;
    batch.castShadow = true;
    scene.add(batch);
    return batch;
  });
  const rigs = actors.map(({ root }) => {
    const parts: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [];
    root.traverse((o) => {
      if (o instanceof T.Mesh) parts.push(o);
    });
    return { root, parts };
  });
  return (eye: T.Vector3, range: number) => {
    for (const b of streams) b.count = 0;
    for (const { root, parts } of rigs) {
      if (!root.visible || root.position.distanceToSquared(eye) > range * range)
        continue;
      root.updateMatrixWorld(true);
      for (const part of parts) {
        if (!part.visible) continue;
        const batch = streams[part.geometry === cube ? 0 : 1];
        batch.setColorAt(batch.count, part.material.color);
        batch.setMatrixAt(batch.count++, part.matrixWorld);
      }
    }
    for (const b of streams) {
      b.instanceMatrix.needsUpdate = true;
      if (b.instanceColor) b.instanceColor.needsUpdate = true;
    }
  };
}
export function createView() {
  const renderer = new T.WebGLRenderer({ antialias: options.quality > 0 }),
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(58, 1, 0.065, 260);
  document.body.prepend(renderer.domElement);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.23;
  scene.fog = new T.FogExp2("#efaa77", 0.015);
  const sky = new T.Mesh(
    new T.SphereGeometry(210, 40, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { day: { value: 1 } },
      vertexShader:
        "varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 v;uniform float day;void main(){
 vec3 d=normalize(v);float f=distance(d,normalize(vec3(.062,.245,-1.)));
 vec3 c=mix(vec3(1.,.59,.32),vec3(.075,.29,.43),smoothstep(.02,.68,d.y));
 c+=vec3(1.,.54,.21)*(.062/(f+.023)+1.5*(1.-smoothstep(.048,.051,f)));
 gl_FragColor=vec4(mix(vec3(.025,.06,.14),c,day),1.);
 }`,
    }),
  );
  sky.frustumCulled = false;
  scene.add(sky);
  const sun = new T.DirectionalLight("#ffd49a", 3),
    ambient = new T.HemisphereLight("#ffe8d6", "#af9d9a", 1.85);
  scene.add(sun, sun.target, ambient);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -32,
    right: 32,
    top: 32,
    bottom: -32,
    near: 0.1,
    far: 145,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.038;
  const world = district(scene);
  const warm = new T.PointLight("#ffac60", 34, 10),
    cool = new T.PointLight("#78edff", 44, 12);
  scene.add(warm, cool);
  let region = 0;
  function load(id: number) {
    region = id;
    world.load(id);
    warm.position.set(id ? -7 : 8, 3, id ? 10 : 1);
    cool.position.set(id ? 0 : -8, 3, id ? -14 : -17);
    if (id === 2) {
      warm.position.set(-3, 2, 8);
      cool.position.set(0, 3, -48);
    }
  }
  load(0);
  const camp = campModels(scene);
  const elias = human("#62713a");
  part(elias.root, "#50392b", 0, 1.77, 0.01, 0.46, 0.19, 0.44, round);
  part(elias.root, "#70573b", 0, 1.71, 0.01, 0.58, 0.055, 0.52, round);
  part(elias.root, "#6c5442", 0, 1.49, -0.127, 0.31, 0.2, 0.19, round);
  part(elias.root, "#a3a279", 0, 1.41, 0.28, 0.55, 0.14, 0.15, round);
  const maya = human("#247f86"),
    residents = [human("#754751"), human("#67734a")];
  part(maya.root, "#ffc03d", 0, 1.77, 0, 0.42, 0.26, 0.43, round);
  part(maya.root, "#ffad35", 0, 1.72, -0.12, 0.39, 0.043, 0.36);
  part(maya.root, "#603723", 0, 1.57, 0.21, 0.14, 0.4, 0.2, round);
  const bench = new T.Group();
  scene.add(bench);
  for (const x of [-0.82, 0.82])
    for (const z of [-0.65, 0.65])
      part(bench, "#36424b", x, 0.5, z, 0.14, 1, 0.14);
  part(bench, "#d68830", 0, 1, 0, 2, 0.19, 1.6);
  part(bench, "#25444a", 0, 1.54, -0.72, 2, 1, 0.15);
  for (const x of [-0.6, -0.2, 0.2, 0.6])
    part(bench, "#79ffff", x, 1.55, -0.62, 0.12, 0.6, 0.1);
  const salvage = [-5, 5].map((x) => {
    const o = new T.Group();
    scene.add(o);
    o.position.set(x, 0, -6);
    part(o, "#b36a36", 0, 0.6, 0, 1.2, 1.2, 1.2);
    for (const i of [-1, 1])
      part(o, "#e7a451", 0, 0.6, 0.62, 0.13, 1.5, 0.09).rotation.z = i * 0.78;
    return o;
  });

  const hero = human("#2a454e"),
    leon = human("#b2622e"),
    guards = Array.from({ length: 3 }, () => human("#b72929"));
  const drawActors = actorBatches(scene, [
    hero,
    leon,
    maya,
    elias,
    ...residents,
    ...guards,
  ]);
  const stats = new URLSearchParams(location.search).has("stats");

  const beacon = new T.Mesh(
    new T.OctahedronGeometry(0.34),
    new T.MeshBasicMaterial({
      color: "#ffca40",
      depthTest: false,
      transparent: true,
    }),
  );
  beacon.renderOrder = 3;
  scene.add(beacon);
  const boxes = supplies.map((p) => {
    const obj = new T.Group();
    put(obj, p);
    scene.add(obj);
    part(obj, "#ce7020", 0, 0.38, 0, 0.95, 0.74, 0.78);
    for (const x of [-0.34, 0.34])
      part(obj, "#273338", x, 0.38, 0, 0.1, 0.77, 0.81);
    return obj;
  });
  const flag = part(scene, "#cf3924", relay.x + 1, 3.7, relay.z, 2, 1, 0.08);
  part(scene, "#344547", 0, 2, relay.z, 0.09, 4.5, 0.09);
  const base = new T.Group();
  scene.add(base);
  part(base, "#33535a", 0, 1, 0, 2, 2, 2);
  part(base, "#cc7934", 0, 2, 0, 2.2, 0.22, 2.2);
  part(base, "#202e36", 0, 0.87, 1, 0.96, 1.74, 0.05);
  const preview = new T.Mesh(
    cube,
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.55 }),
  );
  preview.scale.set(2, 2, 2);
  scene.add(preview);
  let quality = 1;
  function resize(q = quality) {
    quality = q;
    warm.visible = cool.visible = q > 0;
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio([0.64, 1, Math.min(1.6, devicePixelRatio)][q]);
    renderer.setSize(innerWidth, innerHeight);
    renderer.shadowMap.enabled = q > 0;
    const size = q === 2 ? 2048 : 1024;
    if (size !== sun.shadow.mapSize.x) {
      sun.shadow.mapSize.set(size, size);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
  }
  addEventListener("resize", () => resize());
  resize();
  function chase(
    p: Point,
    y: number,
    yaw: number,
    pitch: number,
    zoom: number,
    extra: import("./world").Terrain,
  ) {
    const start = new T.Vector3(p.x, 2.02 + y, p.z),
      dir = new T.Vector3(
        Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(yaw) * Math.cos(pitch),
      );
    camera.position.copy(start);
    for (let i = 0.1; i <= zoom; i += 0.1) {
      const v = start.clone().addScaledVector(dir, i);
      const floor = region === 2 ? ground(v.x, v.z) : 0;
      if (!clear(at(v.x, v.z), 0.18, extra, v.y - floor) || v.y < floor + 0.2)
        break;
      camera.position.copy(v);
    }
    camera.lookAt(start.clone().sub(dir));
    hero.root.visible = camera.position.distanceTo(start) > 0.65;
  }
  function draw(t: number, p: Point) {
    const day = 0.58 + 0.42 * Math.cos(t / 85);
    sky.position.copy(camera.position);
    sky.material.uniforms.day.value = day;
    scene
      .fog!.color.set("#243857")
      .lerp(
        new T.Color(region === 2 ? "#a6c6c1" : region ? "#cfafa0" : "#ffc493"),
        day,
      );
    if (scene.fog instanceof T.FogExp2)
      scene.fog.density = region === 2 ? 0.011 : 0.015;
    ambient.intensity = 1.04 + day * 1.1;
    sun.intensity = day * 3.4;
    sun.position.set(p.x + (region === 2 ? -29 : 18), 38, p.z - 42);
    put(sun.target, p);
    world.update(camera.position, [80, 135, 190][quality]);
    drawActors(camera.position, quality ? 95 : 52);
    renderer.render(scene, camera);
    if (stats)
      renderer.domElement.dataset.stats = JSON.stringify({
        ...renderer.info.memory,
        calls: renderer.info.render.calls,
        programs: renderer.info.programs?.length,
      });
  }
  return {
    renderer,
    load,
    maya,
    elias,
    camp,
    residents,
    salvage,
    bench,
    scene,
    camera,
    hero,
    leon,
    guards,
    beacon,
    boxes,
    flag,
    preview,
    base,
    resize,
    chase,
    draw,
  };
}

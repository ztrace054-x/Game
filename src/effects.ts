import * as T from "three";
import type { Point } from "./world";
// Reuse a fixed debris budget across pickups, pulses and impacts.
export function effects(scene: T.Scene) {
  const count = 64,
    mesh = new T.InstancedMesh(
      new T.BoxGeometry(0.065, 0.065, 0.065),
      new T.MeshBasicMaterial(),
      count,
    );
  mesh.frustumCulled = false;
  scene.add(mesh);
  const pool = Array.from({ length: count }, () => ({
    p: new T.Vector3(),
    v: new T.Vector3(),
    life: 0,
    color: new T.Color(),
  }));
  let cursor = 0;
  function burst(p: Point, color: string, height = 1) {
    for (let i = 0; i < 12; i++) {
      const item = pool[cursor++ % count];
      item.p.set(p.x, height, p.z);
      item.color.set(color);
      item.life = 0.42 + Math.random() * 0.3;
      item.v.set(
        Math.random() * 5 - 2.5,
        Math.random() * 4,
        Math.random() * 5 - 2.5,
      );
    }
  }
  const matrix = new T.Matrix4();
  function tick(dt: number) {
    let n = 0;
    for (const a of pool) {
      if (a.life <= 0) continue;
      a.life -= dt;
      a.v.y -= 10 * dt;
      a.p.addScaledVector(a.v, dt);
      if (a.p.y < 0) {
        a.p.y = 0;
        a.v.y *= -0.4;
      }
      mesh.setMatrixAt(n, matrix.makeRotationX(a.life * 11).setPosition(a.p));
      mesh.setColorAt(n++, a.color);
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
  return { burst, tick };
}

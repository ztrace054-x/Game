import * as T from "three";
// One repeatable, seeded facade sheet shared by every instance in a district.
export function masonry() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  let n = 43;
  const rand = () => (n = (n * 16807) % 2147483647) / 2147483647;
  g.fillStyle = "#9c9588";
  g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 48; j++)
    for (let i = -1; i < 21; i++) {
      const x = (i + (j % 2) * 0.5) * 25.6,
        y = (j * 512) / 48,
        k = 175 + rand() * 79;
      g.fillStyle = "rgb(" + k + "," + k + "," + k + ")";
      g.fillRect(x, y, 24.7, 9.8);
    }
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = "rgba(39,31,28," + rand() * 0.19 + ")";
    g.fillRect(rand() * 512, rand() * 512, rand() * 4, rand() * 63);
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshStandardMaterial({ map, roughness: 0.93 });
}

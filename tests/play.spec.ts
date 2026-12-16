import { test, expect } from "@playwright/test";
test("Three-region campaign, reload and return", async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  // Drive the real input handlers on fixed browser frames. Skip GPU draws during fast-forward only.
  await page.addInitScript(() => {
    const w = window as any;
    let t = performance.now(),
      queue: FrameRequestCallback[] = [];
    window.requestAnimationFrame = (cb) => queue.push(cb);
    w.framesForTest = (n: number) => {
      for (let i = 0; i < n; i++) {
        t += 100;
        const q = queue;
        queue = [];
        q.forEach((cb) => cb(t));
      }
    };
    const gl = WebGL2RenderingContext.prototype as any;
    for (const k of [
      "drawElements",
      "drawArrays",
      "drawElementsInstanced",
      "drawArraysInstanced",
    ]) {
      const draw = gl[k];
      gl[k] = function (...args: any[]) {
        if (!w.fast) return draw.apply(this, args);
      };
    }
  });
  await page.goto("/?stats");
  const frames = (n = 1) =>
    page.evaluate((n) => (window as any).framesForTest(n), n);
  const click = (name: string) =>
    page
      .getByText(name, { exact: true })
      .evaluate((e: HTMLElement) => e.click());
  const press = (key: string) => page.keyboard.press(key);
  const walk = async (key: string, n: number) => {
    await page.keyboard.down(key);
    await frames(n);
    await page.keyboard.up(key);
    await frames(5);
  };
  const stage = async (n: number) => {
    await frames(2);
    expect(
      await page.evaluate(() => JSON.parse(localStorage.dominion).stage),
    ).toBe(n);
  };
  await frames();
  await click("Settings");
  await page.locator("select").evaluate((e: HTMLSelectElement) => {
    e.selectedIndex = 0;
    e.dispatchEvent(new Event("change"));
  });
  await click("Back");
  await click("New Game");
  await frames(2);
  await expect(page.locator("#film")).toContainText("Five cities");
  await press("Enter");
  await frames();
  await page.evaluate(() => ((window as any).fast = true));
  await walk("w", 28);
  await stage(1);
  await walk("a", 12);
  await walk("w", 16);
  await press("e");
  await stage(2);
  await press("f");
  await frames();
  await expect(page.locator("#status")).toContainText("Hold");
  await press("f");
  await walk("w", 18);
  await press("e");
  await walk("d", 5);
  await walk("w", 10);
  await press("e");
  await walk("d", 16);
  await walk("s", 8);
  await press("e");
  await stage(3);
  await walk("d", 12);
  await walk("w", 8);
  await press("e");
  await click("Buy Arc　30 ₡");
  await stage(4);
  await walk("a", 20);
  await walk("w", 49);
  await walk("a", 20);
  await press("e");
  await press("q");
  await press("e");
  await press("e");
  await stage(5);
  await walk("d", 20);
  await walk("w", 28);
  await page.mouse.down();
  await frames(115);
  await page.mouse.up();
  await walk("w", 36);
  await press("e");
  await stage(6);
  await press("p");
  await click("Save Game");
  await click("Save & Exit");
  await page.evaluate(() => {
    localStorage.dominionBackup = localStorage.dominion;
    localStorage.dominion = "{";
  });
  await page.reload();
  await click("Continue");
  await frames(2);
  await expect(page.locator("#task")).toContainText("Allied");
  await page.evaluate(() => {
    (window as any).fast = true;
  });
  await press("m");
  await click("Travel to Blackstone");
  await frames(3);
  await expect(page.locator("#film")).toContainText("Blackstone");
  await press("Enter");
  await stage(7);
  await walk("w", 26);
  await press("e");
  await stage(8);
  await walk("w", 23);
  await walk("a", 17);
  await press("e");
  await click("Recruit Maya");
  await stage(9);
  await press("c");
  await click("Wait");
  await frames(2);
  await expect(page.locator("#status")).toContainText("Maya　Hold");
  await press("g");
  await walk("d", 17);
  await walk("w", 23);
  await press("e");
  await stage(10);
  await walk("w", 18);
  await walk("a", 10);
  await press("e");
  await walk("d", 20);
  await press("e");
  await walk("a", 10);
  await walk("w", 20);
  await press("e");
  await press("q");
  await press("e");
  await press("e");
  await stage(11);
  await press("e");
  await click("Tune Arc　40 ₡");
  await walk("d", 5);
  await walk("w", 38);
  await walk("a", 5);
  await page.mouse.down();
  await frames(120);
  await page.mouse.up();
  await walk("w", 36);
  await press("e");
  await stage(12);
  await press("p");
  await click("Save & Exit");
  await page.reload();
  await click("Continue");
  await frames(2);
  await expect(page.locator("#task")).toContainText("Kiln Nine / Allied");
  await page.evaluate(() => {
    (window as any).fast = true;
  });
  for (const name of [
    "Return to Ironhaven",
    "Travel to Blackstone",
    "Return to Ironhaven",
  ]) {
    await press("m");
    await click(name);
    await frames(2);
  }
  expect(
    await page.evaluate(() => JSON.parse(localStorage.dominion)),
  ).toMatchObject({
    region: 0,
    maya: true,
    kiln: true,
    metal: 0,
    stage: 12,
    tuned: true,
    bench: { x: expect.any(Number) },
  });
  // Carry the legitimately earned Act II checkpoint through the exact v2 schema.
  await press("p");
  await click("Save & Exit");
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.dominion);
    for (const k of [
      "elias",
      "wood",
      "stone",
      "food",
      "energy",
      "picked",
      "cabin",
      "fire",
      "fordOwned",
    ])
      delete s[k];
    s.version = 2;
    s.guardHP = [0, 0, 0];
    localStorage.dominion = JSON.stringify(s);
    localStorage.removeItem("dominionBackup");
  });
  await page.reload();
  await click("Continue");
  await frames(2);
  await page.evaluate(() => {
    (window as any).fast = true;
  });
  const route = async (name: string) => {
    await press("m");
    await expect(
      page.getByText("Regional routes", { exact: true }),
    ).toBeVisible();
    await click(name);
    await frames(2);
  };
  await route("Travel to Ashwood");
  await expect(page.locator("#film")).toContainText("Ashwood");
  await press("Enter");
  await stage(13);
  await walk("w", 21);
  await press("e");
  await stage(14);
  await walk("w", 33);
  await walk("a", 11);
  await press("e");
  await click("Recruit Elias");
  await stage(15);
  await press("f");
  await frames(2);
  await expect(page.locator("#status")).toContainText("Elias　Hold");
  await press("g");
  await walk("w", 20);
  await press("e");
  await walk("d", 24);
  await press("e");
  await walk("a", 13);
  await walk("w", 16);
  await press("e");
  await stage(16);
  await press("h");
  await frames(2);
  const stored = () => page.evaluate(() => JSON.parse(localStorage.dominion));
  expect((await stored()).food).toBe(2);
  const cabin = async () => {
    await press("b");
    await click("Cabin　4 wood · 2 stone");
  };
  await cabin();
  await press("e");
  await stage(16);
  await press("q");
  await walk("w", 13);
  await cabin();
  for (let n = 0; n < 4; n++) await press("t");
  await press("e");
  await stage(17);
  await walk("w", 10);
  await press("e");
  expect((await stored()).energy).toBe(100);
  await walk("s", 10);
  await walk("d", 15);
  await press("b");
  await click("Campfire　2 wood · 2 stone");
  await press("e");
  expect((await stored()).fire).toMatchObject({ x: 6 });
  await walk("a", 6);
  await walk("w", 46);
  await walk("a", 9);
  await page.mouse.down();
  await frames(120);
  await page.mouse.up();
  await walk("w", 36);
  await press("e");
  await stage(18);
  await press("p");
  await click("Save & Exit");
  await page.reload();
  await click("Continue");
  await frames(2);
  await expect(page.locator("#task")).toContainText("Needle Ford / Allied");
  await page.evaluate(() => {
    (window as any).fast = true;
  });
  const counts = async () =>
    JSON.parse((await page.locator("body>canvas").getAttribute("data-stats"))!);
  const samples = [];
  for (let i = 0; i < 20; i++) {
    await route(i % 2 ? "Travel to Blackstone" : "Return to Ironhaven");
    await route("Travel to Ashwood");
    samples.push(await counts());
  }
  console.log(
    "Renderer after round trips 1, 10, 20",
    samples[0],
    samples[9],
    samples[19],
  );
  expect(samples[19].geometries).toBeLessThanOrEqual(samples[1].geometries);
  expect(samples[19].textures).toBeLessThanOrEqual(samples[1].textures);
  await route("Return to Ironhaven");
  expect(await stored()).toMatchObject({
    version: 3,
    region: 0,
    stage: 18,
    fordOwned: true,
    tuned: true,
    elias: true,
    cabin: { x: 0 },
    fire: { x: 6 },
    wood: 0,
    stone: 0,
    food: 2,
  });
  expect(errors).toEqual([]);
});
test("real-time rendering and input without frame overrides", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.addInitScript(() => {
    localStorage.dominionOptions = JSON.stringify({
      quality: 0,
      sensitivity: 50,
      master: 40,
      music: 20,
      effects: 50,
      mute: false,
    });
  });
  await page.goto("/");
  await page.getByText("New Game", { exact: true }).click();
  await expect(page.locator("#film")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.locator("#task")).toContainText("A New Beginning", {
    timeout: 15000,
  });
  await page.keyboard.down("w");
  await expect(page.locator("#task")).not.toContainText("11 m", {
    timeout: 15000,
  });
  await page.keyboard.up("w");
  await page.keyboard.press("p");
  await expect(page.getByText("Paused", { exact: true })).toBeVisible();
  await page.getByText("Save Game", { exact: true }).click();
  expect(
    await page.evaluate(() => JSON.parse(localStorage.dominion).p.z),
  ).toBeLessThan(29);
  expect(errors).toEqual([]);
});

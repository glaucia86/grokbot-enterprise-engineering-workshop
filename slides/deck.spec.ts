import { expect, test } from "@playwright/test";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { root } from "../engineering/runtime";

const ids = [
  "start", "follow-along", "trust", "incident", "trust-pyramid", "procurement-hub", "boundaries",
  "live-demo", "reproduce", "hypothesis", "race", "runtime", "agent-loop", "verify-live", "run-harness",
  "review", "optional-extension", "your-path", "takeaways", "questions",
];
const fonts = [
  "geist-mono-latin-400-normal.woff2", "geist-mono-latin-500-normal.woff2", "geist-mono-latin-600-normal.woff2",
  "inter-latin-400-normal.woff2", "inter-latin-500-normal.woff2", "inter-latin-600-normal.woff2", "inter-latin-700-normal.woff2",
  "space-grotesk-latin-500-normal.woff2", "space-grotesk-latin-600-normal.woff2", "space-grotesk-latin-700-normal.woff2",
];

test("the published deck carries the talk track but not the private bot prompts", async ({ request }) => {
  const directory = join(root, "artifacts/slides");
  const files = (await readdir(directory, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(directory.length + 1).replaceAll("\\", "/"))
    .sort();
  expect(files).toEqual([
    "assets/bloub-default-cycle.gif", "assets/bloub-cycle-still.webp", "assets/bloub-license.txt", "assets/credits.txt",
    "assets/fonts/geist-mono-license.txt", "assets/fonts/inter-license.txt", "assets/fonts/space-grotesk-license.txt",
    ...fonts.map((font) => "assets/fonts/" + font),
    "assets/glaucia-lemos.jpg", "assets/procurement-hub-overspent.webp",
    "deck.css", "deck.js", "index.html", "reset.css", "reveal-license.txt", "reveal.css",
  ].sort());
  const html = await (await request.get("/workshop/")).text();
  expect(html.match(/<aside class="notes">/g)).toHaveLength(ids.length);
  expect(html.match(/ data-timing="\d+"/g)).toHaveLength(ids.length);
  expect(html).not.toMatch(/speaker:|slide:|ADR-0001|Remember your workshop role|Guia de palco/);
  expect((await request.get("/workshop/presenter-guide.md")).status()).toBe(404);
  expect((await request.get("/workshop/grokbot-profiles.md")).status()).toBe(404);
});

test("the deck renders with the self-hosted Space Grotesk, Inter and Geist Mono fonts", async ({ page }) => {
  await page.goto("/workshop/#/follow-along");
  await expect.poll(() => page.evaluate(async () => {
    await document.fonts.ready;
    return ["700 24px 'Space Grotesk'", "500 20px 'Inter'", "500 18px 'Geist Mono'"].every((font) => document.fonts.check(font));
  })).toBe(true);
  await expect(page.locator("#follow-along h2")).toHaveCSS("font-family", /Space Grotesk/);
  await expect(page.locator("#follow-along p.footnote")).toHaveCSS("font-family", /Inter/);
});

const cast = ["PH Lead", "PH Engineer", "PH Quality", "PH Security", "PH Platform"];

test("only the active cast follows the mouse and resets to its resting pose", async ({ page }) => {
  await page.goto("/workshop/#/start");
  const eyes = page.locator("#start .cast .avatar-gaze");
  await expect(eyes).toHaveCount(5);
  const offsets = () => eyes.evaluateAll((groups) => groups.map((group) => {
    const transform = getComputedStyle(group).transform;
    const { m41, m42 } = new DOMMatrixReadOnly(transform === "none" ? undefined : transform);
    return { x: m41, y: m42 };
  }));
  const neutral = cast.map(() => ({ x: 0, y: 0 }));
  const maskIds = await page.locator(".avatar mask").evaluateAll((masks) => masks.map((mask) => mask.id));
  expect(new Set(maskIds).size).toBe(maskIds.length);
  await expect.poll(offsets).toEqual(neutral);
  await page.mouse.move(3, 3);
  await expect.poll(async () => (await offsets()).every(({ x, y }) => x < -2 && y < -1)).toBe(true);
  for (const { x, y } of await offsets()) expect(Math.hypot(x, y)).toBeLessThanOrEqual(8.01);
  await expect(page.locator("#questions .avatar-gaze").first()).toHaveCSS("transform", "none");
  await page.mouse.move(1260, 700);
  await expect.poll(async () => (await offsets()).every(({ x, y }) => x > 2 && y > 1)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.locator(".reveal")).toHaveClass(/\boverview\b/);
  await expect.poll(offsets).toEqual(neutral);
  await page.keyboard.press("Escape");
  await page.mouse.move(3, 3);
  await expect.poll(offsets).not.toEqual(neutral);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect.poll(offsets).toEqual(neutral);
  await page.mouse.move(1260, 700);
  await expect.poll(offsets).not.toEqual(neutral);
  await page.keyboard.press("ArrowRight");
  await expect.poll(offsets).toEqual(neutral);
  await page.keyboard.press("ArrowLeft");
  await page.mouse.move(3, 3);
  await expect.poll(offsets).not.toEqual(neutral);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(1260, 700);
  await expect.poll(offsets).toEqual(neutral);
});

test("the illustrative GIF loads on request and stops on toggle or navigation", async ({ page }) => {
  const gifs: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith(".gif")) gifs.push(request.url());
  });
  await page.goto("/workshop/#/agent-loop");
  const image = page.locator("#agent-loop .expression img");
  const play = page.getByRole("button", { name: "Play avatar animation" });
  const stop = page.getByRole("button", { name: "Stop avatar animation" });
  await expect(image).toHaveAttribute("src", /\.webp$/);
  expect(gifs).toEqual([]);
  await play.press("Space");
  await expect(image).toHaveAttribute("src", /\.gif$/);
  await expect.poll(() => gifs.length).toBe(1);
  await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
  await expect(page.locator("#agent-loop .fragment.visible")).toHaveCount(0);
  await stop.press("Space");
  await expect(image).toHaveAttribute("src", /\.webp$/);
  await play.click();
  const next = page.getByRole("button", { name: "next slide" });
  await next.click();
  await expect(image).toHaveAttribute("src", /\.gif$/);
  await next.click();
  await expect(page.locator("#verify-live.present")).toBeVisible();
  await expect(image).toHaveAttribute("src", /\.webp$/);
  await page.getByRole("button", { name: "previous slide" }).click();
  await expect(play).toBeVisible();
  await play.click();
  await page.emulateMedia({ media: "print" });
  await expect(image).toHaveAttribute("src", /\.webp$/);
  await expect(play).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(play).toBeHidden();
});

test("the opening tells the room how to start before any repository or vote", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/workshop/#/start");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("From Issue to Verified Pull Request");
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(/#\/follow-along$/);
  const setup = page.locator("#follow-along.present");
  for (const text of ["starter.bundle", "guided.bundle", "manifest.json", "section 4", "fix/ph42-my-attempt", "Follow my screen"]) {
    await expect(setup).toContainText(text);
  }
  const order = await page.locator(".slides > section").evaluateAll((slides) => slides.map((slide) => ({
    id: slide.id,
    code: slide.querySelector("pre, .command, .source-panel") !== null,
  })));
  expect(order.findIndex(({ id }) => id === "follow-along")).toBeLessThan(order.findIndex(({ id }) => id === "trust"));
  expect(order.findIndex(({ code }) => code)).toBeGreaterThan(order.findIndex(({ id }) => id === "hypothesis"));
  await page.getByRole("button", { name: "next slide" }).click();
  await expect(page.locator("#trust.present h2")).toContainText("How many should succeed?");
});

test("no slide reveals the fix before the room hypothesis", async ({ page }) => {
  await page.goto("/workshop/#/start");
  const texts = await page.locator(".slides > section").evaluateAll((slides) => slides.map((slide) => ({
    id: slide.id,
    text: slide.textContent ?? "",
    alt: [...slide.querySelectorAll("img")].map((image) => image.alt).join(" "),
  })));
  const race = texts.findIndex(({ id }) => id === "race");
  expect(race).toBe(ids.indexOf("race"));
  for (const { id, text, alt } of texts.slice(0, race)) {
    expect(text + " " + alt, id).not.toMatch(/for update|for\("update"\)|\block|serializ/i);
  }
  const diagram = await (await page.request.get("/workshop/assets/architecture.svg")).text();
  expect(diagram).not.toMatch(/for update|\block/i);
});

test("keyboard, controls and the pyramid reveal the five layers in order", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/workshop/#/incident");
  await page.getByRole("button", { name: "next slide" }).click();
  const pyramid = page.locator("#trust-pyramid.present");
  await expect(pyramid).toBeVisible();
  await expect(pyramid.locator(".fragment.visible")).toHaveCount(0);
  const layers = [
    "Codebase & architecture",
    "Deterministic checks",
    "Runtime verification",
    "Formal verification",
    "Prose, skills & review",
  ];
  for (const layer of layers) {
    await page.keyboard.press("ArrowRight");
    await expect(pyramid.locator("svg .current-fragment")).toContainText(layer);
  }
  await expect(pyramid.locator(".fragment.visible")).toHaveCount(5);
  await page.keyboard.press("ArrowLeft");
  await expect(pyramid.locator(".fragment.visible")).toHaveCount(4);
  await expect(page.locator(".reveal")).toHaveClass(/\bnone\b/);
});

test("the live demo runway creates five bots and the badge tracks six stations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/workshop/#/live-demo");
  const runway = page.locator("#live-demo.present");
  await expect(runway.locator(".figure svg title")).toHaveText("The live demo, station by station");
  for (const station of ["Create the team", "Kickoff + RED", "Hypothesis", "Compare + patch", "Verify same SHA", "Evidence + PR"]) {
    await expect(runway.locator(".figure svg")).toContainText(station);
  }
  const bots = runway.locator(".roster .bot-create");
  await expect(bots.locator("figcaption")).toContainText(cast);
  await expect(runway.locator(".roster .when-created:visible")).toHaveCount(0);
  for (const [index, name] of cast.entries()) {
    await page.keyboard.press("ArrowRight");
    await expect(bots.nth(index)).toHaveClass(/\bvisible\b/);
    await expect(bots.nth(index).locator(".when-created")).toBeVisible();
    await expect(bots.nth(index)).toContainText(name);
  }
  for (const kind of ["historical", "expected", "live", "prepared", "exercise"]) {
    await expect(runway.locator(`.legend .provenance[data-kind="${kind}"]`)).toBeVisible();
  }

  const stations = new Map<string, string>([
    ["live-demo", "01/06 · Create the team"], ["reproduce", "02/06 · Kickoff and RED"],
    ["hypothesis", "03/06 · Room hypothesis"], ["race", "04/06 · Compare and patch"],
    ["runtime", "04/06 · Compare and patch"], ["agent-loop", "04/06 · Compare and patch"],
    ["verify-live", "05/06 · Independent verification"], ["run-harness", "06/06 · Evidence and draft PR"],
  ]);
  for (const id of ids) {
    const hud = page.locator(`#${id} .demo-hud`);
    const station = stations.get(id);
    if (station) await expect(hud).toHaveText("Live demo " + station);
    else await expect(hud).toHaveCount(0);
    await expect(page.locator(`#${id} .acts [aria-current="step"]`)).toHaveCount(1);
  }
  await expect(page.locator("#run-harness .demo-complete")).toContainText("Demo complete");
});

test("each piece of evidence names where it comes from", async ({ page }) => {
  await page.goto("/workshop/#/start");
  for (const [id, kind, text] of [
    ["incident", "prepared", "starter rehearsal"],
    ["reproduce", "historical", "rehearsal run"],
    ["verify-live", "expected", "confirm in the terminal"],
    ["review", "exercise", "mixed revisions"],
    ["optional-extension", "prepared", "6ba0bed"],
  ] as const) {
    const chip = page.locator(`#${id} > .stage > .provenance`);
    await expect(chip, id).toHaveAttribute("data-kind", kind);
    await expect(chip, id).toContainText(text, { ignoreCase: true });
  }
  await expect(page.locator("#reproduce .evidence-note")).toContainText("only the terminal run counts as live");
  await expect(page.locator("#reproduce .sha")).toHaveText("rehearsal · starter 5377971");
  await expect(page.locator("#incident img")).toHaveAttribute("alt", /over its allocation by \$4,000/);
  await expect(page.locator("#your-path")).toContainText("--slice starter");
  await expect(page.locator("#your-path")).toContainText("--slice solution");
  await expect(page.locator("#your-path")).toContainText("Push only to a review repository the organizer authorizes.");
});

test("vote timers count down on the slide and reset when the slide changes", async ({ page }) => {
  await page.clock.install();
  await page.goto("/workshop/#/hypothesis");
  const slide = page.locator("#hypothesis.present");
  const start = slide.getByRole("button", { name: "Start 90 s timer" });
  await expect(slide.locator(".countdown .ring")).toHaveText("1:30");
  await start.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#\/hypothesis$/);
  await expect(slide.getByRole("status")).toHaveText("Timer started: 90 seconds.");
  await expect(slide.getByRole("button", { name: "Reset timer" })).toBeVisible();
  await page.clock.runFor(30_000);
  await expect(slide.locator(".countdown .ring")).toHaveText("1:00");
  await page.clock.runFor(61_000);
  await expect(slide.locator(".countdown")).toHaveClass(/\bdone\b/);
  await expect(slide.getByRole("status")).toHaveText("Time is up.");
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(slide.locator(".countdown")).toHaveClass(/\bdone\b/);
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#reproduce.present")).toBeVisible();
  await expect(page.locator("#hypothesis .countdown .ring")).toHaveText("1:30");
  await expect(page.locator("#hypothesis .countdown")).not.toHaveClass(/\bdone\b/);
  for (const [id, seconds] of [["trust", 30], ["review", 30]] as const) {
    await expect(page.locator(`#${id} .countdown button`)).toHaveText(`Start ${seconds} s timer`);
  }
});

test("speaker notes match all slides, budget 60 minutes and open in Reveal speaker view", async ({ page }) => {
  await page.goto("/workshop/#/verify-live");
  await expect(page.locator("section.present")).toContainText("bun run ph42:reproduce");
  const slides = page.locator(".slides > section");
  await expect(slides).toHaveCount(ids.length);
  let minute = 11 * 60;
  for (const [index, id] of ids.entries()) {
    const slide = slides.nth(index);
    await expect(slide).toHaveAttribute("id", id);
    const notes = slide.locator(".notes");
    await expect(notes.locator("h4")).toHaveText(["Hands-on · Passo a passo", "Say it · Fale (leia em voz alta)", "✂️ If you are late · Se atrasar"]);
    const english = await notes.locator('p[lang="en"]').allTextContents();
    const portuguese = await notes.locator('p[lang="pt-BR"]').allTextContents();
    expect(english.length, id).toBeGreaterThanOrEqual(5);
    expect(portuguese.length, id).toBe(english.length);
    for (const cue of ["✅", "⚠️"]) {
      expect(english.some((line) => line.includes(cue)), id).toBe(true);
      expect(portuguese.some((line) => line.includes(cue)), id).toBe(true);
    }
    const header = await notes.locator("h3").innerText();
    const time = /^(\d\d):(\d\d)–(\d\d):(\d\d) BRT · (\d+) min · slide (\d+)\/(\d+) · block .+ · (\d+) clicks?$/.exec(header);
    if (!time) throw new Error("Missing stage timing for " + id);
    expect(Number(time[1]) * 60 + Number(time[2]), id).toBe(minute);
    minute += Number(time[5]);
    expect(Number(time[3]) * 60 + Number(time[4]), id).toBe(minute);
    expect(Number(time[6]), id).toBe(index + 1);
    expect(Number(time[7]), id).toBe(ids.length);
    await expect(slide).toHaveAttribute("data-timing", String(Number(time[5]) * 60));
    await expect(slide.locator(".fragment")).toHaveCount(Number(time[8]));
  }
  expect(minute).toBe(12 * 60);
  await expect(page.locator("#trust .notes")).toContainText("How many should succeed?");
  const vote = page.locator('#trust .notes p[lang="en"]').filter({ hasText: "Let’s start with a vote" });
  await expect(vote).toHaveCount(1);
  await expect(vote).not.toContainText(/pull request|\bPR\b/);
  await expect(page.locator("#follow-along .notes")).toContainText("your assigned bundle and its matching manifest");
  await expect(page.locator("#review .notes")).toContainText("I would hold");
  await expect(page.locator("#reproduce .notes")).toContainText("historical capture from revision 5377971");
  for (const [id, role] of [
    ["procurement-hub", cast[0]], ["runtime", cast[1]],
  ]) {
    await expect(page.locator(`#${id} .face figcaption`)).toHaveText(role);
  }
  await expect(page.locator("#verify-live .face figcaption")).toHaveText([cast[2], cast[3]]);
  await expect(page.locator("#review .presenter")).toContainText("Human Reviewer");
  await expect(page.locator("section.present .notes")).toBeHidden();

  const popup = page.waitForEvent("popup");
  await page.keyboard.press("s");
  const notes = await popup;
  const text = notes.locator(".speaker-controls-notes");
  await expect(text).toContainText("Now we exercise the corrected API");
  await expect(text).toContainText("Agora exercitamos a API");
  await expect(text).toContainText("11:35–11:42 BRT");
  await expect(text).toContainText("If you are late");
  await expect(notes.locator(".pacing-title")).toBeVisible();
  await expect(notes.locator(".pacing")).toContainText(/00:4[12]:\d\d/);
});

test("the room sees the race, the lock, the receipts and the vote answer on cue", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [id, cues] of [
    ["race", ["READ $10,000", "POST $7,000", "$14,000 committed"]],
    ["runtime", ["LOCK + READ", "READ $3,000", "409 NO BUDGET"]],
    ["verify-live", ["200 · APPROVED", "409 · NO BUDGET", "403 · FORBIDDEN"]],
    ["run-harness", ["Scope", "Hypothesis", "Run + commit", "Same SHA", "Evidence", "Decide"]],
    ["review", ["re-run security on candidate 6ba0bed"]],
  ] as const) {
    await page.goto("/workshop/#/" + id);
    const slide = page.locator("#" + id + ".present");
    for (const cue of cues) {
      const fragment = slide.locator(".fragment").filter({ hasText: cue }).first();
      await expect(fragment).not.toHaveClass(/\bvisible\b/);
      await page.keyboard.press("ArrowRight");
      await expect(fragment).toHaveClass(/\bvisible\b/);
    }
    await page.keyboard.press("ArrowLeft");
    await expect(slide.locator(".fragment").last()).not.toHaveClass(/\bvisible\b/);
  }
});

test("diagrams are inlined as accessible figures with namespaced ids", async ({ page }) => {
  await page.goto("/workshop/#/start");
  const figures = page.locator(".figure svg[role=img]");
  await expect(figures).toHaveCount(10);
  const ids = await page.locator(".figure svg [id]").evaluateAll((nodes) => nodes.map((node) => node.id));
  expect(new Set(ids).size).toBe(ids.length);
  for (const figure of await figures.all()) {
    const label = await figure.getAttribute("aria-labelledby");
    for (const id of label!.split(" ")) await expect(page.locator("#" + id)).not.toBeEmpty();
  }
});

for (const [name, viewport] of [
  ["stage", { width: 1440, height: 810 }],
  ["phone", { width: 390, height: 844 }],
] as const) {
  test.describe(name, () => {
    test.use({ viewport, hasTouch: name === "phone" });

    test("every direct link fits and loads local resources", async ({ page }, testInfo) => {
      test.setTimeout(90_000);
      await page.emulateMedia({ reducedMotion: "reduce" });
      const failures: string[] = [];
      page.on("pageerror", (error) => failures.push(error.message));
      page.on("response", (response) => {
        if (response.status() >= 400) failures.push(response.url());
      });
      const complete = new Map([["trust-pyramid", 4], ["live-demo", 4], ["race", 2], ["runtime", 2], ["verify-live", 2], ["run-harness", 5]]);
      for (const id of ids) {
        const hash = complete.has(id) ? `${id}/${complete.get(id)}` : id;
        await page.goto("/workshop/#/" + hash);
        const slide = page.locator("#" + id + ".present");
        await expect(slide).toBeVisible();
        await expect(slide).toHaveCSS("opacity", "1");
        const content = slide.locator(".stage");
        for (const image of await content.locator("img").all()) {
          await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
        }
        for (const part of [content, slide.locator(".demo-hud"), slide.locator(".acts")]) {
          if (!(await part.isVisible())) continue;
          const rect = await part.boundingBox();
          expect(rect, id).not.toBeNull();
          expect(rect!.x, id).toBeGreaterThanOrEqual(0);
          expect(rect!.x + rect!.width, id).toBeLessThanOrEqual(viewport.width + 1);
          expect(rect!.y + rect!.height, id).toBeLessThanOrEqual(viewport.height + 1);
        }
        const hud = (await slide.locator(".demo-hud").count()) ? await slide.locator(".demo-hud").boundingBox() : null;
        const top = await content.locator(":scope > *").first().boundingBox();
        if (hud && top) expect(hud.y + hud.height, id).toBeLessThanOrEqual(top.y + 1);
        await page.screenshot({ path: testInfo.outputPath(id + ".png"), animations: "disabled" });
      }
      await expect(page.locator("#questions .cast figcaption")).toHaveText(cast);
      const back = page.getByRole("link", { name: "Back to the first slide" });
      if (name === "phone") await back.tap();
      else await back.click();
      await expect(page.locator("#start.present .cast figcaption")).toHaveText(cast);
      if (name === "phone") {
        await page.emulateMedia({ reducedMotion: "no-preference" });
        await page.mouse.move(10, 10);
        await expect(page.locator("#start .avatar-gaze").first()).toHaveCSS("transform", "none");
        await page.goto("/workshop/#/agent-loop");
        await expect(page.getByRole("button", { name: "Play avatar animation" })).toBeVisible();
      }
      expect(failures).toEqual([]);
    });
  });
}

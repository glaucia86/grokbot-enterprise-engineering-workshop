import assert from "node:assert/strict";
import { copyFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { chromium } from "@playwright/test";
import { root } from "./runtime";

const basePath = "/procurement-hub-lab/";
const pages = ["pt-br", "es", "en"];
const output = join(root, "artifacts/lab-site");
const staticFiles = ["index.html", "lab.css", ...pages.map((locale) => `${locale}/index.html`)];
for (const file of staticFiles) {
  const destination = join(output, file);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(join(root, "site", file), destination);
}
await copyFile(join(root, "docs/media/procurement-hub.webp"), join(output, "dashboard.webp"));
const build = await Bun.build({
  entrypoints: [join(root, "site/copy.ts")],
  outdir: output,
  target: "browser",
});
assert(build.success, "Unable to bundle clipboard controls");

const files = [...staticFiles, "copy.js", "dashboard.webp"];
const builtFiles = [...new Bun.Glob("**/*").scanSync({ cwd: output, dot: true })]
  .map((file) => file.replaceAll("\\", "/"));
assert.deepEqual(builtFiles.sort(), [...files].sort());
const routes = Object.fromEntries(files.map((file) => [basePath + file.replace(/index\.html$/, ""), file]));

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const file = routes[new URL(request.url).pathname];
    return file ? new Response(Bun.file(join(output, file))) : new Response(null, { status: 404 });
  },
});

try {
  const browser = await chromium.launch({ executablePath: process.env.WORKSHOP_CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 800 } });
    const errors: string[] = [];
    page.on("response", (response) => {
      if (response.status() >= 400) errors.push(response.url());
    });
    const site = new URL(basePath, server.url);
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin: site.origin });
    const urls = Object.keys(routes).map((path) => new URL(path, site).href);
    const release = `https://github.com/glaucia86/grokbot-enterprise-engineering-workshop/releases/download/${process.env.LAB_RELEASE_TAG ?? "lab-v1.0.0"}/`;
    const commandSets: string[][] = [];

    for (const route of ["", ...pages.map((locale) => `${locale}/`)]) {
      assert.equal((await page.goto(new URL(route, site).href))?.status(), 200);
      assert.equal(await page.locator("h1").count(), 1);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Horizontal overflow at ${route}`);
      await page.keyboard.press("Tab");
      assert.equal(await page.locator(":focus").getAttribute("href"), "#main");
      await page.keyboard.press("Enter");
      assert.equal(new URL(page.url()).hash, "#main");

      for (const href of await page.locator("a[href]").evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href))) {
        const target = new URL(href);
        if (target.origin !== site.origin) continue;
        assert(urls.includes(target.href.split("#")[0]), `Broken site link: ${href}`);
        if (target.hash && target.pathname === new URL(page.url()).pathname) {
          assert(await page.evaluate((id) => document.getElementById(id) !== null, target.hash.slice(1)), `Missing anchor: ${href}`);
        }
      }
      if (!route) continue;

      assert.equal((await page.locator("html").getAttribute("lang"))?.toLowerCase(), route.slice(0, -1));
      assert.equal(await page.locator("main > section").count(), 5);
      assert.equal(await page.locator(`a[href="${release}starter.bundle"]`).count(), 1);
      assert.equal(await page.locator(`a[href="${release}manifest.json"]`).count(), 1);
      commandSets.push(await page.locator("pre code").allTextContents());
      const copyButton = page.locator(".copy-actions button").first();
      await copyButton.focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => Boolean(document.querySelector(".copy-actions [role=status]")?.textContent));
      const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
      assert.equal(clipboardText.replaceAll("\r\n", "\n"), commandSets.at(-1)?.[0].trim());
      assert(await page.locator("figure img").evaluate(async (element) => {
        const image = element as HTMLImageElement;
        await image.decode();
        return image.naturalWidth > 0;
      }));
      const hint = page.locator("details:has(#hint)");
      assert.equal(await hint.getAttribute("open"), null);
      await hint.locator("summary").focus();
      await page.keyboard.press("Enter");
      assert(await hint.evaluate((element) => (element as HTMLDetailsElement).open));
    }
    assert(commandSets[0].length > 0);
    assert.deepEqual(commandSets[1], commandSets[0]);
    assert.deepEqual(commandSets[2], commandSets[0]);
    assert.deepEqual(errors, []);
    console.log("Verified the Pages artifact, three guides, command parity, clipboard, images, keyboard navigation and mobile layout.");
  } finally {
    await browser.close();
  }
} finally {
  server.stop(true);
}

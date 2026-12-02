import { copyFile, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { root } from "../engineering/runtime";

const output = join(root, "artifacts", "slides");
const reveal = "node_modules/reveal.js";
const assets = {
  "deck.css": "slides/deck.css",
  "reset.css": reveal + "/dist/reset.css",
  "reveal.css": reveal + "/dist/reveal.css",
  "reveal-license.txt": reveal + "/LICENSE",
  "assets/procurement-hub-overspent.webp": "docs/media/procurement-hub-overspent.webp",
  "assets/glaucia-lemos.jpg": "docs/media/glaucia-lemos.jpg",
  "assets/bloub-default-cycle.gif": "slides/assets/bloub-default-cycle.gif",
  "assets/bloub-cycle-still.webp": "slides/assets/bloub-cycle-still.webp",
  "assets/bloub-license.txt": "slides/assets/bloub-license.txt",
  "assets/credits.txt": "slides/assets/credits.txt",
  "assets/fonts/space-grotesk-license.txt": "node_modules/@fontsource/space-grotesk/LICENSE",
  "assets/fonts/inter-license.txt": "node_modules/@fontsource/inter/LICENSE",
  "assets/fonts/geist-mono-license.txt": "node_modules/@fontsource/geist-mono/LICENSE",
  ...Object.fromEntries([
    ...["500", "600", "700"].map((weight) => ["space-grotesk", weight + "-normal"]),
    ...["400", "500", "600", "700"].map((weight) => ["inter", weight + "-normal"]),
    ...["400", "500", "600"].map((weight) => ["geist-mono", weight + "-normal"]),
  ].map(([family, face]) => {
    const file = `${family}-latin-${face}.woff2`;
    return ["assets/fonts/" + file, `node_modules/@fontsource/${family}/files/${file}`];
  })),
};

async function renderDiagrams(html: string) {
  return (await Promise.all(html.split(/(<!-- diagram:[\w-]+ -->)/).map(async (part) => {
    const slug = /^<!-- diagram:([\w-]+) -->$/.exec(part)?.[1];
    if (!slug) return part;
    const svg = await Bun.file(join(root, "docs/diagrams/svg", slug + ".svg")).text();
    return svg.replace(/^<\?xml[^>]*>\s*/, "")
      .replace(/<g data-step="(\d+)">/g, (_match, step: string) => `<g class="fragment" data-fragment-index="${Number(step) - 1}">`);
  }))).join("");
}

const avatars = new Map(Object.entries({
  "engineering-lead": "bloub-squircle-attentif-rouge-anime.svg",
  "harness-engineer": "bloub-cercle-attentif-encre-anime.svg",
  "typescript-fde": "bloub-hexagone-attentif-bleu-anime.svg",
  "qa-engineer": "bloub-goutte-attentif-rose-anime.svg",
  "devops-engineer": "bloub-triangle-attentif-violet-anime.svg",
}));

async function renderAvatars(html: string) {
  const sources = new Map(await Promise.all([...avatars].map(async ([role, file]) =>
    [role, await Bun.file(join(root, "slides/assets", file)).text()] as const,
  )));
  let instance = 0;
  return html.replace(/<!-- avatar:([\w-]+) -->/g, (_marker, role: string) => {
    const svg = sources.get(role);
    const mask = svg?.match(/<mask id="([\w-]+)"/)?.[1];
    const eyes = svg?.match(/<path\b[^>]* class="oeil0"[^>]*\/>\s*<path\b[^>]* class="oeil1"[^>]*\/>/)?.[0];
    const poses = [...(svg?.matchAll(/@keyframes oeil[01]\{0%\{transform:(matrix\([^)]+\))/g) ?? [])];
    if (!svg || !mask || !eyes || poses.length !== 2) throw new Error("Invalid avatar export for " + role);

    // Use each export's first pose so only the isolated eye group responds to the pointer.
    const gaze = eyes.replace(/class="oeil([01])"/g, (_class, index: string) =>
      `transform="${poses[Number(index)][1]}"`,
    );
    return svg.replace(/<svg[^>]*>/, '<svg class="avatar" width="120" height="120" viewBox="-125 -125 250 250" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">')
      .replace(/<style>.*?<\/style>/s, "")
      .replaceAll(mask, "avatar-mask-" + ++instance)
      .replace(eyes, '<g class="avatar-gaze">' + gaze + '</g>');
  });
}

async function renderDeck() {
  const source = await renderDiagrams(await renderAvatars(await Bun.file(join(root, "slides/index.html")).text()));
  const marker = /<!-- speaker:([\w-]+) -->/g;

  const guide = await Bun.file(join(root, "slides/presenter-guide.md")).text();
  const sections = guide.split(/^<!-- slide:([\w-]+) -->\r?$/m);
  const notes = new Map<string, { html: string; seconds: number }>();
  const timing = /^### (\d\d):(\d\d)–(\d\d):(\d\d) BRT · (\d+) min · slide \d+\/\d+ · block \d+ · [^·]+ · \d+ clicks?\r?$/m;
  for (let index = 1; index < sections.length; index += 2) {
    const id = sections[index];
    const body = sections[index + 1].trim();
    const header = timing.exec(body);
    const minutes = Number(header?.[5]);
    const span = header ? (Number(header[3]) * 60 + Number(header[4])) - (Number(header[1]) * 60 + Number(header[2])) : NaN;
    if (notes.has(id) || !header || span !== minutes) throw new Error("Invalid speaker notes header for " + id);
    const html = Bun.markdown.html(body)
      .replaceAll("<p><strong>EN</strong>", '<p lang="en"><strong>EN</strong>')
      .replaceAll("<p><strong>PT-BR</strong>", '<p lang="pt-BR"><strong>PT-BR</strong>');
    notes.set(id, { html: '<aside class="notes">' + html + "</aside>", seconds: minutes * 60 });
  }
  const timed = source.replace(/<section id="([\w-]+)"/g, (match, id: string) => {
    const slide = notes.get(id);
    return slide ? `${match} data-timing="${slide.seconds}"` : match;
  });
  const page = timed.replace(marker, (_match, id: string) => {
    const slideNotes = notes.get(id);
    if (!slideNotes) throw new Error("Missing or repeated notes for " + id);
    notes.delete(id);
    return slideNotes.html;
  });
  if (notes.size) throw new Error("Unmatched notes: " + [...notes.keys()].join(", "));
  return page;
}

await rm(output, { recursive: true, force: true });
try {
  await mkdir(join(output, "assets", "fonts"), { recursive: true });
  const bundle = await Bun.build({
    entrypoints: [join(root, "slides/deck.ts")],
    target: "browser",
    format: "esm",
    outdir: output,
    minify: true,
  });
  if (!bundle.success) throw new AggregateError(bundle.logs, "Reveal.js build failed.");
  await Bun.write(join(output, "index.html"), await renderDeck());
  for (const [destination, source] of Object.entries(assets)) {
    await copyFile(join(root, source), join(output, destination));
  }
} catch (error) {
  await rm(output, { recursive: true, force: true });
  throw error;
}

console.log("Built the workshop deck under artifacts/slides/.");

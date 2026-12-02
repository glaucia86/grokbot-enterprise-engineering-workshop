import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { root } from "../../engineering/runtime";

type Theme = {
  paper: string; paper2: string; ink: string; muted: string; soft: string; rule: string; ruleSolid: string;
  accent: string; accentTint: string; link: string; node: string; store: string; input: string;
};

const lightBase: Theme = {
  paper: "#ffffff", paper2: "#f1f5f9", ink: "#090d16", muted: "#334155", soft: "#475569",
  rule: "rgba(9,13,22,0.12)", ruleSolid: "#cbd5e1", accent: "#1d4ed8", accentTint: "#eff6ff",
  link: "#1d4ed8", node: "#ffffff", store: "#f8fafc", input: "#f1f5f9",
};

const darkBase: Theme = {
  paper: "#07090f", paper2: "#0e1320", ink: "#f8fafc", muted: "#cbd5e1", soft: "#94a3b8",
  rule: "rgba(248,250,252,0.12)", ruleSolid: "#2c364d", accent: "#fbbf24", accentTint: "#231a0a",
  link: "#38bdf8", node: "#101624", store: "#141c2e", input: "#121929",
};

const withAccent = (base: Theme, accent: string, accentTint: string, link = base.link): Theme => ({
  ...base, accent, accentTint, link,
});

const lightBlue = lightBase;
const lightEmerald = withAccent(lightBase, "#047857", "#ecfdf5");
const lightAmber = withAccent(lightBase, "#b45309", "#fffbeb");
const lightCrimson = withAccent(lightBase, "#dc2626", "#fef2f2");

const darkAmber = darkBase;
const darkBlue = withAccent(darkBase, "#60a5fa", "#0f1d36");
const darkCrimson = withAccent(darkBase, "#f87171", "#231116");
const darkEmerald = withAccent(darkBase, "#34d399", "#0c211a");

const display = "'Space Grotesk', system-ui, sans-serif";
const sans = "'Inter', system-ui, sans-serif";
const mono = "'Geist Mono', ui-monospace, monospace";
const size = { name: 16, sub: 12, label: 12, tag: 10, callout: 14 };

type Kind = "focal" | "backend" | "store" | "input" | "optional" | "security";
type Point = [number, number];
type BoxOptions = { name: string; sub?: string; tag?: string; kind?: Kind; nameSize?: number };
type ArrowOptions = { tone?: "muted" | "accent" | "link"; dashed?: boolean; label?: string; labelAt?: Point; marker?: boolean };

const escape = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const round4 = (value: number) => Math.ceil(value / 4) * 4;
const monoWidth = (text: string, px: number, tracking = 0.06) => text.length * px * (0.62 + tracking);

class Diagram {
  private body: string[] = [];
  private open = 0;

  constructor(readonly slug: string, readonly theme: Theme, readonly width: number, readonly height: number) {}

  step(index: number, draw: () => void) {
    this.body.push(`<g data-step="${index}">`);
    this.open++;
    draw();
    this.body.push("</g>");
    this.open--;
  }

  zone(x: number, y: number, w: number, h: number, label: string) {
    const t = this.theme;
    this.body.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${t.paper2}" stroke="${t.ruleSolid}" stroke-width="1" stroke-dasharray="4,4"/>`);
    this.body.push(`<text x="${x + 16}" y="${y + 24}" fill="${t.soft}" font-size="${size.tag}" font-family="${mono}" font-weight="600" letter-spacing="0.16em">${escape(label.toUpperCase())}</text>`);
  }

  box(x: number, y: number, w: number, h: number, options: BoxOptions) {
    const t = this.theme;
    const kind = options.kind ?? "backend";
    const fill = { focal: t.accentTint, backend: t.node, store: t.store, input: t.input, optional: t.paper, security: t.paper }[kind];
    const stroke = { focal: t.accent, backend: t.ruleSolid, store: t.soft, input: t.ruleSolid, optional: t.ruleSolid, security: t.accent }[kind];
    const dash = kind === "optional" || kind === "security" ? ` stroke-dasharray="4,3"` : "";
    const strokeWidth = kind === "focal" ? 1.8 : 1.1;
    this.body.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${t.paper}"/>`);
    this.body.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${dash}/>`);
    const nameSize = options.nameSize ?? size.name;
    const lines = (options.tag ? 1 : 0) + 1 + (options.sub ? 1 : 0);
    let cursor = y + h / 2 - (lines - 1) * 10 + 5;
    if (options.tag) {
      this.body.push(`<text x="${x + w / 2}" y="${cursor - 4}" fill="${kind === "focal" ? t.accent : t.soft}" font-size="${size.tag}" font-family="${mono}" font-weight="600" text-anchor="middle" letter-spacing="0.16em">${escape(options.tag.toUpperCase())}</text>`);
      cursor += 20;
    }
    this.body.push(`<text x="${x + w / 2}" y="${cursor}" fill="${t.ink}" font-size="${nameSize}" font-weight="600" font-family="${display}" text-anchor="middle">${escape(options.name)}</text>`);
    if (options.sub) {
      this.body.push(`<text x="${x + w / 2}" y="${cursor + 20}" fill="${kind === "focal" ? t.accent : t.muted}" font-size="${size.sub}" font-family="${mono}" text-anchor="middle">${escape(options.sub)}</text>`);
    }
  }

  path(points: Point[], options: ArrowOptions = {}) {
    const t = this.theme;
    const tone = options.tone ?? "muted";
    const color = { muted: t.muted, accent: t.accent, link: t.link }[tone];
    const marker = options.marker === false ? "" : ` marker-end="url(#${this.slug}-arrow-${tone})"`;
    const dash = options.dashed ? ` stroke-dasharray="5,4"` : "";
    const width = tone === "accent" ? 1.8 : 1.3;
    this.body.push(`<path d="${elbow(points)}" fill="none" stroke="${color}" stroke-width="${width}"${dash}${marker}/>`);
    if (options.label) this.label(options.label, options.labelAt ?? midpoint(points), color);
  }

  label(text: string, [cx, cy]: Point, color: string) {
    const upper = text.toUpperCase();
    const w = round4(monoWidth(upper, size.label) + 16);
    const h = 20;
    this.body.push(`<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="3" fill="${this.theme.paper}"/>`);
    this.body.push(`<text x="${cx}" y="${cy + 4}" fill="${color}" font-size="${size.label}" font-family="${mono}" font-weight="500" text-anchor="middle" letter-spacing="0.06em">${escape(upper)}</text>`);
  }

  text(x: number, y: number, value: string, options: { font?: "display" | "sans" | "mono"; px?: number; weight?: number; color?: string; anchor?: "start" | "middle" | "end"; tracking?: string } = {}) {
    const family = { display, sans, mono }[options.font ?? "display"];
    const attrs = [
      `x="${x}"`, `y="${y}"`, `fill="${options.color ?? this.theme.ink}"`, `font-size="${options.px ?? size.name}"`,
      `font-family="${family}"`, options.weight ? `font-weight="${options.weight}"` : "",
      options.anchor ? `text-anchor="${options.anchor}"` : "", options.tracking ? `letter-spacing="${options.tracking}"` : "",
    ].filter(Boolean).join(" ");
    this.body.push(`<text ${attrs}>${escape(value)}</text>`);
  }

  callout(x: number, y: number, value: string) {
    this.text(x, y, value, { font: "sans", px: size.callout, weight: 500, color: this.theme.soft });
  }

  raw(markup: string) {
    this.body.push(markup);
  }

  render(title: string, description: string, eyebrow: string) {
    if (this.open) throw new Error("Unclosed step in " + this.slug);
    const t = this.theme;
    const markers = (["muted", "accent", "link"] as const).map((tone) => {
      const color = { muted: t.muted, accent: t.accent, link: t.link }[tone];
      return `<marker id="${this.slug}-arrow-${tone}" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${color}"/></marker>`;
    }).join("");
    const svg = [
      `<svg viewBox="0 0 ${this.width} ${this.height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${this.slug}-title ${this.slug}-desc">`,
      `<title id="${this.slug}-title">${escape(title)}</title>`,
      `<desc id="${this.slug}-desc">${escape(description)}</desc>`,
      `<defs>${markers}</defs>`,
      `<rect width="100%" height="100%" fill="${t.paper}"/>`,
      ...this.body,
      "</svg>",
    ].join("\n");
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escape(title)}</title>
<style>
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
:root { --color-paper: ${t.paper}; --color-ink: ${t.ink}; --color-muted: ${t.muted}; --font-display: ${display}; --font-sans: ${sans}; --font-mono: ${mono}; }
body { font-family: var(--font-sans); background: var(--color-paper); color: var(--color-ink); min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 3rem 2rem; }
.frame { max-width: ${this.width}px; width: 100%; }
.diagram-container { width: 100%; overflow-x: auto; }
.eyebrow { font-family: var(--font-mono); font-size: 0.66rem; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--color-muted); margin-bottom: 0.5rem; }
h1 { font-family: var(--font-display); font-size: clamp(1.5rem, 2.4vw + 0.75rem, 2rem); font-weight: 700; letter-spacing: -0.03em; line-height: 1.1; margin-bottom: 1.5rem; }
svg { width: 100%; min-width: ${this.width}px; display: block; }
@media print { .diagram-container { overflow-x: visible; } svg { min-width: 0; } }
</style>
</head>
<body>
<div class="frame">
<p class="eyebrow">${escape(eyebrow)} · Procurement Hub PH-42</p>
<h1>${escape(title)}</h1>
<div class="diagram-container">
${svg}
</div>
</div>
</body>
</html>
`;
  }
}

function elbow(points: Point[]) {
  if (points.length < 3) return `M ${points.map((p) => p.join(" ")).join(" L ")}`;
  const radius = 8;
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let index = 1; index < points.length - 1; index++) {
    const [px, py] = points[index - 1];
    const [cx, cy] = points[index];
    const [nx, ny] = points[index + 1];
    const inX = Math.sign(cx - px), inY = Math.sign(cy - py), outX = Math.sign(nx - cx), outY = Math.sign(ny - cy);
    d += ` L ${cx - inX * radius} ${cy - inY * radius} Q ${cx} ${cy} ${cx + outX * radius} ${cy + outY * radius}`;
  }
  const last = points[points.length - 1];
  return d + ` L ${last[0]} ${last[1]}`;
}

function midpoint(points: Point[]): Point {
  let best = 0, at: Point = points[0];
  for (let index = 1; index < points.length; index++) {
    const [ax, ay] = points[index - 1], [bx, by] = points[index];
    const length = Math.abs(bx - ax) + Math.abs(by - ay);
    if (length > best && ay === by) {
      best = length;
      at = [(ax + bx) / 2, ay - 18];
    }
  }
  return at;
}

function systemMap(slug: string, theme: Theme) {
  const d = new Diagram(slug, theme, 1200, 344);
  d.zone(324, 56, 548, 208, "Server trust boundary");
  d.path([[236, 160], [344, 160]], { label: "decision" });
  d.path([[540, 160], [652, 160]], { label: "session" });
  d.path([[848, 160], [964, 160]], { tone: "accent", label: "one write" });
  d.box(40, 120, 196, 80, { name: "Approver", sub: "browser · HTTPS", kind: "input", tag: "user" });
  d.box(344, 120, 196, 80, { name: "Next.js route", sub: "Zod + session", tag: "web" });
  d.box(652, 120, 196, 80, { name: "Domain rules", sub: "integer cents", tag: "app" });
  d.box(964, 120, 196, 80, { name: "PostgreSQL 18", sub: "budget + audit", kind: "focal", tag: "store" });
  d.callout(344, 312, "Who you are and how much you may approve come from the server, never from the request body.");
  return d.render("Where the money is written", "Architecture of an approval: the browser posts a decision, the Next.js route resolves the session, domain rules evaluate it in integer cents and PostgreSQL stores the budget and audit records.", "Architecture");
}

function approvalStates(slug: string, theme: Theme) {
  const d = new Diagram(slug, theme, 1200, 336);
  d.raw(`<circle cx="76" cy="160" r="10" fill="${theme.ink}"/>`);
  d.path([[88, 160], [200, 160]], { label: "submit" });
  d.path([[400, 148], [460, 148], [460, 80], [640, 80]], { label: "approve · 200", labelAt: [550, 62] });
  d.path([[400, 172], [460, 172], [460, 240], [640, 240]], { label: "reject · 200", labelAt: [550, 222] });
  d.path([[264, 200], [264, 264], [336, 264], [336, 200]], { tone: "accent", label: "409 budget", labelAt: [300, 288] });
  d.box(200, 120, 200, 80, { name: "PENDING", sub: "awaiting decision", tag: "state" });
  d.box(640, 40, 240, 80, { name: "APPROVED", sub: "commitment posted", tag: "final" });
  d.box(640, 200, 240, 80, { name: "REJECTED", sub: "no commitment", tag: "final" });
  d.callout(640, 320, "A refused approval is not a rejection: the request simply stays pending.");
  return d.render("What a decision may do to a request", "State machine of a purchase request: submitted requests are pending, an approval or rejection ends them, and an approval refused for budget returns 409 and leaves the request pending.", "State machine");
}

function botTeam(slug: string, theme: Theme) {
  const d = new Diagram(slug, theme, 1280, 560);
  const lanes = ["Glau · human", "PH Lead", "PH Engineer", "Quality + Security", "PH Platform"];
  lanes.forEach((lane, index) => {
    const y = 40 + index * 88;
    d.raw(`<line x1="40" y1="${y}" x2="1240" y2="${y}" stroke="${theme.ruleSolid}" stroke-width="1"/>`);
    if (index === lanes.length - 1) d.raw(`<line x1="40" y1="${y + 88}" x2="1240" y2="${y + 88}" stroke="${theme.ruleSolid}" stroke-width="1"/>`);
    d.text(56, y + 50, lane, { font: "display", weight: 600, px: 14 });
  });
  const steps: [number, number, string, string, Kind?][] = [
    [1, 264, "Scope", "acceptance checks"],
    [2, 432, "Hypothesis", "smallest diff"],
    [0, 600, "Run + commit", "candidate SHA"],
    [3, 768, "Same SHA", "ledger · authority"],
    [4, 936, "Evidence", "local draft PR"],
    [0, 1104, "Decide", "human merge", "focal"],
  ];
  const boxY = (lane: number) => 52 + lane * 88;
  steps.forEach(([lane, x, name, sub, kind], index) => {
    d.step(index + 1, () => {
      if (index > 0) {
        const [prevLane, prevX] = steps[index - 1];
        const from: Point = [prevX + 136, boxY(prevLane) + 32];
        const to: Point = [x, boxY(lane) + 32];
        const turn = prevX + 152;
        d.path(from[1] === to[1] ? [from, to] : [from, [turn, from[1]], [turn, to[1]], to], { tone: kind === "focal" ? "accent" : "muted" });
      }
      d.box(x, boxY(lane), 136, 64, { name, sub, kind, nameSize: 16 });
    });
  });
  d.callout(264, 516, "A finding goes back to PH Engineer with its commit; a new commit means Quality and Security review again.");
  return d.render("Who did what in the live demo", "Swimlane of the PH-42 demo: PH Lead scopes, PH Engineer proposes a hypothesis and diff, Glau runs and commits it, Quality and Security verify the same commit, PH Platform assembles evidence and Glau decides.", "Swimlane");
}

function yourPath(slug: string, theme: Theme) {
  const d = new Diagram(slug, theme, 1280, 264);
  const stages: [string, string, string][] = [
    ["Baseline", "verify:all --slice starter", "expects PH-42 to fail"],
    ["Your fix", "git commit", "on fix/ph42-my-attempt"],
    ["Candidate", "verify:all --slice solution", "checks your commit"],
    ["Review", "pull_request_template.md", "local draft PR"],
  ];
  stages.forEach(([name, command, note], index) => {
    const x = 40 + index * 304;
    if (index) d.path([[x - 40, 112], [x, 112]]);
    d.box(x, 64, 264, 96, { name, sub: command, tag: String(index + 1).padStart(2, "0"), kind: index === 2 ? "focal" : "backend" });
    d.text(x + 132, 192, note, { font: "mono", px: 12, color: theme.muted, anchor: "middle" });
  });
  d.callout(40, 240, "Push only to a review repository the organizer authorizes.");
  return d.render("Verify your own fix the same way", "Four steps for participants: run the starter profile, commit your fix, run the solution profile on your commit, and draft the pull request locally.", "Steps");
}

function sequence(slug: string, locked: boolean) {
  const theme = locked ? darkEmerald : darkCrimson;
  const d = new Diagram(slug, theme, 1200, 528);
  const lanes = { a: 204, db: 600, b: 996 };
  for (const x of Object.values(lanes)) d.raw(`<line x1="${x}" y1="104" x2="${x}" y2="408" stroke="${theme.ruleSolid}" stroke-width="1" stroke-dasharray="3,3"/>`);
  d.box(88, 40, 232, 64, { name: "Transaction A", sub: "request A · $7,000", kind: "input" });
  d.box(484, 40, 232, 64, { name: "Cost center row", sub: "Engineering · $10,000", kind: "store" });
  d.box(880, 40, 232, 64, { name: "Transaction B", sub: "request B · $7,000", kind: "input" });
  const message = (from: number, to: number, y: number, label: string, options: ArrowOptions = {}) =>
    d.path([[from, y], [to + (to > from ? -4 : 4), y]], { label, labelAt: [(from + to) / 2, y - 18], ...options });
  if (!locked) {
    d.step(1, () => {
      message(lanes.a, lanes.db, 168, "read $10,000");
      message(lanes.b, lanes.db, 200, "read $10,000");
    });
    d.step(2, () => {
      message(lanes.a, lanes.db, 264, "post $7,000");
      message(lanes.b, lanes.db, 296, "post $7,000", { tone: "accent" });
    });
    d.step(3, () => {
      message(lanes.db, lanes.a, 360, "200 approved", { dashed: true });
      message(lanes.db, lanes.b, 392, "200 approved", { dashed: true });
      d.box(452, 424, 296, 72, { name: "$14,000 committed", sub: "available −$4,000", kind: "focal" });
    });
    return d.render("Two reads of the same $10,000", "Sequence of the starter path: both transactions read the Engineering budget at $10,000 before either writes, both post $7,000, both return 200, and the cost center ends $4,000 over budget.", "Sequence");
  }
  d.step(1, () => {
    message(lanes.a, lanes.db, 168, "lock + read", { tone: "accent" });
    message(lanes.b, lanes.db, 200, "wait", { dashed: true });
  });
  d.step(2, () => {
    message(lanes.a, lanes.db, 264, "post $7,000");
    message(lanes.b, lanes.db, 296, "read $3,000");
  });
  d.step(3, () => {
    message(lanes.db, lanes.a, 360, "200 approved", { dashed: true });
    message(lanes.db, lanes.b, 392, "409 no budget", { dashed: true });
    d.box(452, 424, 296, 72, { name: "$7,000 committed", sub: "available $3,000", kind: "focal" });
  });
  return d.render("One row, one decision at a time", "Sequence of the reference design: transaction A locks and reads the Engineering row while B waits, A posts $7,000, B then reads $3,000, A returns 200 and B returns 409 and stays pending.", "Sequence");
}

const diagrams: Record<string, () => string> = {
  "system-map": () => systemMap("system-map", lightBlue),
  "system-map-dark": () => systemMap("system-map-dark", darkBlue),

  "approval-states": () => approvalStates("approval-states", lightCrimson),
  "approval-states-dark": () => approvalStates("approval-states-dark", darkAmber),

  "bot-team": () => botTeam("bot-team", lightEmerald),
  "bot-team-dark": () => botTeam("bot-team-dark", darkEmerald),

  "your-path": () => yourPath("your-path", lightEmerald),
  "your-path-dark": () => yourPath("your-path-dark", darkEmerald),

  "race-starter": () => sequence("race-starter", false),
  "race-locked": () => sequence("race-locked", true),

  "data-model": () => {
    const t = lightBlue;
    const d = new Diagram("data-model", t, 1280, 448);
    const entity = (x: number, y: number, w: number, name: string, fields: string[], focal = false) => {
      const h = 40 + fields.length * 28;
      d.raw(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${focal ? t.accentTint : t.node}" stroke="${focal ? t.accent : t.ruleSolid}" stroke-width="${focal ? 1.8 : 1.1}"/>`);
      d.raw(`<line x1="${x}" y1="${y + 36}" x2="${x + w}" y2="${y + 36}" stroke="${t.ruleSolid}" stroke-width="1"/>`);
      d.text(x + 16, y + 24, name, { font: "display", weight: 600, px: 14 });
      fields.forEach((field, index) => d.text(x + 16, y + 60 + index * 28, field, { font: "mono", px: 12, color: t.muted }));
    };
    d.path([[264, 96], [344, 96]], { label: "1 : n" });
    d.path([[624, 96], [704, 96]], { label: "1 : n" });
    d.path([[484, 192], [484, 268]], { label: "1 : n", labelAt: [532, 230] });
    d.path([[852, 192], [852, 268]], { label: "1 : n", labelAt: [900, 230] });
    d.path([[760, 192], [760, 232], [656, 232], [656, 268]], { label: "0..1", labelAt: [708, 214] });
    entity(40, 48, 224, "tenants", ["id", "name"]);
    entity(344, 48, 280, "cost_centers", ["tenant_id", "allocated_minor", "committed_minor", "updated_at"], true);
    entity(704, 48, 296, "purchase_requests", ["cost_center_id", "amount_minor", "status", "requester_id"]);
    entity(344, 268, 340, "financial_commitments", ["request_id", "cost_center_id", "amount_minor"]);
    entity(760, 268, 296, "audit_events", ["request_id", "actor_id", "event_type"]);
    return d.render("The records an approval touches", "Data model: a tenant owns cost centers, a cost center funds purchase requests, an approved request has at most one financial commitment, and every decision appends audit events.", "Data model");
  },

  "evidence-lifecycle": () => {
    const d = new Diagram("evidence-lifecycle", lightEmerald, 1280, 248);
    const stages = [["Launch", "isolated ports"], ["Doctor", "health + seed"], ["Drive", "real HTTP + DB"], ["Evidence", "manifest + SHA"], ["Cleanup", "evidence kept"]];
    stages.forEach(([name, sub], index) => {
      const x = 40 + index * 248;
      if (index) d.path([[x - 48, 104], [x, 104]]);
      d.box(x, 64, 200, 80, { name, sub, tag: String(index + 1).padStart(2, "0"), kind: index === 3 ? "focal" : "backend" });
    });
    d.callout(40, 200, "Every run is bound to one clean commit, and its evidence outlives the disposable database.");
    return d.render("How a verification run leaves evidence", "Five stages of bun run verify:all: launch isolated resources, check health, drive real HTTP and PostgreSQL, write a manifest bound to the commit, then clean up while keeping the evidence.", "Steps");
  },

  "trust-pyramid": () => {
    const t = darkBlue;
    const d = new Diagram("trust-pyramid", t, 1200, 432);
    const layers = [
      ["Codebase & architecture", "types · modules · MoneyMinor"],
      ["Deterministic checks", "ESLint · DB constraints · Vitest"],
      ["Runtime verification", "real Next.js · PostgreSQL · Chromium"],
      ["Formal verification", "TLA+ / TLC bounded model"],
      ["Prose, skills & review", "AGENTS.md · Feature Maps · humans"],
    ];
    layers.forEach(([name, sub], index) => {
      d.step(index + 1, () => {
        const y = 336 - index * 72;
        const half = 304 - index * 48;
        const top = half - 48;
        const cx = 340;
        const focal = index === 2;
        const fill = focal ? t.accentTint : index % 2 ? t.paper2 : t.node;
        const points = `${cx - half},${y + 64} ${cx + half},${y + 64} ${cx + top},${y} ${cx - top},${y}`;
        d.raw(`<polygon points="${points}" fill="${fill}" stroke="${focal ? t.accent : t.ruleSolid}" stroke-width="${focal ? 1.8 : 1.1}"/>`);
        d.text(cx, y + 38, name, { font: "display", weight: 600, px: 16, anchor: "middle", color: focal ? t.accent : t.ink });
        d.raw(`<line x1="${cx + half + 16}" y1="${y + 32}" x2="720" y2="${y + 32}" stroke="${focal ? t.accent : t.ruleSolid}" stroke-width="1" stroke-dasharray="2,3"/>`);
        d.text(736, y + 36, sub, { font: "mono", px: 12, color: focal ? t.accent : t.muted });
      });
    });
    return d.render("Where trust in an agent’s change comes from", "Five-layer pyramid: codebase and architecture at the base, then deterministic checks, runtime verification, formal verification, and prose, skills and human review at the top.", "Pyramid");
  },

  "demo-timeline": () => {
    const t = darkAmber;
    const d = new Diagram("demo-timeline", t, 1200, 288);
    const start = 11 * 60 + 11, perMinute = 30, x0 = 40;
    const xAt = (hhmm: string) => x0 + (Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3)) - start) * perMinute;
    const stations: [string, string, string][] = [
      ["11:11", "11:19", "Create the team"], ["11:19", "11:23", "Kickoff + RED"], ["11:23", "11:26", "Hypothesis"],
      ["11:26", "11:35", "Compare + patch"], ["11:35", "11:42", "Verify same SHA"], ["11:42", "11:45", "Evidence + PR"],
    ];
    stations.forEach(([from, to, name], index) => {
      const x = xAt(from), w = xAt(to) - x - 4;
      d.raw(`<rect x="${x}" y="72" width="${w}" height="48" rx="4" fill="${index === 2 ? t.accentTint : t.node}" stroke="${index === 2 ? t.accent : t.ruleSolid}" stroke-width="${index === 2 ? 1.8 : 1.1}"/>`);
      d.text(x + 12, 102, String(index + 1).padStart(2, "0"), { font: "mono", px: 12, color: index === 2 ? t.accent : t.soft });
      const row = index % 2 ? 216 : 168;
      d.raw(`<line x1="${x}" y1="120" x2="${x}" y2="${row - 20}" stroke="${t.ruleSolid}" stroke-width="1"/>`);
      d.text(x, row, name, { font: "display", weight: 600, px: 14, color: t.ink });
      d.text(x, row + 20, from, { font: "mono", px: 12, color: t.muted });
    });
    const box = xAt("11:35");
    d.raw(`<line x1="${box}" y1="48" x2="${box}" y2="136" stroke="${t.accent}" stroke-width="1.8" stroke-dasharray="5,4"/>`);
    d.label("11:35 timebox", [box, 40], t.accent);
    return d.render("The live demo, station by station", "Timeline of the live demo from 11:11 to 11:45: create the team, kickoff and failing run, room hypothesis, compare and patch with an 11:35 timebox, verification on the same commit, evidence and draft pull request.", "Timeline");
  },

  counterexample: () => {
    const t = darkCrimson;
    const d = new Diagram("counterexample", t, 1280, 336);
    const row = (y: number, label: string, cells: string[], verdict: string, focalLast: boolean) => {
      d.text(40, y + 38, label, { font: "display", weight: 600, px: 14 });
      cells.forEach((cell, index) => {
        const x = 224 + index * 232;
        if (index) d.path([[x - 32, y + 32], [x, y + 32]]);
        d.box(x, y, 200, 64, { name: cell, kind: focalLast && index === cells.length - 1 ? "focal" : "backend", nameSize: 14 });
      });
      d.text(1176, y + 38, verdict, { font: "mono", px: 12, color: focalLast ? t.accent : "#34d399", anchor: "middle" });
    };
    row(48, "Defective", ["A reads 10", "B reads 10", "A commits 7", "B commits: 14 > 10"], "exit 12", true);
    d.step(1, () => row(176, "Locked", ["A locks, reads 10", "B waits", "A commits 7", "B reads 3: refused"], "exit 0", false));
    d.callout(224, 304, "Two workers, two requests, two keys: TLC explored 225 distinct states and found no violation.");
    return d.render("Which ordering breaks the budget?", "Counterexample from the TLC model: in the defective model both workers read 10 before either commits, so two commitments of 7 exceed the budget; in the locked model the second worker waits and is refused.", "Trace");
  },

  receipts: () => {
    const t = darkEmerald;
    const d = new Diagram("receipts", t, 1280, 400);
    d.box(376, 136, 200, 144, { name: "Approval API", sub: "one transaction", tag: "server" });
    d.step(1, () => {
      d.path([[280, 96], [328, 96], [328, 172], [376, 172]]);
      d.path([[576, 172], [624, 172], [624, 96], [672, 96]]);
      d.path([[904, 96], [1000, 96]], { tone: "accent", label: "write once" });
      d.box(40, 64, 240, 64, { name: "Approve A", sub: "$7,000", kind: "input" });
      d.box(672, 64, 232, 64, { name: "200 · APPROVED", sub: "request A" });
      d.box(1000, 48, 240, 160, { name: "Ledger", sub: "$7,000 committed", tag: "postgres", kind: "focal" });
      d.text(1120, 172, "1 commitment", { font: "mono", px: 12, color: t.muted, anchor: "middle" });
      d.text(1120, 192, "1 approval event", { font: "mono", px: 12, color: t.muted, anchor: "middle" });
    });
    d.step(2, () => {
      d.path([[280, 208], [376, 208]]);
      d.path([[576, 208], [672, 208]]);
      d.box(40, 176, 240, 64, { name: "Approve B", sub: "$7,000", kind: "input" });
      d.box(672, 176, 232, 64, { name: "409 · NO BUDGET", sub: "B stays pending" });
    });
    d.step(3, () => {
      d.path([[280, 320], [328, 320], [328, 244], [376, 244]], { tone: "link" });
      d.path([[576, 244], [624, 244], [624, 320], [672, 320]], { tone: "link" });
      d.box(40, 288, 240, 64, { name: "Replay A's key", sub: "role revoked", kind: "input" });
      d.box(672, 288, 232, 64, { name: "403 · FORBIDDEN", sub: "no cached success" });
    });
    return d.render("Match every response to a stored record", "Receipts of the corrected run: approval A returns 200 and writes one commitment and one approval event, approval B returns 409 and stays pending, and replaying A's key after the role is revoked returns 403.", "Data flow");
  },

  "engineering-loop": () => {
    const d = new Diagram("engineering-loop", lightBlue, 1280, 448);
    d.zone(320, 40, 920, 144, "Product runtime");
    d.zone(40, 232, 1200, 176, "Engineering environment");
    d.path([[560, 112], [640, 112]]);
    d.path([[840, 112], [920, 112]]);
    d.path([[280, 312], [360, 312]]);
    d.path([[560, 312], [640, 312]]);
    d.path([[740, 280], [740, 144]], { tone: "link", label: "drives", labelAt: [784, 212] });
    d.path([[840, 296], [880, 296], [880, 128], [920, 128]], { tone: "link", dashed: true, label: "reads", labelAt: [924, 212] });
    d.path([[840, 328], [920, 328]], { tone: "accent", label: "evidence", labelAt: [880, 356] });
    d.box(360, 80, 200, 64, { name: "Browser", sub: "approver", kind: "input" });
    d.box(640, 80, 200, 64, { name: "Next.js app", sub: "API + UI" });
    d.box(920, 80, 200, 64, { name: "PostgreSQL", sub: "disposable lab", kind: "store" });
    d.box(80, 280, 200, 64, { name: "Grok Bot team", sub: "five roles" });
    d.box(360, 280, 200, 64, { name: "Isolated checkout", sub: "one branch" });
    d.box(640, 280, 200, 64, { name: "Harness", sub: "verify:all" });
    d.box(920, 280, 240, 80, { name: "PR + CI + human", sub: "review decision", kind: "focal" });
    return d.render("The engineering loop around the app", "Architecture of the workshop: the product runtime of browser, Next.js app and PostgreSQL, and the engineering environment where the bot team works in an isolated checkout, the harness drives the app and reads the database, and evidence goes to a pull request, CI and human review.", "Architecture");
  },

  "slice-dag": () => {
    const d = new Diagram("slice-dag", lightBlue, 1280, 336);
    const nodes: Record<string, [number, number, string]> = {
      "VS-01": [40, 136, "specs"], "VS-02": [192, 136, "boundaries"], "VS-03": [344, 136, "budgets"],
      "VS-04": [496, 56, "harness"], "VS-05": [496, 216, "loop engine"], "VS-06": [648, 136, "reference"],
      "VS-07": [800, 56, "formal"], "VS-08": [952, 136, "CI + review"], "VS-09–10": [1104, 136, "editions"],
    };
    const edge = (from: string, to: string) => {
      const [fx, fy] = nodes[from], [tx, ty] = nodes[to];
      const start: Point = [fx + 120, fy + 32 + Math.sign(ty - fy) * 12], end: Point = [tx, ty + 32 - Math.sign(ty - fy) * 12];
      if (start[1] === end[1]) d.path([start, end]);
      else d.path([start, [tx - 16, start[1]], [tx - 16, end[1]], end]);
    };
    [["VS-01", "VS-02"], ["VS-02", "VS-03"], ["VS-03", "VS-04"], ["VS-03", "VS-05"], ["VS-04", "VS-06"], ["VS-05", "VS-06"], ["VS-06", "VS-07"], ["VS-07", "VS-08"], ["VS-08", "VS-09–10"]]
      .forEach(([from, to]) => edge(from, to));
    d.path([[768, 168], [952, 168]], { dashed: true });
    for (const [name, [x, y, sub]] of Object.entries(nodes)) d.box(x, y, 120, 64, { name, sub, kind: name === "VS-06" ? "focal" : "backend", nameSize: 16 });
    d.callout(40, 312, "VS-09 and VS-10 are drawn as one node: editions, guides and slides ship together.");
    return d.render("Vertical slice dependencies", "Dependency graph of the ten vertical slices from specifications through boundaries, budgets, harness and loop engine to the reference fix, formal verification, CI and the packaged editions.", "Dependency graph");
  },

  "stage-layout": () => {
    const d = new Diagram("stage-layout", lightBlue, 1280, 400);
    d.zone(40, 40, 712, 320, "Monitor 1 · shared, one window at a time");
    d.zone(792, 40, 448, 320, "Monitor 2 · private");
    d.box(72, 88, 312, 112, { name: "Deck · full screen", sub: "F to enter · share this first", kind: "focal" });
    d.box(408, 88, 312, 112, { name: "Grok Bot app", sub: "five bots + group chat" });
    d.box(72, 224, 312, 112, { name: "Terminal · demo", sub: "C:\\Labs\\ph42-stage\\demo" });
    d.box(408, 224, 312, 112, { name: "Browser", sub: "127.0.0.1:3000" });
    d.box(824, 88, 384, 72, { name: "Speaker view (S)", sub: "talk track + pacing" });
    d.box(824, 176, 384, 72, { name: "grokbot-profiles.md", sub: "prompts P1–P14" });
    d.box(824, 264, 384, 72, { name: "Runbook", sub: "this guide · time caps", kind: "optional" });
    return d.render("Two monitors, one shared window", "Stage layout: monitor one holds the deck, the Grok Bot app, the demo terminal and the browser, shared one window at a time; monitor two privately holds the speaker view, the bot prompts and the runbook.", "Nested");
  },

  "fallback-tree": () => {
    const t = lightAmber;
    const d = new Diagram("fallback-tree", t, 1280, 504);
    d.path([[640, 104], [640, 152]]);
    d.path([[560, 208], [216, 208], [216, 296]], { label: "bot" });
    d.path([[640, 264], [640, 296]], { label: "patch", labelAt: [692, 280] });
    d.path([[720, 208], [1064, 208], [1064, 296]], { label: "command or db" });
    d.path([[216, 376], [216, 432], [520, 432]]);
    d.path([[640, 376], [640, 400]]);
    d.path([[1064, 376], [1064, 432], [760, 432]]);
    d.box(520, 40, 240, 64, { name: "A live step stalls", sub: "past its time cap", kind: "input" });
    d.raw(`<polygon points="640,152 720,208 640,264 560,208" fill="${t.node}" stroke="${t.ruleSolid}" stroke-width="1.2"/>`);
    d.text(640, 214, "Which step?", { font: "display", weight: 600, px: 14, anchor: "middle" });
    d.box(96, 296, 240, 80, { name: "Unhide its backup", sub: "after 90 s · say so" });
    d.box(520, 296, 240, 80, { name: "Apply prepared patch", sub: "at 11:35 · say so" });
    d.box(944, 296, 240, 80, { name: "Mark it BLOCKED", sub: "open prepared summary" });
    d.box(520, 400, 240, 64, { name: "Read the SHA aloud", sub: "then continue", kind: "focal" });
    return d.render("What to do when a live step stalls", "Fallback decision tree: a stalled bot creation uses its hidden backup, a pending patch at 11:35 uses the prepared patch, and a stalled command is marked blocked with the prepared summary, always announcing the source.", "Flowchart");
  },

  "session-gantt": () => {
    const t = lightAmber;
    const d = new Diagram("session-gantt", t, 1280, 448);
    const x0 = 264, perMinute = 16;
    const rows: [string, number, number, boolean?][] = [
      ["Act I · the incident", 0, 11], ["Create the team", 11, 19], ["Kickoff + RED", 19, 23], ["Room hypothesis", 23, 26, true],
      ["Compare + patch", 26, 35], ["Verify same SHA", 35, 42], ["Evidence + PR", 42, 45], ["Act III · verdict", 45, 55],
      ["Questions", 55, 59], ["Handoff to Debbie", 59, 60],
    ];
    for (let minute = 0; minute <= 60; minute += 10) {
      const x = x0 + minute * perMinute;
      d.raw(`<line x1="${x}" y1="56" x2="${x}" y2="392" stroke="${t.rule}" stroke-width="1"/>`);
      d.text(x, 48, `${11 + Math.floor(minute / 60)}:${String(minute % 60).padStart(2, "0")}`, { font: "mono", px: 11, color: t.soft, anchor: "middle" });
    }
    rows.forEach(([name, from, to, focal], index) => {
      const y = 64 + index * 32;
      d.text(248, y + 17, name, { font: "display", weight: 600, px: 11, anchor: "end" });
      d.raw(`<rect x="${x0 + from * perMinute}" y="${y}" width="${Math.max((to - from) * perMinute - 2, 12)}" height="24" rx="4" fill="${focal ? t.accentTint : index >= 1 && index <= 6 ? t.paper2 : t.node}" stroke="${focal ? t.accent : t.ruleSolid}" stroke-width="${focal ? 1.8 : 1.1}"/>`);
    });
    const box = x0 + 35 * perMinute;
    d.raw(`<line x1="${box}" y1="56" x2="${box}" y2="392" stroke="${t.accent}" stroke-width="1.8" stroke-dasharray="5,4"/>`);
    d.label("11:35 timebox", [box, 412], t.accent);
    return d.render("The hour at a glance", "Gantt chart of the 60-minute session: act one until 11:11, six live-demo stations until 11:45 with an 11:35 timebox, the verdict until 11:55, questions until 11:59 and the handoff at noon.", "Gantt");
  },
};

const directory = join(root, "docs/diagrams");
await mkdir(directory, { recursive: true });
const exportSvg = Bun.argv.includes("--export");
const only = new Set(Bun.argv.slice(2).filter((arg) => !arg.startsWith("--")));
const skill = join(root, ".agents/skills/diagram-design/scripts");
await mkdir(join(directory, "svg"), { recursive: true });
for (const [slug, render] of Object.entries(diagrams)) {
  if (only.size && !only.has(slug)) continue;
  const source = join(directory, slug + ".html");
  await Bun.write(source, render());
  if (!exportSvg) continue;
  for (const script of ["self_check.py", "verify_geometry.py"]) {
    const check = Bun.spawnSync(["python", join(skill, script), source]);
    if (check.exitCode !== 0) throw new Error(script + " failed for " + slug + ": " + check.stdout + check.stderr);
  }
  const result = Bun.spawnSync(["python", join(skill, "export_svg.py"), source, join(directory, "svg", slug + ".svg"), "--system-fonts"]);
  if (result.exitCode !== 0) throw new Error("SVG export failed for " + slug + ": " + result.stderr);
}
console.log("Rendered " + (only.size || Object.keys(diagrams).length) + " diagram sources under docs/diagrams/.");

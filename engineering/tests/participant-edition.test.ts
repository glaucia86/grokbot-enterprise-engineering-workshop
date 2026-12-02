import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "vitest";
import { applyParticipantEdits, findBrokenLinks, findSpoilers, instrumentParticipantApproval } from "../participant-edition";
import { root } from "../runtime";

const starterDecide = [
  'import { waitForLabSyncBarrier } from "./lab-sync-barrier";',
  '  async decide(actor, id, input, options) {',
  '    return getLabDatabase().transaction(async (transaction) => {',
  '      if (record.status !== "PENDING") return { kind: "invalid-transition" };',
  "",
  "      const [center] = await transaction.select();",
  '      if (!center) return { kind: "not-found" };',
  '      if (input.decision === "APPROVE") {',
  "        // Intentional PH-42 starter defect: checks stale budget snapshot without row locking",
  "        // or database CHECK constraints, allowing concurrent approvals to overspend.",
  "        if (!canCommitAmount()) return;",
  "",
  "        await waitForLabSyncBarrier(options.labSyncBarrier);",
  "",
  "        const [nextCenter] = await transaction.update();",
  '    }, { isolationLevel: "read committed" });',
].join("\n");

test("the spoiler guard flags the fix vocabulary and ignores neutral text", () => {
  const findings = findSpoilers(new Map([
    ["SPEC.md", "Lock the row with SELECT ... FOR UPDATE\nApprove a purchase request"],
    ["notes.md", "The approval checks a stale budget snapshot"],
    ["src/repo.ts", '.for("update")'],
    ["README.md", "Exactly one approval succeeds"],
  ]));
  assert.deepEqual(findings.map((line) => line.split(":").slice(0, 2).join(":")), ["SPEC.md:1", "notes.md:1", "src/repo.ts:1"]);
});

test("the link check resolves relative Markdown links and skips external ones", () => {
  const files = new Map([
    ["AGENTS.md", "[Spec](SPEC.md) · [Gone](docs/governance/ENTERPRISE-GOVERNANCE.md) · [Web](https://example.com) · [Top](#mission)"],
    ["docs/workshop/GUIDE.md", "[Back](../../SPEC.md#4-approval-contract)"],
  ]);
  const present = new Set(["SPEC.md", "AGENTS.md", "docs/workshop/GUIDE.md"]);
  assert.deepEqual(findBrokenLinks(files, (path) => present.has(path)), ["AGENTS.md: docs/governance/ENTERPRISE-GOVERNANCE.md"]);
});

test("the overlay registers before the budget read and waits before checking or writing the budget", () => {
  const instrumented = instrumentParticipantApproval(starterDecide);
  assert.doesNotMatch(instrumented, /waitForLabSyncBarrier/);
  assert.ok(instrumented.indexOf("withLabSyncParticipant<") < instrumented.indexOf("const [center]"));
  assert.ok(instrumented.indexOf("const [center]") < instrumented.indexOf("await afterBudgetRead"));
  assert.ok(instrumented.indexOf("await afterBudgetRead") < instrumented.indexOf("if (!canCommitAmount"));
  assert.match(instrumented, /return;\n\n +const \[nextCenter\]/);
});

test("participant edits remove the fix from the shipped specification and starter source", async () => {
  const directory = await mkdtemp(join(tmpdir(), "participant-edition-"));
  try {
    const shipped = ["AGENTS.md", "SPEC.md", "formal/README.md", "formal/ProcurementApproval.tla", "doc-specs/README.md", "doc-specs/LOOP-ENGINEERING.md", "doc-specs/SKILLS.md"];
    for (const path of shipped) {
      await mkdir(join(directory, path, ".."), { recursive: true });
      await writeFile(join(directory, path), await Bun.file(join(root, path)).text());
    }
    const repository = "src/modules/procurement/infrastructure/postgres-requests.ts";
    const route = "src/app/api/purchase-requests/[id]/decision/route.ts";
    await mkdir(join(directory, repository, ".."), { recursive: true });
    await mkdir(join(directory, route, ".."), { recursive: true });
    await writeFile(join(directory, repository), starterDecide);
    await writeFile(join(directory, route), "      labSyncBarrier,\n");

    await applyParticipantEdits(directory);

    const edited = new Map<string, string>();
    for (const path of [...shipped, repository, route]) edited.set(path, await Bun.file(join(directory, path)).text());
    assert.deepEqual(findSpoilers(edited), []);
    assert.match(edited.get("SPEC.md")!, /## 4\. Approval Contract/);
    assert.match(edited.get("SPEC.md")!, /## 5\. HTTP API Contracts/);
    assert.match(edited.get(repository)!, /canCommitAmount/);
    assert.match(edited.get(route)!, /labSyncSignal: request.signal/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

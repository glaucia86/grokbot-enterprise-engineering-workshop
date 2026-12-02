import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "vitest";
import { applyParticipantEdits, findBrokenLinks, findSpoilers } from "../participant-edition";
import { root } from "../runtime";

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

test("participant edits remove the fix from the shipped specification and starter source", async () => {
  const directory = await mkdtemp(join(tmpdir(), "participant-edition-"));
  try {
    for (const path of ["AGENTS.md", "SPEC.md", "formal/README.md", "formal/ProcurementApproval.tla"]) {
      await mkdir(join(directory, path, ".."), { recursive: true });
      await writeFile(join(directory, path), await Bun.file(join(root, path)).text());
    }
    const repository = "src/modules/procurement/infrastructure/postgres-requests.ts";
    await mkdir(join(directory, repository, ".."), { recursive: true });
    await writeFile(join(directory, repository), [
      "      if (input.decision === \"APPROVE\") {",
      "        // Intentional PH-42 starter defect: checks stale budget snapshot without row locking",
      "        // or database CHECK constraints, allowing concurrent approvals to overspend.",
      "        if (!canCommitAmount()) return;",
    ].join("\n"));

    await applyParticipantEdits(directory);

    const edited = new Map<string, string>();
    for (const path of ["AGENTS.md", "SPEC.md", "formal/README.md", "formal/ProcurementApproval.tla", repository]) {
      edited.set(path, await Bun.file(join(directory, path)).text());
    }
    assert.deepEqual(findSpoilers(edited), []);
    assert.match(edited.get("SPEC.md")!, /## 4\. Approval Contract/);
    assert.match(edited.get("SPEC.md")!, /## 5\. HTTP API Contracts/);
    assert.match(edited.get(repository)!, /canCommitAmount/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

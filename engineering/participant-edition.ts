import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const spoilerPattern = /for update|for\("update"\)|row[- ]?(level )?lock|lock(ing)? order|stale (budget|snapshot|committed)|locking design|toctou|without row|starter defect/i;

const approvalContract = [
  "## 4. Approval Contract",
  "",
  "Any correct change to `decide()` must keep these observable guarantees. How to achieve them is the exercise.",
  "",
  "1. Two concurrent approvals of $7,000 against a $10,000 cost center: exactly one returns `200 APPROVED`; the other returns `409 INSUFFICIENT_BUDGET` and its request stays `PENDING`.",
  "2. The cost center's committed amount equals the sum of its financial commitments and never exceeds its allocation (`INV-01`, `INV-02`).",
  "3. An approval writes the request status, the budget, one commitment and one `APPROVED` audit event together, or none of them (`INV-08`, `INV-09`).",
  "4. Authorization is evaluated from the server-side session before any replay of an earlier decision (`INV-06`).",
  "5. Tenant isolation, approval limits, existing tests and ESLint boundaries stay unchanged.",
  "",
  "---",
  "",
  "",
].join("\n");

const participantEdits: Record<string, [string | RegExp, string][]> = {
  "AGENTS.md": [
    [", locking design", ""],
    [/^\|.*(REQUIREMENTS-TRACEABILITY|VERTICAL-SLICES|slides\/README|ENTERPRISE-GAP-ANALYSIS)\.md.*\r?\n/gm, ""],
  ],
  "doc-specs/README.md": [
    [/^\|.*adr\/0001-idempotency-reference-solution\.md.*\r?\n/m, ""],
    [/^.*\]\(08-online-workshop\.md\).*\r?\n/m, ""],
  ],
  "doc-specs/LOOP-ENGINEERING.md": [["[handoff](handoffs/TEMPLATE.md)", "handoff"]],
  "doc-specs/SKILLS.md": [["[preparation handoff](handoffs/PREP.md)", "preparation handoff"]],
  "SPEC.md": [
    [" · [RTM](docs/architecture/REQUIREMENTS-TRACEABILITY.md)", ""],
    ["│   • Row-level FOR UPDATE locking on cost_centers         │", "│   • One transaction per approval decision                │"],
    ["│   • CHECK (committed_budget_minor <= allocated_budget)   │", "│   • Positive amounts and tenant-scoped rows              │"],
    [/^.*\*\(Note: In starter schema `0002`.*\r?\n/m, ""],
    [/### `0003_approval_integrity_constraints\.sql`[\s\S]*?(?=## 5\. HTTP API Contracts)/, approvalContract],
  ],
  "formal/README.md": [
    [/\| Starter `decide\(\)` reading `cost_centers`[^|]*\|/, "| The defective interleaving the model can explore |"],
    [/\| Reference `decide\(\)` in [^|]*\|/, "| The corrected protocol a fix has to implement |"],
  ],
  "formal/ProcurementApproval.tla": [
    [/^\\\* Defective unserialized path.*$/m, "\\* Defective path"],
    [/^\\\* Reference ACID locked path.*$/m, "\\* Corrected path"],
  ],
};

export async function applyParticipantEdits(directory: string) {
  for (const [path, edits] of Object.entries(participantEdits)) {
    const file = join(directory, path);
    let text = await Bun.file(file).text();
    for (const [find, replace] of edits) {
      const next = text.replace(find, replace);
      if (next === text) throw new Error(`Participant edit no longer matches ${path}: ${String(find).slice(0, 60)}`);
      text = next;
    }
    await writeFile(file, text);
  }
  const repository = join(directory, "src/modules/procurement/infrastructure/postgres-requests.ts");
  const source = await Bun.file(repository).text();
  const neutral = source.replace(/^[ \t]*\/\/ Intentional PH-42 starter defect.*\r?\n[ \t]*\/\/ or database CHECK.*\r?\n/m, "");
  if (neutral === source) throw new Error("The starter comment in postgres-requests.ts no longer matches.");
  await writeFile(repository, instrumentParticipantApproval(neutral));

  const route = join(directory, "src/app/api/purchase-requests/[id]/decision/route.ts");
  const routeSource = await Bun.file(route).text();
  const option = "      labSyncBarrier,\n";
  if (!routeSource.includes(option)) throw new Error("The starter decision route no longer matches.");
  await writeFile(route, routeSource.replace(option, option + "      labSyncSignal: request.signal,\n"));
}

export function instrumentParticipantApproval(source: string) {
  const decide = '  async decide(actor, id, input, options) {';
  const begin = '    return getLabDatabase().transaction(async (transaction) => {\n';
  const end = '    }, { isolationLevel: "read committed" });';
  const barrier = '        await waitForLabSyncBarrier(options.labSyncBarrier);\n\n';
  const checkpoint = '      if (!center) return { kind: "not-found" };\n';
  const decisionStart = source.indexOf(decide);
  const bodyStart = source.indexOf(begin, decisionStart) + begin.length;
  const bodyEnd = source.indexOf(end, bodyStart);
  const body = source.slice(bodyStart, bodyEnd);
  if (decisionStart < 0 || bodyStart < begin.length || bodyEnd < 0 || !body.includes(barrier) || !body.includes(checkpoint)) {
    throw new Error("The starter lab barrier in postgres-requests.ts no longer matches.");
  }
  const instrumented = body.replace(barrier, "")
    .replace(checkpoint, checkpoint + "      await afterBudgetRead?.();\n")
    .replace(/^(?= {6})/gm, "  ");
  return source.slice(0, bodyStart - begin.length)
    .replace("import { waitForLabSyncBarrier }", "import { withLabSyncParticipant }")
    .replace("import type { PurchaseRequestRepository }", "import type { DecisionResult, PurchaseRequestRepository }") +
    "    return getLabDatabase().transaction((transaction) => withLabSyncParticipant<DecisionResult>(\n" +
    "      input.decision === \"APPROVE\" ? options.labSyncBarrier : undefined,\n" +
    "      actor.tenantId,\n" +
    "      async () => (await transaction.execute<{ pid: number }>(sql`select pg_backend_pid() as pid`))[0].pid,\n" +
    "      options.labSyncSignal,\n      async (afterBudgetRead) => {\n" +
    instrumented + "      },\n    ), { isolationLevel: \"read committed\" });" +
    source.slice(bodyEnd + end.length);
}

export function findSpoilers(files: Map<string, string>) {
  const findings: string[] = [];
  for (const [path, text] of files) {
    text.split(/\r?\n/).forEach((line, index) => {
      if (spoilerPattern.test(line)) findings.push(`${path}:${index + 1}: ${line.trim().slice(0, 120)}`);
    });
  }
  return findings;
}

export function findBrokenLinks(files: Map<string, string>, exists: (path: string) => boolean) {
  const findings: string[] = [];
  for (const [path, text] of files) {
    if (!path.endsWith(".md")) continue;
    const base = path.includes("/") ? path.slice(0, path.lastIndexOf("/") + 1) : "";
    for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      const clean = decodeURIComponent(target.split("#")[0]);
      if (clean && !exists(normalizePath(base + clean))) findings.push(`${path}: ${target}`);
    }
  }
  return findings;
}

function normalizePath(path: string) {
  const parts: string[] = [];
  for (const part of path.split("/")) {
    if (part === "..") parts.pop();
    else if (part && part !== ".") parts.push(part);
  }
  return parts.join("/");
}

export async function readEdition(directory: string) {
  const files = new Map<string, string>();
  for (const path of new Bun.Glob("**/*").scanSync({ cwd: directory, dot: true })) {
    const normalized = path.replaceAll("\\", "/");
    if (normalized.startsWith(".git/") || !/\.(md|ts|tsx|tla|cfg|json|sql|ya?ml|css|txt)$/.test(normalized)) continue;
    files.set(normalized, await Bun.file(join(directory, path)).text());
  }
  return files;
}

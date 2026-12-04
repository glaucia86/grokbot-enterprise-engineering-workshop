# Participant Replication Guide — GrokBot for Enterprise Engineering Workflows

For the self-guided Procurement Hub Lab, start with [Português](https://glaucia86.github.io/grokbot-enterprise-engineering-workshop/pt-br/), [Español](https://glaucia86.github.io/grokbot-enterprise-engineering-workshop/es/) or [English](https://glaucia86.github.io/grokbot-enterprise-engineering-workshop/en/). The material below documents the original facilitated workshop and its distribution process.

**Workshop:** *GrokBot for Enterprise Engineering Workflows: From Issue to Verified Pull Request*  
**Reference Application:** Procurement Hub (Modular Monolith · Next.js 16 · TypeScript 5.9 · PostgreSQL 18.7 · Drizzle ORM · Vitest · fast-check · Playwright · TLA+/TLC)  
**Target Incident:** `PH-42 — Concurrent Procurement Approval Violates Financial and Tenant Isolation Invariants`

This guide lets you reproduce the workshop from an organizer-approved participant bundle, without access to the live workshop environment. The public GitHub repository is an authoring/reference repository, not the spoiler-free lab. Do not clone or inspect its `main`, history, other branches or facilitator material to start PH-42.

---

## 1. Learning Objectives

By completing this lab, you will practice how to:

1. Apply Lauren Tan's **Trust Pyramid** (workshop 5-layer decomposition) to prioritize enforceable architecture, database constraints, and deterministic checks over prompt prose.
2. Reproduce a real multi-connection financial concurrency bug (`$7,000 + $7,000 > $10,000` budget overrun) against a running Next.js application and PostgreSQL 18.
3. Operate a repository-local **Verification Harness** (`verify-procurement` skill + 8 actionable Feature Maps) that launches, diagnoses, drives, collects evidence, and cleans up safely.
4. Run a bounded, hypothesis-driven **Loop Engineering** cycle (`engineering/loop-runner.ts`) with GrokBot (or any coding agent / manual workflow).
5. Verify financial, idempotency, tenant-isolation, and authorization invariants (`INV-01`–`INV-10`) using unit, integration, concurrency, security, property-based (`fast-check`), browser E2E (Playwright), and bounded **TLA+/TLC** model checking.
6. Assemble a revision-bound, evidence-backed Pull Request ready for independent CI and human review.

---

## 2. Prerequisites

Install these exact supported tools before starting:

| Tool | Required Version | Purpose |
| --- | --- | --- |
| **Git** | 2.40+ | Branch checkout, diff inspection, SHA-bound evidence |
| **Bun** | **1.4.5** (pinned in `package.json` / `bun.lock`) | Repository runtime, package manager, TypeScript scripts, Vitest & Playwright driver |
| **Docker & Docker Compose v2** | Docker Engine 24+ / Desktop with `docker compose` | Disposable PostgreSQL `18.7` database **and** automatic Dockerized TLC (`eclipse-temurin:21-jre-alpine`) — **no host Java/JDK installation required** |
| **Chromium** (installed via script) | Pinned by Playwright (`bun run browser:install`) | Real browser E2E verification |
| **GrokBot** *(optional for core exercise)* | Authenticated CLI / IDE session | Agent demonstration (portable manual/alternative-agent workflow included below) |

### Installing Bun 1.4.5

- **macOS / Linux / Git Bash:** `curl -fsSL https://bun.sh/install | bash -s "bun-v1.4.5"`
- **Windows PowerShell:** `powershell -c "irm bun.sh/install.ps1 | iex"` (then confirm `bun -v` prints `1.4.5`)

---

## 3. Supported Operating Systems

| Environment | Shell Notes |
| --- | --- |
| **Windows 11 / 10 (PowerShell 7+)** | Use `Copy-Item .env.example .env`. Ensure Docker Desktop is running with a local context (`docker context ls`). |
| **Windows (Git Bash)** | Use `cp .env.example .env`. Avoid MSYS path mangling when passing container paths (`MSYS_NO_PATHCONV=1` if invoking `docker run` directly; `verify:formal` handles Windows paths automatically). |
| **macOS (Apple Silicon / Intel, zsh/bash)** | Use `cp .env.example .env`. Ensure Docker Desktop or Colima provides a local Unix socket context. |
| **Linux (Ubuntu 22.04/24.04, bash)** | Use `cp .env.example .env`. Run `bun run browser:install --with-deps` if Chromium system libraries are not yet installed. |

---

## 4. Repository Checkout

For the December 11 workshop, obtain **one organizer-approved participant bundle and the matching `manifest.json`** from the workshop distribution channel. No public release or download URL is assumed. If the files are not available yet, stop here and ask the organizer; do not substitute a GitHub clone, generate bundles yourself or fetch the missing refs.

| Choose | Bundle filename | Ref inside the bundle | Learning path |
| --- | --- | --- | --- |
| Starter (default) | `starter.bundle` | `workshop/starter` | Investigate independently |
| Guided (optional) | `guided.bundle` | `workshop/guided` | Same defect plus `GUIDED-WORKSHEET.md` |

Each bundle is a separate Git repository with one root commit. The matching manifest has a `starter` or `guided` object with `file`, `branch` and `commit` fields. Use files received from the trusted organizer; a manifest match verifies consistency, not publisher identity or permission to distribute other editions.

In the commands below, adjust the bundle directory to the absolute path where you saved the two files. Set `edition` to `guided` only if you received that edition. Start in a parent directory that does not contain a `procurement-hub-lab` checkout. Run **one** shell block only. The blocks stop on errors and do not overwrite existing work.

### Bash / zsh / Git Bash

```bash
(
  set -eu
  edition=starter
  bundle_dir="$HOME/Downloads"
  lab=procurement-hub-lab

  case "$edition" in starter|guided) ;; *) exit 1 ;; esac
  ref="workshop/$edition"
  bundle="$bundle_dir/$edition.bundle"
  manifest="$bundle_dir/manifest.json"

  test ! -e "$lab" && test ! -L "$lab" || { echo "Choose a new lab directory." >&2; exit 1; }
  test -f "$bundle" && test -f "$manifest" || { echo "Request the approved bundle and manifest." >&2; exit 1; }

  # Bun is already a prerequisite. No jq or Python is needed.
  # On Git Bash, use a native Windows path for the Bun file read.
  manifest_native="$manifest"
  if command -v cygpath >/dev/null 2>&1; then
    manifest_native=$(cygpath -m "$manifest")
  fi
  expected=$(BUNDLE_MANIFEST="$manifest_native" BUNDLE_EDITION="$edition" bun -e '
    import { readFileSync } from "node:fs";
    const edition = process.env.BUNDLE_EDITION;
    const manifest = JSON.parse(readFileSync(process.env.BUNDLE_MANIFEST, "utf8"));
    const entry = manifest[edition];
    if (!entry || entry.file !== edition + ".bundle" ||
        entry.branch !== "workshop/" + edition ||
        typeof entry.commit !== "string" || !/^[a-f0-9]{40}$/.test(entry.commit)) {
      throw new Error("Invalid or mismatched edition manifest");
    }
    console.log(entry.commit);
  ')

  heads=$(git bundle list-heads "$bundle")
  test "$heads" = "$expected refs/heads/$ref" || { echo "Bundle ref or SHA mismatch." >&2; exit 1; }
  git clone --branch "$ref" --single-branch --no-tags -- "$bundle" "$lab"
  git -C "$lab" bundle verify "$bundle"
  test "$(git -C "$lab" rev-parse HEAD)" = "$expected"
  test "$(git -C "$lab" branch --show-current)" = "$ref"
  test "$(git -C "$lab" rev-list --count HEAD)" = 1

  # Keep the edition baseline and remove the local bundle remote.
  git -C "$lab" remote remove origin
  git -C "$lab" switch -c fix/ph42-my-attempt
  git -C "$lab" status --short --branch
)
```

### Windows PowerShell 7+

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $edition = 'starter'
    $bundleDir = "$HOME/Downloads"
    $lab = 'procurement-hub-lab'

    if ($edition -cnotin @('starter', 'guided')) { throw 'Invalid participant edition.' }
    $ref = "workshop/$edition"
    $bundle = Join-Path $bundleDir "$edition.bundle"
    $manifestPath = Join-Path $bundleDir 'manifest.json'

    if (Test-Path -LiteralPath $lab) { throw 'Choose a new lab directory.' }
    if (!(Test-Path -LiteralPath $bundle -PathType Leaf) -or
        !(Test-Path -LiteralPath $manifestPath -PathType Leaf)) {
        throw 'Request the approved bundle and manifest.'
    }
    $manifest = Get-Content -Raw -LiteralPath $manifestPath | ConvertFrom-Json
    $entry = $manifest.$edition
    if ($null -eq $entry -or $entry.file -cne "$edition.bundle" -or
        $entry.branch -cne $ref -or $entry.commit -isnot [string] -or
        $entry.commit -cnotmatch '^[a-f0-9]{40}$') {
        throw 'Invalid or mismatched edition manifest.'
    }
    $expected = $entry.commit
    $heads = @(git bundle list-heads $bundle)
    if ($LASTEXITCODE -ne 0 -or $heads.Count -ne 1 -or
        $heads[0] -cne "$expected refs/heads/$ref") {
        throw 'Bundle ref or SHA mismatch.'
    }
    git clone --branch $ref --single-branch --no-tags -- $bundle $lab
    if ($LASTEXITCODE -ne 0) { throw 'Bundle clone failed.' }
    git -C $lab bundle verify $bundle
    if ($LASTEXITCODE -ne 0) { throw 'Bundle verification failed.' }
    $head = git -C $lab rev-parse HEAD
    if ($LASTEXITCODE -ne 0 -or $head -cne $expected) { throw 'HEAD SHA mismatch.' }
    $branch = git -C $lab branch --show-current
    if ($LASTEXITCODE -ne 0 -or $branch -cne $ref) { throw 'Unexpected branch.' }
    $count = git -C $lab rev-list --count HEAD
    if ($LASTEXITCODE -ne 0 -or $count -ne '1') { throw 'Unexpected history.' }

    git -C $lab remote remove origin
    if ($LASTEXITCODE -ne 0) { throw 'Could not remove bundle remote.' }
    git -C $lab switch -c fix/ph42-my-attempt
    if ($LASTEXITCODE -ne 0) { throw 'Could not create working branch.' }
    git -C $lab status --short --branch
    if ($LASTEXITCODE -ne 0) { throw 'Could not inspect working tree.' }
}
```

If any check fails, do not continue with environment bootstrap. Ask the organizer for the matching edition or choose a new lab directory for a clean retry. Do not force checkout, add `origin` pointing to the public repository, or delete an existing attempt.

---

## 5. Starter Branch Setup

After the selected block finishes successfully, enter the new lab directory (both shells):

```bash
cd procurement-hub-lab
git branch --show-current
git rev-parse HEAD
git branch --list
git remote -v
```

Expect `fix/ph42-my-attempt`, the selected manifest commit, the matching local edition branch (`workshop/starter` or `workshop/guided`), and no configured remotes. Keep the edition branch unchanged and work only on your personal branch. Both editions start with the same intentional PH-42 failure.

Only guided participants should open `GUIDED-WORKSHEET.md` at this stage. If you later want hints, request the guided bundle and matching manifest and repeat Section 4 in a separate parent directory (or change `lab` to a new directory name and enter that directory instead). Preserve your original attempt; do not switch to a branch that is not in your bundle.


---

## 6. Environment Bootstrap

Copy the disposable loopback environment file:

- **Bash / zsh / Git Bash:** `cp .env.example .env`
- **Windows PowerShell:** `Copy-Item .env.example .env`

Install locked dependencies, install Playwright Chromium, and boot PostgreSQL 18.7:

```bash
bun install --frozen-lockfile
bun run browser:install
bun run lab:bootstrap
```

`bun run lab:bootstrap` starts Docker PostgreSQL on `127.0.0.1:55432`, applies all tracked Drizzle migrations, seeds 2 synthetic tenants, 9 identities, and 3 Cost Centers, and verifies database readiness via `lab:doctor --db-only`.

---

## 7. GrokBot Configuration (and Portable Alternative)

### Using GrokBot

1. Authenticate GrokBot against your approved enterprise or workshop account.
2. Open the `procurement-hub-lab` folder on your scoped branch (`fix/ph42-my-attempt`).
3. Confirm GrokBot has **least-privilege** access: read/write files inside this lab and run local terminal commands — **no** production credentials, **no** external repositories or solution lookups, **no** push, and **no** merge rights on the public repository.
4. Direct GrokBot to read `AGENTS.md`, `doc-specs/03-demo-issue-42.md`, and `skills/verify-procurement/SKILL.md` first.

> **Portability Note:** This workshop does **not** assume Cursor-specific `pstack` slash commands exist natively in GrokBot. Every capability (verification skill, feature maps, architecture check, loop runner, formal checker) is exposed as standard repository-local files and `bun run ...` commands.

### Portable Alternative (Without GrokBot Account Access)

If you do not have GrokBot access, you can complete 100% of this lab using any terminal-capable coding agent (e.g., Codex, Claude Code, Cursor, Devin) **or** by executing the exact same investigation, implementation, `loop:run`, and `verify:all` commands yourself from the terminal.

---

## 8. Verification of Prerequisites

Start the application in **Terminal 1**:

```bash
bun run dev
```

In **Terminal 2**, verify readiness, static types, and enforceable architecture boundaries:

```bash
bun run lab:doctor
bun run check:static
bun run verify:architecture
bun run test:unit
```

Expected observations:
- `lab:doctor` outputs `"status":"pass"` with `tenants: 2`, `requiredIdentities: 7`, `costCenters: 3`, `healthStatus: 200`, and `401` on anonymous requests.
- `verify:architecture` prints `"status":"pass"` showing all 5 negative boundary fixtures rejected by ESLint.
- `test:unit` passes cleanly under Vitest.

---

## 9. Application Exploration

Open `http://127.0.0.1:3000` in your browser and explore Procurement Hub:

1. Switch to **Northstar Requester** (`northstar-requester`). Notice the **Cost center budgets** panel showing `CC-ENG-01` (`$10,000.00` allocated) and `CC-OPS-01` (`$25,000.00` allocated).
2. Submit a purchase request for `CC-OPS-01` (e.g., `15000` cents = `$150.00`). Note that `Committed` stays `$0.00` while the request is `PENDING`.
3. Switch to **Northstar Team Lead** (`northstar-junior-approver`, limit `$5,000.00`) and verify the approval limit shown in the session banner.
4. Switch to **Northstar Approver** (`northstar-approver`, limit `$25,000.00`), open your request, approve it, and confirm the **Financial commitment** panel appears and `CC-OPS-01` Committed updates to `$150.00`.
5. Switch to **Northstar Auditor** (`northstar-auditor`) to inspect the read-only `CREATED` + `APPROVED` audit trail.
6. Switch to **Meridian Requester** (`meridian-requester`) and confirm Northstar Cost Centers and requests are completely invisible (visiting a Northstar `/requests/<id>` URL returns `404`).

---

## 10. Architecture Walkthrough

Inspect the four Modular Monolith layers enforced by `eslint.config.ts`:

- **Domain (`src/modules/procurement/domain/procurement.ts`)**: pure zero-dependency types (`MoneyMinor`, `CostCenter`, `evaluateApprovalAuthority`, `canCommitAmount`, state machine). Floating-point `parseFloat` and external imports are banned by ESLint.
- **Application (`src/modules/procurement/application/requests.ts`)**: use cases and repository ports; may import only domain and sibling application modules.
- **Infrastructure (`src/modules/procurement/infrastructure/postgres-requests.ts`)**: Drizzle + PostgreSQL ACID adapter; cannot import React/Next UI or session controllers.
- **Web/API Composition (`src/app/**`, `src/server/**`)**: Zod validation, server-side session resolution (`lab-session.ts`), and route handlers; UI components cannot import database clients directly.

---

## 11. Incident Investigation

Read the incident specification and invariant requirements:

- `doc-specs/03-demo-issue-42.md`
- `PRD.md` (`INV-01` through `INV-10`)
- `SPEC.md`
- `docs/domain/GLOSSARY.md`

Inspect the approval workflow and its persistence boundary in your assigned checkout. Map each invariant to the observed behavior, then formulate your own root-cause hypothesis based on the failing run. Use the guided worksheet only if you chose the guided edition.

---

## 12. Failure Reproduction

With `bun run dev` running in Terminal 1, reproduce **PH-42** live from Terminal 2:

```bash
bun run ph42:reproduce
```

Observe the real PostgreSQL output:
- Exit code: **`1`** (expected failure on either participant edition!)
- `httpStatuses`: **`[200, 200]`** — both `$7,000.00` requests were approved!
- `before`: `allocatedBudgetMinor: 1000000`, `committedBudgetMinor: 0`, `availableBudgetMinor: 1000000`
- `after`: `allocatedBudgetMinor: 1000000`, `committedBudgetMinor: 1400000`, **`availableBudgetMinor: -400000`** (`-$4,000.00`!)
- `violatedInvariants`: **`["INV-01", "INV-02"]`**

Refresh `http://127.0.0.1:3000` as **Northstar Approver** to see `CC-ENG-01` highlighted red as **`-$4,000.00 (OVERSPENT)`** in the live UI!

---

## 13. Engineering Harness Walkthrough

Review the reusable verification infrastructure before making changes:

1. Read `skills/verify-procurement/SKILL.md` (Launch, Doctor, Drive, Evidence, Cleanup).
2. Browse the 8 Feature Maps in `skills/verify-procurement/features/README.md`.
3. Initialize a bounded loop ledger to track your hypotheses. Replace the example hypothesis with your own evidence-based statement before running the reproduction stage:

```bash
bun engineering/loop-runner.ts init --run-id my-ph42-fix --issue PH-42 --max-iterations 3 --max-consecutive-failures 2
bun run loop:run -- --run-id my-ph42-fix --stage reproduce --hypothesis "Replace with your own root-cause hypothesis" --cmd "bun run ph42:reproduce"
bun run loop:status -- --run-id my-ph42-fix
```

Notice that running the exact same failing command again without changing your hypothesis or code triggers the **Anti-spin guard** (`exit 2`).

---

## 14. Agent Task Prompt

Submit this bounded prompt to GrokBot (or your coding agent):

```text
Investigate and fix PH-42 in this isolated Procurement Hub lab checkout.

1. Read AGENTS.md, doc-specs/03-demo-issue-42.md, SPEC.md, and skills/verify-procurement/SKILL.md first.
2. Reproduce the defect live using `bun run ph42:reproduce` and confirm the overspent PostgreSQL state before changing code.
3. Formulate and test your own root-cause hypothesis against INV-01 through INV-10. Propose the smallest defensible change that preserves financial correctness under concurrent requests, tenant isolation, authorization, idempotent behavior, migration safety and audit integrity. Explain alternatives and trade-offs; do not inspect the authoring repository, external solution material or other editions.
4. Preserve all 4-layer ESLint architectural boundaries (`bun run verify:architecture`).
5. Verify against real PostgreSQL and Chromium using `bun run check:static`, `bun run test:unit`, `bun run test:integration`, `bun run test:concurrency`, `bun run test:security`, `bun run test:properties`, `bun run test:e2e`, and `bun run ph42:reproduce`.
6. Stop and escalate after at most 2 self-correction attempts if blocked. Never weaken tests, acceptance criteria, or ESLint rules. Do not merge or self-approve.
```

---

## 15. Implementation Exercises

Implement (or review your agent's implementation of) the fix in verifiable vertical steps, without copying the reference implementation:

1. **Red:** Capture the failing PH-42 reproduction and map the evidence to the relevant invariants. Add or identify regression checks that exercise the behavior, not a prescribed implementation.
2. **Design:** State your hypothesis, proposed change, alternatives and migration/rollback risks. Keep the financial and security acceptance criteria unchanged.
3. **Green:** Apply a minimal candidate change across the necessary boundaries; verify the affected invariants against the real database. Reject fixes that discard existing data, bypass authorization, weaken checks or hide failures.
4. **Refactor & review:** Run the remaining suites, document trade-offs, commit the candidate and collect exact-SHA evidence.

Guided participants may consult their worksheet progressively. Starter participants should derive the design independently. If you change migrations, follow the local migration procedure and reset only the disposable lab database when necessary. Stop the dev server before resetting and restart it after initialization. The reference implementation is not required to complete the exercise.

---

## 16. Runtime Verification

Run the complete isolated one-shot verification harness **after committing your own candidate fix** (remember to stop any manual `bun run dev` if you want a clean port, though `verify:all` allocates ephemeral loopback ports automatically). Here `--slice solution` selects the expected passing verification profile, not a Git branch or a reference bundle. Before implementing a fix, use `bun run verify:all --slice starter --run-id participant-baseline` instead; that profile expects the intentional PH-42 failure in either participant edition:

```bash
git status   # Ensure your candidate changes are committed cleanly
bun run verify:all --slice solution --run-id my-solution-proof
```

Confirm after `cleanup` finishes that BOTH files still exist on disk:
- `artifacts/verification/solution/my-solution-proof/manifest.json`
- `artifacts/verification/solution/my-solution-proof/summary.md`

---

## 17. Concurrency & Security Verification

Run targeted Layer 2/3 verification suites against the running lab:

```bash
bun run ph42:reproduce              # Expect exit 0, [200, 409 INSUFFICIENT_BUDGET], committed=700000, available=300000
bun run test:concurrency            # 6-way $3k burst, concurrent same-key retries, key collisions
bun run test:security               # Cross-tenant 404, approval limit 403, revoked-role replay 403
bun run test:migration              # Migration safety checks available in your edition
bun run test:properties             # fast-check 400 randomized cases with pinned seed 4207
bun run test:e2e                    # Playwright Chromium journeys & screenshots
```

---

## 18. Formal Verification Exercise (TLA+ / TLC)

Run the bounded formal model checker (**no host Java required** — Docker runs pinned `eclipse-temurin:21-jre-alpine` automatically if `java` is absent):

```bash
bun run verify:formal --run-id my-formal-check
```

Perform this exercise after forming and verifying your own candidate fix. Open `artifacts/formal/my-formal-check/summary.md` and compare the reported counterexample, verified invariants and explored states. Read `formal/README.md` and `skills/verify-formal-approval/SKILL.md` for the model-to-code correspondence and scope limitations. A bounded model check is not a proof of the entire TypeScript runtime.

---

## 19. Evidence-Based Pull Request Creation

1. Copy `.github/pull_request_template.md` into a local draft PR description. The bundle checkout has no configured remote.
2. Fill in the exact `git rev-parse HEAD` SHA (`worktreeDirty: false`), root cause, ADRs, invariant checklist (`INV-01`–`INV-10`), actual command outputs, evidence paths (`summary.md`), formal results, migration notes, and known limitations.
3. Prepare the local evidence for independent review. Only if the organizer authorizes a separate review repository and provides its URL may you configure a remote, push your attempt and open a PR there. Do not push to the public authoring repository or publish any edition or solution. In an authorized review repository, let GitHub Actions execute all 6 quality gates (`static-and-architecture`, `unit-and-properties`, `integration-concurrency-security`, `runtime-e2e-and-evidence`, `formal-verification`, `governance-guard`).
4. Leave final review and merge to a human reviewer.

---

## 20. Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| Missing `starter.bundle`, `guided.bundle` or `manifest.json` | Distribution is not available or incomplete | Request the approved files; do not clone the public repository or fetch the edition from GitHub. |
| `pathspec` did not match, or remote edition branch not found / GitHub 404 | Edition refs are local to their own bundles | Follow Section 4 with the assigned bundle in a new directory. |
| Manifest/ref/HEAD/history mismatch or bundle verification failure | Wrong, damaged or incompatible bundle | Stop; obtain the matching approved files. Never bypass the checks. |
| `Copy .env.example to .env first` | Missing `.env` file | Run `cp .env.example .env` (PowerShell: `Copy-Item .env.example .env`). |
| `Select a local Docker context` | Remote/inactive Docker context | Start Docker Desktop and run `docker context use default`. |
| `bun run lab:doctor` exits `2` | DB not initialized or `bun run dev` not running | Run `bun run lab:bootstrap`, start `bun run dev` in another terminal, then re-run `bun run lab:doctor`. |
| `The checkout already has a lab run in progress` | Stale `artifacts/verification/.active` lock dir | Confirm no `verify:all` process is active, then remove the empty `.active` folder. |
| `verify:all` exits `1` with `worktreeDirty: true` | Uncommitted edits in Git | Commit your changes and re-run `verify:all` with a fresh `--run-id`. |
| Playwright browser missing | Chromium not downloaded | Run `bun run browser:install` (Linux: `bun run browser:install --with-deps`) or set `WORKSHOP_CHROMIUM_PATH`. |
| Offline formal check (`verify:formal`) | No internet to fetch `tla2tools.jar` | Download TLA+ v1.7.4 `tla2tools.jar` once and pass `--jar /path/to/tla2tools.jar`. |

---

## 21. Environment Cleanup

- Stop the manual Next.js dev server with `Ctrl+C`.
- Stop the Compose PostgreSQL container: `bun run lab:down` (add `--volumes` if you want to wipe the local lab volume completely).
- Reset only synthetic database rows while keeping PostgreSQL running: `bun run lab:reset`.
- `bun run verify:all` automatically tears down its ephemeral Next.js process and Compose project/volume while preserving `artifacts/verification/`.

---

## 22. Optional Advanced Challenges

1. **Budget Release / Cancellation Transition:** Add a `CANCELLED` state for `APPROVED` requests with atomic `committed_budget_minor` decrement, reversal `financial_commitments` audit event, and updated `ProcurementApproval.tla` invariants.
2. **PostgreSQL Row-Level Security (RLS):** Enforce `INV-05` at the PostgreSQL session layer using `SET LOCAL app.current_tenant_id` policies and verify zero cross-tenant leakage even if a `WHERE tenant_id = ...` predicate is omitted.
3. **Adopt in Your Own Brownfield Repo:** Copy the 12 reusable templates from `starter-kit/` and follow `starter-kit/BROWNFIELD-ADOPTION-GUIDE.md`.

---

## 23. Post-Exercise Reference and Recovery

Finish and preserve your own attempt before comparing implementations. The reference edition is not an alternate branch in the participant checkout. It is a separate bundle that may be supplied only after the exercise and with explicit organizer authorization. Do not look for, generate, fetch or publish it as part of this lab. If authorized later, follow the organizer's separate reference instructions in a different directory.

The `checkpoint-*` refs are facilitator recovery material and are not guaranteed to exist in your participant bundle. To recover a clean baseline, clone your assigned bundle again using Section 4 in a different directory. Keep your original attempt and its evidence intact.

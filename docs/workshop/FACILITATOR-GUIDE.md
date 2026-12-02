# Presenter Runbook — PH-42 · 60 minutes · December 11, 2026

**Session:** *GrokBot for Enterprise Engineering Workflows: From Issue to Verified Pull Request* · Packt · 11:00–12:00 BRT · handoff to Debbie O’Brien at 12:00.

This runbook is the single source for running the session. Every command below was executed in a timed dry run on a freshly packaged starter bundle on Windows (Docker 29.8, Bun 1.4.5). The talk track is the speaker view (**S**) of the deck; the prompts are in [`slides/grokbot-profiles.md`](../../slides/grokbot-profiles.md) as **P1–P14**.

> **Integrity rule.** Every result carries one label: **historical** (recorded earlier, named by its commit), **expected** (what a check should show), **live** (only once the terminal shows it), **prepared** (verified reference, announced aloud) or **exercise** (built for a vote). A live check that cannot run is **BLOCKED**; one that fails stays **FAIL**.
>
> **Spoiler rule.** Do not show the adapter, the corrected sequence or the patch before slide 11 (`#/race`). The room hypothesis on slide 10 comes first.

![The hour at a glance](../diagrams/svg/session-gantt.svg)

---

## 1. One week before (T-7 days)

1. **Grok Bot account.** Confirm the plan includes Grok Bot and the desktop app signs in. Note the share hotkey of your streaming platform here: `__________`.
2. **Package the editions** from a clean checkout of the approved commit (use a separate worktree if your main checkout has local changes):

   ```powershell
   git worktree add ..\ph42-release <approved-commit>
   cd ..\ph42-release
   bun engineering/package-workshop.ts release-1211
   ```

   The packager refuses to build an edition that still contains fix vocabulary or broken links. Output: `artifacts/release/release-1211/{starter,guided,solution}.bundle` and `manifest.json`.
3. **Verify one bundle yourself** with the Participant Guide §4 block (Bash or PowerShell) in a scratch folder. Expect `Switched to a new branch 'fix/ph42-my-attempt'` and a clean status.
4. **Send to the organizer** only `starter.bundle`, `guided.bundle` and the matching `manifest.json`. The solution bundle stays with you.

## 2. The day before (T-1) — full timed rehearsal

Run sections 3–5 end to end with a stopwatch, including the five bot creations. Split targets: team created by **+8:00**, RED by **+12:00**, candidate committed by **+24:00**, verification read by **+31:00**, demo complete by **+34:00**. Then reset (section 8).

## 3. Machine setup (T-60 min) — exact PowerShell

```powershell
# Fixed folders
New-Item -ItemType Directory -Force C:\Labs\ph42-stage\bundles, C:\Labs\ph42-stage\prepared | Out-Null
Copy-Item <release-folder>\starter.bundle, <release-folder>\solution.bundle, <release-folder>\manifest.json C:\Labs\ph42-stage\bundles\

# Demo checkout from the starter bundle (run the Participant Guide §4 PowerShell block with
#   $bundleDir = 'C:\Labs\ph42-stage\bundles'; $lab = 'C:\Labs\ph42-stage\demo'),
# then rename the working branch for the stage:
git -C C:\Labs\ph42-stage\demo branch -m fix/ph42-my-attempt fix/ph42-live

# Reference checkout for the 11:35 timebox
git clone --branch workshop/solution --single-branch --no-tags C:\Labs\ph42-stage\bundles\solution.bundle C:\Labs\ph42-stage\reference

# Prepared fallback patch (one line: lock the cost center row in decide())
Copy-Item <authoring-checkout>\docs\workshop\ph42-minimal.patch C:\Labs\ph42-stage\prepared\ph42-minimal.patch

cd C:\Labs\ph42-stage\demo
Copy-Item .env.example .env
bun install --frozen-lockfile          # dry run: 41 s
bun run browser:install
bun run lab:bootstrap                  # dry run: 4 s with images cached
bun run lab:seed:ph42
git apply --check C:\Labs\ph42-stage\prepared\ph42-minimal.patch   # must print nothing
```

**Terminal 1** (leave running, not shared): `bun run dev` → `Ready` at `http://127.0.0.1:3000`.

**Terminal 2** (shared, 18–20 pt, in `C:\Labs\ph42-stage\demo`):

```powershell
bun run lab:doctor                     # "status":"pass", healthStatus 200, 401 anonymous
bun run verify:architecture            # pre-warm: the first run on a fresh machine took 73 s; warm runs take 7–8 s
git status --short                     # must print nothing
```

If port 55432 is already used by another lab database, either stop it (`docker compose down` in that checkout) or set `WORKSHOP_DB_PORT=55433`, `COMPOSE_PROJECT_NAME=ph42stage` and the matching port in `WORKSHOP_DATABASE_URL` in `.env` before `lab:bootstrap`.

**Browser** (shared when needed): open `http://127.0.0.1:3000/home`, scroll to **03 / Enter the lab**, under **Approver** click **Northstar Approver** (Northstar Industries · $25,000.00 limit). You land on `/dashboard` with two pending $7,000 requests.

## 4. Stage layout (T-15 min)

![Two monitors, one shared window](../diagrams/svg/stage-layout.svg)

1. Deck: open the published deck or `bun run slides:preview` → `http://127.0.0.1:4173/workshop/#/start`, press **F**, then **S**. Move the speaker view to monitor 2; it shows the talk track, the next slide and the pacing timer.
2. Grok Bot app: sidebar clean, the five hidden backups prepared (P1–P5 in `grokbot-profiles.md`), notifications off.
3. Close mail, chat and anything with `.env`, cookies or credentials on screen.
4. Share only the deck window. Switch the shared window explicitly for each demo step and back.

## 5. Running order — what to do, type and expect

| BRT | Slide | Action (prompt) | Expected | Cap / fallback |
| --- | --- | --- | --- | --- |
| 11:00 | 1 `start` | Reset the speaker-view timer. | Title and cast. | — |
| 11:01 | 2 `follow-along` | Read the follow-along lines; the organizer answers file requests in chat. | Room knows how to start. | Don’t troubleshoot on stage. |
| 11:03 | 3 `trust` | Click **Start 30 s timer**. | Votes 0/1/2. | Show of hands. |
| 11:05 | 4 `incident` | Prepared capture; say so. | Two approvals, −$4,000. | — |
| 11:06 | 5 `trust-pyramid` | 5 × → | Five layers. | `#/trust-pyramid/4` |
| 11:08 | 6 `procurement-hub` | Read the contract. | 409 keeps the request pending. | — |
| 11:09 | 7 `boundaries` | → then Terminal 2: `bun run verify:architecture` | `"status": "pass"` (7–8 s warm). | Stalls → BLOCKED, continue. |
| 11:11 | 8 `live-demo` | Grok Bot: `Ctrl+N` → name, shape, color → **Create** → paste **P1**…**P5**; don’t wait for replies. Back to deck, 5 × →. | Five bots, five role messages sent. | >90 s on one bot → **Hidden Bots → Show in sidebar** its backup, say so. At 11:19 move on. |
| 11:19 | 9 `reproduce` | `Ctrl+Shift+N`, add the five bots, send **P6** then **P7**. Terminal 2: `bun run ph42:reproduce`; refresh the browser. Paste **P8** into the group. | Exit `1`, `[200, 200]`, committed `1400000`, available `-400000`, `INV-01`,`INV-02` (2 s). | Fails to start → BLOCKED, teach from the historical slide. |
| 11:23 | 10 `hypothesis` | **Start 90 s timer**; paste **P9** to PH Engineer (window not shared). | Hypotheses in chat. | Template sentence in the notes. |
| 11:26 | 11 `race` | 3 × → | Two reads, two posts, −$4,000. | `#/race/2` |
| 11:28 | 12 `runtime` | 3 × → | Lock, wait, 409, $3,000 left. | `#/runtime/2` |
| 11:30 | 13 `agent-loop` | Read Engineer’s diff. 11:32 no diff → **P10**. Apply the diff, or at 11:35 `git apply C:\Labs\ph42-stage\prepared\ph42-minimal.patch` (announce **P14**). `git commit -am "Serialize approvals on the cost center row"`, `git rev-parse --short HEAD` aloud. → once. Loop commands (section 6). | One file changed, clean status; loop iteration passes (8 s). | Never present the prepared patch as the bot’s output. |
| 11:35 | 14 `verify-live` | `bun run ph42:reproduce --isolated`; → → ; `bun --bun vitest run tests/security -t "role revocation"`; → ; optional `bun run test:security`. Send **P11**, **P12**. | Exit `0`, `[200, 409]` INSUFFICIENT_BUDGET, committed `700000`, available `300000`, 1 commitment, 1 approval event (≈2 s). Revocation test passes. Full suite: 4/5, INV-04 key-reuse fails → a finding. | API/DB down → BLOCKED, open the prepared summary named by commit. |
| 11:42 | 15 `run-harness` | Send **P13**; copy `.github/pull_request_template.md` to a local draft; 6 × → . | Draft PR names one commit and the open INV-04 finding. | Don’t start `verify:all` here. |
| 11:45 | 16 `review` | **Start 30 s timer**, read one answer, → . | Expected **HOLD** (`…bed` vs `…f4e`). | 15 s pause. |
| 11:48 | 17 `optional-extension` | Prepared TLC summary; → . | Exit 12 counterexample; exit 0, 225 states. | **First cut** when behind. |
| 11:51 | 18 `your-path` | Walk the four steps. | Profiles are names, not branches. | “Section 16 of your guide.” |
| 11:53 | 19 `takeaways` | Read the template path. | — | — |
| 11:55 | 20 `questions` | Q&A until 11:59, handoff line, stop sharing at 12:00. | — | Handoff at 11:59 regardless. |

![What to do when a live step stalls](../diagrams/svg/fallback-tree.svg)

## 6. Bounded loop check (slide 13)

```powershell
$stageRun = 'stage-ph42-' + (Get-Date -Format 'yyyyMMdd-HHmmss')
bun engineering/loop-runner.ts init --issue PH-42 --run-id $stageRun --max-iterations 3 --max-consecutive-failures 2
bun run loop:run --run-id $stageRun --stage architecture --hypothesis "The candidate preserves module boundaries" --cmd "bun run verify:architecture"
bun run loop:status --run-id $stageRun
```

Open `artifacts/loop/<run-id>/handoff.md`. One recorded command uses one iteration; repeating the same failing command without a new hypothesis is refused.

## 7. What the dry run proved (and what it means on stage)

| Check on the minimal patch | Result | Say on stage |
| --- | --- | --- |
| `ph42:reproduce --isolated` | exit 0, `[200, 409]`, $3,000 left | “The budget race is fixed on this commit.” |
| `tests/security -t "role revocation"` | pass | “Replay after a role change returns 403.” |
| `test:security` (full) | 4/5; INV-04 key reuse with a different payload fails | “Security has one open finding; it goes back to Engineer.” |
| `test:concurrency` (full) | budget tests pass; INV-03/INV-04 same-key retry tests fail | “The retry contract is the next slice, not this commit.” |

This is why the verdict slide is a **HOLD**: the race is fixed, the evidence is honest, and the remaining findings are named.

## 8. Reset between rehearsals

```powershell
cd C:\Labs\ph42-stage\demo
git switch workshop/starter; git branch -D fix/ph42-live; git switch -c fix/ph42-live
bun run lab:reset; bun run lab:seed:ph42
```

In Grok Bot, delete or hide the rehearsal bots and the group (keep the hidden backups). Close and reopen the speaker view to reset its timer.

## 9. Evidence windows (prepared, named by commit)

| Label | File under `artifacts/` (authoring checkout) | Point at |
| --- | --- | --- |
| Historical | `verification/starter/phase04-starter-proof/summary.md` | Starter `5377971`: two approvals, two commitments. |
| Prepared | `verification/solution/phase06-solution-verified/summary.md` | Reference `6ba0bed`: PH-42 snapshot, security, cleanup. |
| Exercise | `verification/solution/ux-vs-00b-67d5f4e/summary.md` | Security pass on `67d5f4e`, used only for the vote. |
| Prepared | `formal/phase06-tlc-verified/summary.md` | `6ba0bed`: both configurations and the counterexample. |

## 10. After the session

1. Stop `bun run dev` (`Ctrl+C`) and run `bun run lab:down`.
2. Share only `starter.bundle`, `guided.bundle`, the matching `manifest.json`, the Participant Guide and `starter-kit/`.
3. The reference edition (`workshop/solution`) is shared only after the exercise, as a separate bundle, with explicit organizer authorization. `checkpoint-*` refs, this runbook and the bot profiles stay with the presenter.

# Facilitator Guide — 60-Minute Live Workshop Runbook

**Session:** *GrokBot for Enterprise Engineering Workflows: From Issue to Verified Pull Request*  
**Event:** Packt Advanced Workshop · December 11, 2026 · 11:00–12:00 BRT · handoff to Debbie O’Brien at 12:00  
**Audience:** Principal/Staff Engineers, Architects, Tech Leads, Engineering Managers

Glau operates the local Windows lab and makes the human review decision. Project the audience deck. Keep the speaker view (**S**) and the [five bot profiles](../../slides/grokbot-profiles.md) on the reading screen. The [talk track](../../slides/presenter-guide.md) is embedded in the published deck; the bot profiles are never copied into it.

> **Integrity rule:** Never present a pre-captured or rehearsal artifact as a live result. Every result on stage carries one label: **historical** (recorded earlier, named by its SHA), **expected** (what a check should show), **live** (only after it appears in the terminal), **prepared** (verified reference, announced aloud) or **exercise** (built for a vote). A live check that cannot run is **BLOCKED**; a live check that fails stays **FAIL**.

> **Spoiler rule:** Participants form their own hypothesis before seeing any design. Do not show the adapter, the corrected trace or the reference diff, or describe the mechanism of the fix, before slide 11 (`#/race`). The room hypothesis on slide 10 comes first.

---

## 1. Pre-Session Checklist (T-60 to T-10 min)

1. **Participant distribution.** Confirm with the organizer that `starter.bundle`, `guided.bundle` and the matching `manifest.json` have been delivered through the approved channel. Verify one bundle yourself with the Participant Guide §4 block in a scratch directory. The reference edition is **not** part of this distribution.
2. **Demo checkout** on `workshop/starter`: copy `.env`, then `bun install --frozen-lockfile`, `bun run browser:install`, `bun run lab:bootstrap`, `bun run lab:seed:ph42`, and keep `bun run dev` running at `http://127.0.0.1:3000`. Create the working branch `fix/ph42-live`.
3. **Verified reference checkout** in a separate directory, for the 11:35 timebox. Record its SHA.
4. **Caches:** `postgres:18.7` and `eclipse-temurin:21-jre-alpine` pulled; `artifacts/.cache/tla2tools-1.7.4.jar` present.
5. **Grok Bot:** signed in, sidebar clean, five hidden backups prepared as described in `grokbot-profiles.md`. Do **not** pre-create the five stage bots; they are created live on slide 8.
6. **Deck:** `bun run slides:verify`, then open the GitHub Pages deck or `bun run slides:preview` at `#/start`, and press **F** and **S**. The speaker view's pacing timer follows each slide's `data-timing`.
7. **Windows, in this order:** deck (shared), Grok Bot, terminal at the demo checkout (18–20 pt), browser at `http://127.0.0.1:3000` signed in as `northstar-approver`, evidence summaries (§3). Keep `.env`, cookies and credentials off-screen.

---

## 2. Running Order (20 slides, 60 minutes)

| BRT | Slide | Operator action | Expected result |
| --- | --- | --- | --- |
| 11:00–11:01 | 1 `#/start` | Welcome. | Title and five bots on screen. |
| 11:01–11:03 | 2 `#/follow-along` | Explain bundle + manifest and Participant Guide §4 before any repository is shown. | Room knows how to start, or to follow the screen. |
| 11:03–11:05 | 3 `#/trust` | Vote: how many approvals should succeed? 30 s timer. | Answers in chat; you expect one. |
| 11:05–11:06 | 4 `#/try-the-app` | Prepared reference capture. | $3,000 left in Engineering. |
| 11:06–11:08 | 5 `#/trust-pyramid` | Five fragments. | Five layers named. |
| 11:08–11:09 | 6 `#/procurement-hub` | Acceptance contract INV-01/INV-02. | Equation read. |
| 11:09–11:11 | 7 `#/boundaries` | Run `bun run verify:architecture` live. | `"status":"pass"`, five fixtures rejected. |
| 11:11–11:19 | 8 `#/live-demo` | **Live demo starts.** Create PH Lead, Engineer, Quality, Security, Platform. One fragment per bot. | Five bots with role messages sent. |
| 11:19–11:23 | 9 `#/reproduce` | Kickoff to PH Lead. Run `bun run ph42:reproduce` on the starter **live**; refresh the app. Slide capture is **historical** `5377971`. | Exit `1`, `[200, 200]`, `-400000` available. |
| 11:23–11:26 | 10 `#/hypothesis` | Room hypothesis with the 90 s timer. Paste Participant Guide §14 prompt to PH Engineer. | Testable sentences in chat, before any code. |
| 11:26–11:28 | 11 `#/race` | Authorized technical comparison begins: starter interleaving. | Two reads, two commits, −$4,000. |
| 11:28–11:30 | 12 `#/runtime` | Reference design trace (auto-animates from slide 11). | Lock, commit, decide; $3,000 left. |
| 11:30–11:35 | 13 `#/agent-loop` | Apply and commit Engineer’s patch; read the candidate SHA; one bounded loop check. **11:35 timebox.** | Candidate committed, clean worktree. |
| 11:35–11:42 | 14 `#/verify-live` | `bun run ph42:reproduce --isolated` and `bun run test:security` on the candidate SHA. Slide shows **expected** values. | `[200, 409]`, `700000` committed, one commitment; revocation returns 403. |
| 11:42–11:45 | 15 `#/run-harness` | Feature Map, Platform packet, local draft PR. **Demo complete.** | Packet bound to one SHA; PR not pushed. |
| 11:45–11:48 | 16 `#/review` | **Exercise** vote: approve or hold? 30 s timer. | Expected answer **HOLD**: security ran on `67d5f4e`, not `6ba0bed`. |
| 11:48–11:51 | 17 `#/optional-extension` | **Prepared** TLC summary. First slide to cut if behind. | Exit 12 counterexample; exit 0 with 225 states. |
| 11:51–11:53 | 18 `#/your-path` | Starter profile → own commit → solution profile → local draft PR. | Room knows its own verification path. |
| 11:53–11:55 | 19 `#/takeaways` | Feature Map template. | One template per team. |
| 11:55–12:00 | 20 `#/questions` | Q&A until 11:59, then hand off to Debbie. | Stage released at 12:00. |

### Agent task prompt (slide 10)

Paste [Participant Guide §14](PARTICIPANT-GUIDE.md#14-agent-task-prompt) unchanged into PH Engineer’s chat, followed by the sanitized live RED excerpt. It asks the agent to form and test its own hypothesis and to propose the smallest defensible change. Do not add implementation hints, and do not share Engineer’s reply until slide 11.

### Verification commands (slides 13–14)

```bash
bun run check:static
bun run ph42:reproduce --isolated
bun run test:concurrency
bun run test:security
```

Read the candidate SHA aloud before the first command. Announce each result only after it appears in the terminal.

---

## 3. Evidence Windows

Open these sanitized summaries from the authoring checkout before sharing. Name the label and the SHA each time you show one.

| Label | File under `artifacts/` | What to point at |
| --- | --- | --- |
| Historical | `verification/starter/phase04-starter-proof/summary.md` | Starter `5377971`, two successful approvals and two commitments. |
| Prepared | `verification/solution/phase06-solution-verified/summary.md` | Reference `6ba0bed`, PH-42 database snapshot, security regressions and cleanup. |
| Exercise | `verification/solution/ux-vs-00b-67d5f4e/summary.md` | A real passing security check on `67d5f4e`, paired with `6ba0bed` only for the vote. |
| Prepared | `formal/phase06-tlc-verified/summary.md` | `6ba0bed`, both configurations, bounds and the seven-state counterexample. |

---

## 4. Run One Bounded Check (slide 13)

In the demo checkout, choose a fresh run ID each time.

```powershell
$stageRun = 'stage-ph42-' + (Get-Date -Format 'yyyyMMdd-HHmmss')
bun engineering/loop-runner.ts init --issue PH-42 --run-id $stageRun --max-iterations 3 --max-consecutive-failures 2
bun run loop:run --run-id $stageRun --stage architecture --hypothesis "The candidate preserves module boundaries" --cmd "bun run verify:architecture"
bun run loop:status --run-id $stageRun
```

Read `artifacts/loop/<run-id>/handoff.md`. Each recorded command uses one iteration. The runner also checks elapsed time, consecutive failures, protected paths and repeated failing fingerprints.

---

## 5. Recovery Checkpoints (facilitator-only)

The `checkpoint-*` refs are facilitator recovery material. They are not shared with participants and are not guaranteed to exist in a participant bundle.

| Tag | State | When to use |
| --- | --- | --- |
| `checkpoint-00-starter` | Clean runnable `workshop/starter` with the PH-42 defect | Demo checkout gets messy before slide 9 |
| `checkpoint-01-reproduced` | Starter + recorded reproduction context | Reproduction command stalls |
| `checkpoint-02-harness-ready` | Verified harness, feature maps, loop runner | Jump to the patch segment |
| `checkpoint-03-implementation` | Reference fix + migration `0003` | 11:35 timebox with the live patch pending |
| `checkpoint-04-runtime-verified` | Reference + suites + formal check | Jump to the evidence packet |
| `checkpoint-05-pr-ready` | Reference + CI/PR governance | Final showcase and Q&A |

Historical checkpoint tags predate the promoted UI; read the SHA aloud and label the result **prepared**.

---

## 6. Fallback Matrix

| Risk | Signal | Immediate action |
| --- | --- | --- |
| Bot creation stalls | More than 90 s for one bot | Unhide that role’s backup, say so aloud, continue. At 11:19 move on regardless. |
| Grok Bot outage | Auth error or no replies | Read the roles from slide 8, mark bot steps BLOCKED, run every command yourself. |
| Live patch pending | 11:35 | “The live change is still pending. I’m switching to our verified reference and reading its commit now.” |
| Docker or database stalls | `lab:doctor` exits `2` | Mark the live check BLOCKED and open the matching prepared summary, naming its SHA and date. |
| Running behind at 11:45 | Less than 15 min left | Keep the PR vote and Q&A. Cut slide 17 and shorten slide 18. |

---

## 7. Post-Session Cleanup and Sharing

1. Stop `bun run dev` (`Ctrl+C`) and run `bun run lab:down`.
2. Verify no private notes, `.env`, or raw traces were committed.
3. Share only participant-safe material: the approved `starter.bundle` and `guided.bundle` with their matching `manifest.json`, `PARTICIPANT-GUIDE.md`, and `starter-kit/`.
4. The reference edition (`workshop/solution`) is **not** shareable by default. It may be supplied only after the exercise, as a separate bundle, with explicit organizer authorization. `checkpoint-*` refs, this guide, the presenter notes and the bot profiles stay facilitator-only.

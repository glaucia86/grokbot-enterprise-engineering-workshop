# Workshop slides

Twenty Reveal.js slides follow **PH-42** from a live $4,000 budget overrun to a review of the corrected PostgreSQL transaction. Participants start from their own isolated bundle, predict the outcome of two concurrent approvals, write a hypothesis before any code is shown, and decide whether evidence from two different commits supports a merge.

## View the deck

- **Local preview.** With Bun 1.4.5 and the checkout available, run `bun run slides:preview` and open `http://127.0.0.1:4173/workshop/`.
- **Talk track (EN + PT-BR notes).** Press **S** in the published deck or the local preview to open the speaker view. Each slide has a BRT time slot, a `data-timing` budget for the speaker-view pacing timer, a fragment count, spoken English with a Portuguese translation, expected observations, recovery cues and a cut if you are late.
- **Audience moments.** `#/follow-along` (bundle setup), `#/trust` (opening vote), `#/hypothesis` (room hypothesis) and `#/review` (merge decision). The vote slides have an on-slide countdown button. Use the right arrow to reveal the next step.
- **Live demo.** `#/live-demo` marks the start of the demo (11:11–11:45 BRT): five bots are created on stage, and a LIVE DEMO badge tracks the six stations through `#/run-harness`.
- **Verify the build and the responsive layout:**

```bash
bun install --frozen-lockfile
bun run browser:install
bun run slides:verify
```

The [speaker guide](presenter-guide.md) is embedded in the deck as Reveal notes, so it is public wherever the deck is published. The [bot setup prompts](grokbot-profiles.md) stay private: the build copies only its explicit asset list, including the self-hosted Space Grotesk, Inter and Geist Mono fonts (SIL Open Font License).

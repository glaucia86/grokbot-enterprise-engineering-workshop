# Release the self-guided lab

The guide is served from `site/`. The **Self-guided lab** workflow verifies the guide and retains the two files for the versioned GitHub Release. Slides have a separate preview workflow.

## Prepare the candidate

1. Update the release version together in the three guides, the README and the **Self-guided lab** workflow. The local check uses `lab-v1.0.0` by default. Set `LAB_RELEASE_TAG` to check a newer version.
2. Run `bun install --frozen-lockfile`, `bun run browser:install` and `bun run site:verify`. On Ubuntu, use `bun run browser:install --with-deps` if needed.
3. From a clean commit with full Git history, run `bun engineering/package-workshop.ts lab-v1-0-0 --starter-only`. The output is `artifacts/release/lab-v1-0-0/`. Open the starter in a fresh clone. Confirm the manifest SHA, single Git commit, MIT license, and absence of facilitator files and the reference implementation.
4. Rehearse the setup on Windows with PowerShell, macOS and Ubuntu, each with its own local Docker environment. Exercise an app journey and the candidate checks. Confirm the evidence stays on disk after cleanup. Record the OS, bundle commit and check outcomes for review.

## Publish after review

1. Dispatch **Self-guided lab** from the approved `main` commit with **publish** off, and download the resulting starter artifact. Check that the manifest's `source` is the approved commit. Review the guide, license coverage and package contents.
2. With publication authorized, create the Release tag at that commit and attach `starter.bundle` and `manifest.json`. Those are the only downloadable lab assets. GitHub also provides its standard source archives, while the lab guide points directly to the starter bundle.
3. Dispatch **Self-guided lab** from the same `main` commit with **publish** on. The workflow checks the public Release downloads before deploying the guide to the existing Pages environment.
4. In a signed-out session, open the Pages home, check all three languages and download both assets. Keep previous release tags and assets available so learners can finish their existing attempts.

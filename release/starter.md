# Procurement Hub Lab — Starter

This checkout contains the local Procurement Hub app and its PH-42 budget approval exercise. Follow the self-guided lab in your preferred language.

**Start here** · [Português](https://glaucia86.github.io/grokbot-enterprise-engineering-workshop/pt-br/) · [Español](https://glaucia86.github.io/grokbot-enterprise-engineering-workshop/es/) · [English](https://glaucia86.github.io/grokbot-enterprise-engineering-workshop/en/)

## Local setup

You need Git, Bun 1.4.5 and Docker Compose v2. Copy `.env.example` to `.env` with `Copy-Item .env.example .env` in PowerShell or `cp .env.example .env` in Bash or zsh.

```shell
bun install --frozen-lockfile
bun run lab:bootstrap
bun run dev
```

Keep the dev server running and open [Procurement Hub](http://127.0.0.1:3000/home). In a second terminal, run `bun run lab:doctor` to confirm the app and database are ready.

Read the [incident](doc-specs/03-demo-issue-42.md) and the approval contract in [SPEC.md](SPEC.md). Make changes on your own branch. When you're done, stop the dev server with Ctrl+C and run `bun run lab:down` to stop the database.

Original code is licensed under [MIT](LICENSE).

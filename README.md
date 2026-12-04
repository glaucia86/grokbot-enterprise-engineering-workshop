# Procurement Hub Lab

Investigate a budget approval incident, verify a fix, and prepare a pull request at your own pace. Procurement Hub is a local training app with synthetic purchasing data.

**Start the lab** · [Português](https://glaucia86.github.io/grokbot-enterprise-engineering-workshop/pt-br/) · [Español](https://glaucia86.github.io/grokbot-enterprise-engineering-workshop/es/) · [English](https://glaucia86.github.io/grokbot-enterprise-engineering-workshop/en/)

Two purchase requests for US$7,000 share a US$10,000 budget. In PH-42, both approvals went through. Your task is to protect the budget while preserving the approval, audit, and tenant-isolation rules.

![Procurement Hub dashboard showing cost-center budgets and the approval inbox](docs/media/procurement-hub.webp)

## Before you start

You'll need basic Git and terminal skills, a code editor, Git 2.40+, Bun 1.4.5, and Docker Compose v2. The guide helps you download the versioned starter from [GitHub Releases](https://github.com/glaucia86/grokbot-enterprise-engineering-workshop/releases/tag/lab-v1.0.0) and run it on Windows, macOS, or Ubuntu. The starter has its own Git history. Start there to work through PH-42 before reading the implementation in this repository.

## Project resources

- [Product requirements](PRD.md) · [Architecture and contracts](SPEC.md) · [Glossary](docs/domain/GLOSSARY.md)
- [Reusable engineering starter kit](starter-kit/README.md) · [Maintainer release notes](doc-specs/08-online-workshop.md)

Original code is licensed under [MIT](LICENSE). The original lab guide is licensed under [CC BY 4.0](LICENSE-DOCS.md).

Created by [Glaucia Lemos](https://github.com/glaucia86). Inspired by Lauren Tan's [*All Code Is Slop (Except Mine)*](https://www.youtube.com/watch?v=O_zcc6Xl12g) and [`pstack`](https://github.com/cursor/plugins/pstack). [Artwork credits](slides/assets/credits.txt) · [Bloub license](slides/assets/bloub-license.txt)

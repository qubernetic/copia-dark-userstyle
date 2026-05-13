# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

`copia-dark-userstyle` — an unofficial community dark theme for [Copia Automation](https://app.copia.io), delivered as a Stylus browser-extension userstyle. Owned by the `qubernetic` GitHub organization. The palette is brand-faithful: derived from the publicly available `docs.copia.io` dark mode.

## Quick commands

Once the build pipeline is added in PR #1, these npm scripts will be available:

- `npm run build` — bundle `src/` into `dist/copia-dark.user.css`
- `npm run watch` — incremental rebuild on src/ changes
- `npm run lint` / `npm run lint:fix` — stylelint
- `npm run verify` — lint + build + `dist/` drift check (mirror of CI)
- `npm run extract-tokens` — Playwright scrape of `docs.copia.io` palette → `references/copia-design-tokens.json` (manual run only, not scheduled)
- `npm run generate-palette` — deterministic JSON → `src/_palette.css`
- `npm run auth-setup` — Playwright headed-browser SSO login flow; saves session to `auth/storage-state.json` (gitignored)
- `npm run inspect` — Playwright headless inspection of `app.copia.io` using saved session; dumps to `samples/` (gitignored)

## Architecture

```
src/copia-dark.user.css       # UserCSS metadata + @-moz-document wrapper, @imports partials
src/_palette.css              # GENERATED from references/copia-design-tokens.json — do not hand-edit
src/_*.css                    # Hand-authored partials: _layout, _components, _diff-view, _syntax, ...

references/                   # COMMITTED — public-data extraction artifacts
  copia-design-tokens.json    # W3C DTCG-format paint tokens
  docs-dark-screenshot.png    # Visual reference (public data, OK to commit)
  EXTRACTION.md               # How the palette was derived (provenance + fair-use note)

scripts/                      # Node ESM, run via npm
  build.mjs
  extract-tokens.mjs
  generate-palette.mjs
  auth-setup.mjs
  inspect.mjs

dist/copia-dark.user.css      # COMMITTED build output — the raw GitHub URL points here
docs/adr/                     # Architecture Decision Records

auth/                         # 🔒 GITIGNORED — Playwright storage state (live session cookies)
samples/                      # 🔒 GITIGNORED — captured app.copia.io HTML + PNG dumps
.env                          # 🔒 GITIGNORED — loaded via Node --env-file=.env
.env.example                  # COMMITTED — template (paths only, never secrets)
```

## Workflow rules (enforced)

This project follows the **`git-workflow` skill** exactly. Before any git operation, invoke that skill.

Summary:

- **Gitflow** branches: `main`, `develop`, `feature/<issue>-<slug>`, `fix/<issue>-<slug>`, `hotfix/<issue>-<slug>`, `release/<version>`
- **Conventional Commits** required (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`, `style:`, `perf:`, `ci:`, `build:`, `revert:`)
- **Issue-driven**: every branch ties to a GitHub Issue; PR body says `Closes #<n>`
- **PR-only merges** into `main`/`develop`, always `--no-ff`
- **No AI co-author signatures** in commit messages
- **Semantic Versioning** + Keep-a-Changelog 1.1.0

## Decisions

Foundational decisions (license, tooling, workflow, palette source, etc.) are recorded in [`docs/adr/0001-bootstrap-decisions.md`](docs/adr/0001-bootstrap-decisions.md). Read this when you encounter "why did we choose X?" questions before assuming a refactor is justified. New significant decisions get their own numbered ADR.

## Communications

- **Maintainer language**: Hungarian (the user prefers Hungarian replies in chat)
- **Public-facing artefacts** (README, CONTRIBUTING, SECURITY, code comments, commits, PRs, issues, ADRs): English

## Forbidden

- Do not commit anything from `auth/`, `samples/`, `.env`, or `HANDOFF.md` — they are gitignored for a reason.
- Do not hand-edit `src/_palette.css` — it is generated. Edit `references/copia-design-tokens.json` and run `npm run generate-palette`.
- Do not add `outline: none` or otherwise strip focus indicators anywhere in the CSS.
- Do not introduce external URLs in CSS property values (e.g., `background: url("https://...")`) — supply-chain risk and selector-based leak vector. Only `data:` URIs are permitted.
- Do not propose `--no-verify`, `--no-gpg-sign`, force-push, or any deviation from the git-workflow rules without explicit user instruction.
- Do not propose Husky / commitlint / PR-title-check Actions for this repo — the maintainer relies on personal discipline (see `feedback-solo-loose-enforcement` memory).

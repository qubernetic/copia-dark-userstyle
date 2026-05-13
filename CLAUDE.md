# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

`copia-dark-userstyle` — an unofficial community dark theme for [Copia Automation](https://app.copia.io), delivered as a Stylus browser-extension userstyle. Owned by the `qubernetic` GitHub organization. The palette is brand-faithful: derived from the publicly available `docs.copia.io` dark mode.

## Quick commands

All dev work runs inside the project's Docker container — the host stays clean per [ADR 0002](docs/adr/0002-containerized-dev-workflow.md). After first-time `just setup`:

- `just dev` — start the persistent dev container (detached)
- `just shell` — drop into a bash shell inside it
- `just build` — bundle `src/` into `dist/copia-dark.user.css`
- `just watch` — incremental rebuild on src/ changes
- `just lint` / `just lint-fix` — stylelint
- `just verify` — lint + build + `dist/` drift check (mirror of CI)
- `just extract-tokens` — Playwright scrape of `docs.copia.io` palette → `references/copia-design-tokens.json` (manual run only, not scheduled)
- `just generate-palette` — deterministic JSON → `src/_palette.css`
- `just auth-setup` — Playwright headed-browser SSO login flow; saves session to `auth/storage-state.json` (gitignored)
- `just inspect` — Playwright headless inspection of `app.copia.io` using saved session; dumps to `samples/` (gitignored)
- `just down` / `just clean` — stop the container (clean also removes named volumes)

The `npm run …` scripts in `package.json` remain the source of truth; `just` is a thin facade that runs them inside the container. **Never run `npm install` / `npm ci` directly on the host.**

## Architecture

```
src/copia-dark.user.css       # UserCSS metadata + @-moz-document wrapper, @imports partials
src/_palette.css              # GENERATED from references/copia-design-tokens.json — do not hand-edit
src/_*.css                    # Hand-authored partials: _layout, _components, _diff-view, _syntax, ...

references/                   # COMMITTED — public-data extraction artifacts
  copia-design-tokens.json    # W3C DTCG-format paint tokens
  docs-dark-screenshot.png    # Visual reference (public data, OK to commit)
  EXTRACTION.md               # How the palette was derived (provenance + fair-use note)

scripts/                      # Node ESM, run inside the container via just
  build.mjs
  extract-tokens.mjs
  generate-palette.mjs
  auth-setup.mjs
  inspect.mjs

dist/copia-dark.user.css      # COMMITTED build output — the raw GitHub URL points here
docs/adr/                     # Architecture Decision Records

Dockerfile                    # node:24-alpine + git + bash; runs npm ci at image-build time
docker-compose.yml            # `node` service definition
docker-compose.dev.yaml       # dev overlay: bind-mount + named volumes for node_modules and ~/.npm
.dockerignore                 # excludes .git/, auth/, samples/, transient notes
justfile                      # dev facade — `just setup`, `just verify`, etc. See ADR 0002.
.devcontainer/devcontainer.json # VS Code Dev Containers integration
.envrc.example                # COMMITTED — direnv template (.envrc is gitignored)

auth/                         # 🔒 GITIGNORED — Playwright storage state (live session cookies)
samples/                      # 🔒 GITIGNORED — captured app.copia.io HTML + PNG dumps
.env                          # 🔒 GITIGNORED — loaded via Node --env-file=.env
.env.example                  # COMMITTED — template (paths only, never secrets)
.envrc                        # 🔒 GITIGNORED — direnv per-checkout env (paths only, never secrets)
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

- Do not commit anything from `auth/`, `samples/`, `.env`, `.envrc`, or `HANDOFF.md` — they are gitignored for a reason.
- Do not hand-edit `src/_palette.css` — it is generated. Edit `references/copia-design-tokens.json` and run `just generate-palette`.
- Do not install dev dependencies on the host (`npm install` / `npm ci`). All dev work runs inside the Docker container — see [ADR 0002](docs/adr/0002-containerized-dev-workflow.md).
- Do not add `outline: none` or otherwise strip focus indicators anywhere in the CSS.
- Do not introduce external URLs in CSS property values (e.g., `background: url("https://...")`) — supply-chain risk and selector-based leak vector. Only `data:` URIs are permitted.
- Do not propose `--no-verify`, `--no-gpg-sign`, force-push, or any deviation from the git-workflow rules without explicit user instruction.
- Do not propose Husky / commitlint / PR-title-check Actions for this repo — the maintainer relies on personal discipline (see `feedback-solo-loose-enforcement` memory).

# ADR 0001 — Foundational bootstrap decisions

- **Status**: Accepted
- **Date**: 2026-05-12
- **Deciders**: Csaba Biró (Qubernetic owner)
- **Process**: Resolved via the `grill-me` skill over a single planning conversation, before any code was written.

## Context

This is a brand new project: an unofficial dark theme for [Copia Automation](https://app.copia.io), delivered as a [Stylus](https://add0n.com/stylus.html) browser-extension userstyle. Before writing any CSS, we resolved 11 foundational design and process questions to give the project a stable spine.

This ADR records those decisions and their rationale, so future contributors — and future Claude Code sessions — can understand *why* the project is shaped as it is, and do not waste time re-litigating settled ground without new evidence.

## Decisions

### 1. Target and scope

- **What we style**: `app.copia.io` (Copia Automation web UI). Scope is enforced via `@-moz-document domain("app.copia.io")`.
- **What we do not style**: `docs.copia.io` (already has its own dark mode), marketing pages, third-party identity-provider login UIs. The `app.copia.io/user/login/sso` page is in scope only because it shares the app.copia.io domain.
- **Variants**: Dark mode only. No light variant is planned. If light is wanted later, it can be added via `prefers-color-scheme` or shipped as a separate userstyle.

**Rationale**: Copia Automation ships only a light theme; evening/night work is fatiguing. Tight scope (one app, one mode) ships faster and degrades more predictably than a generic theme library.

### 2. Repository identity

- **Name**: `copia-dark-userstyle` (not `copia-stylus-css` — that name conflated the Stylus *extension* with the Stylus *preprocessor*).
- **Owner**: `qubernetic` GitHub org, owned by the maintainer.
- **Visibility**: Public from day one.

**Rationale**: `<target>-dark-userstyle` is the dominant naming convention in the Stylus community (e.g., `StylishThemes/GitHub-Dark`, `narkoleptik/youtube-dark`). Hosting under `qubernetic` aligns with the existing `qubernetic/copia-cli` and creates a recognisable family of third-party Copia tools. Public from day one because there is no proprietary content; the project's asset is the install URL on `raw.githubusercontent.com`.

### 3. License

- **`AGPL-3.0-only`** — single license, no commercial dual.

**Considered alternatives**:

- `GPL-3.0-or-later` — the userstyle community default. **Rejected** because it diverges from `qubernetic/copia-cli`'s AGPL-3.0 baseline.
- `MIT` — broadest adoption. **Rejected** because it permits closed-source forks.
- Dual `AGPL-3.0` + commercial (mirroring `copia-cli`). **Rejected** because nobody buys a commercial license for a CSS userstyle; an unused `LICENSE-COMMERCIAL.md` is just noise.

**Rationale**: Brand consistency within `qubernetic`. AGPL-3.0 is also compatible with `userstyles.world` (Phase 2 distribution target). The AGPL "network use" clause is irrelevant to CSS but causes no functional harm.

### 4. Authoring format

- **Plain UserCSS** (`.user.css`) with a UserCSS metadata block at the top.
- **PostCSS** bundles `@import`-ed partials into a single `dist/copia-dark.user.css`.
- **No Stylus preprocessor** despite the Stylus *extension* name — the Stylus language and the Stylus browser extension are unrelated projects that happen to share a name.

**Considered alternatives**:

- Single hand-authored `.user.css`. **Rejected** because a full Copia theme will exceed 1000 lines; partitioning by concern (`_palette`, `_layout`, `_diff-view`, ...) is worth a build step.
- Sass / Stylus preprocessor. **Rejected** because modern CSS (custom properties, native nesting, `@layer`) covers every preprocessor feature we need, with no extra maintenance cost.

### 5. Build and tooling stack

| Component | Choice | Rationale |
|---|---|---|
| Node | **24 LTS** | Latest active LTS at project inception |
| Package manager | **npm** | Zero ceremony; small dep tree (~5 packages) |
| Bundler | **PostCSS** + `postcss-import` | Preserves UserCSS metadata comments; industry standard |
| Linter | **stylelint** + `stylelint-config-standard` | De facto standard; broad IDE support |
| Formatter | `stylelint --fix` (no Prettier) | Prettier's CSS support is weak; one less dependency |
| Editor config | **EditorConfig** | Cross-editor consistency |
| Env loading | Native Node `--env-file=.env` | Available since Node 21 stable; no `dotenv` dep |
| CI | **GitHub Actions** | Free for public repos; native to GitHub |
| Cross-platform | **All scripts in Node** | Maintainer dev env is Windows ↔ Aurora Linux; avoid `.sh`/`.ps1` |

### 6. Workflow

This project enforces the rules of the `git-workflow` skill exactly:

- **Gitflow** branches: `main`, `develop`, `feature/<issue>-<slug>`, `fix/<issue>-<slug>`, `hotfix/<issue>-<slug>`, `release/<version>`.
- **Conventional Commits** required.
- **Issue-driven branching** — every branch ties to a GitHub Issue; PR bodies use `Closes #N`.
- **PR-only merges** into `main` and `develop`, always with `--no-ff`. No squash, no rebase merge.
- **No AI co-author signatures** in commit messages.
- **Branch protection** day 1: PR required, CI status check required, no review required (solo).
- **No enforcement tooling** (no Husky, no `commitlint`, no PR-title-check Action). The maintainer relies on personal discipline and existing reflexes.

### 7. CI / Actions

Three workflows:

1. **`ci.yml`** — runs on PR and on push to `main`/`develop`: stylelint, PostCSS build, `dist/` drift check, UserCSS metadata validation.
2. **`close-linked-issues.yml`** — closes linked issues when PRs merge to non-default branches (e.g., `develop`). Copied verbatim from the `git-workflow` skill reference implementation.
3. **`release.yml`** — fires on `v*` tag push: builds, attaches `dist/copia-dark.user.css` as a GitHub Release asset, populates release notes from CHANGELOG.

Default `GITHUB_TOKEN` permissions are restricted at the workflow level (`contents: read`, `issues: write` only where needed) for least privilege.

### 8. Palette extraction

- **Source**: `docs.copia.io` (GitBook-hosted, has a public dark mode, no auth required).
- **Tool**: Playwright headless, **manual** runs only (`npm run extract-tokens`). Not scheduled — palette changes are intentional events, not drift.
- **Format**: `references/copia-design-tokens.json` in **W3C Design Tokens Community Group** format.
- **Generation**: deterministic transform via `scripts/generate-palette.mjs` → `src/_palette.css` (committed, marked generated).
- **Visual evidence**: `references/docs-dark-screenshot.png` committed alongside.
- **Provenance log**: `references/EXTRACTION.md` documents methodology and fair-use justification.

**Scope**: paint tokens only (~15–20 colors covering background, foreground, accent, border, link, syntax highlighting, optional state colors). We do **not** copy GitBook's layout, spacing, typography, or component styles — those are GitBook's design, not Copia's brand.

### 9. App inspection (auth-gated content)

Hybrid strategy:

- **A — Playwright `storageState.json`**: maintainer logs in once via a headed Playwright browser (`npm run auth-setup`), which saves session cookies to `auth/storage-state.json`. Subsequent inspections run headless using that state.
- **D — Static dumps**: HTML + screenshot captures of key `app.copia.io` pages, manually saved into `samples/`.

**Why both**: Storage state expires (session timeouts, periodic 2FA cycles). Static samples are immutable reference material. Neither alone covers all needs.

**`.env` contents**: paths only. No password, no API token, no cookie value.

### 10. Design philosophy

| Axis | Decision |
|---|---|
| Faithfulness | Brand-faithful (Copia docs palette) **plus** opinionated improvements where Copia is objectively weak — low-contrast text, missing focus indicators. |
| Contrast | **WCAG AA floor** (4.5:1 body text; 3:1 large text). No AAA pursuit. |
| Customization (v0.1.0) | **None.** Hardcoded values. UserCSS `@var` user-config knobs only if v0.2+ demand emerges. |
| Reduced motion | Strip transitions under `@media (prefers-reduced-motion: reduce)`. |
| Focus indicators | **Always visible.** Never `outline: none`. If Copia stripped focus, we restore it. |
| Killer-feature priority | **Diff view + syntax highlighting.** PLC engineers spend most of their time here; disproportionate effort goes into these. |

### 11. Phased implementation

> **Amended 2026-05-13 by [ADR 0002](0002-containerized-dev-workflow.md)** — row #2 inserted for the containerized dev workflow; subsequent rows renumbered. GitHub issue numbers diverge from row numbers because Issue #1 and PR #2 already consumed slots 1 and 2 in GitHub's sequence.

| # | GH issue | Title | Branch | Adds |
|---|---|---|---|---|
| 1 | #1 | `chore: set up npm + PostCSS build pipeline` | `feature/1-build-pipeline` | `package.json`, `postcss.config.mjs`, `scripts/build.mjs`, `.stylelintrc.json`, `.github/workflows/ci.yml`, stub `src/copia-dark.user.css`, stub `dist/copia-dark.user.css` |
| 2 | #3 | `chore: add containerized dev workflow (Docker + just) for Aurora-DX` | `feature/3-containerized-dev-workflow` | `Dockerfile`, `docker-compose.yml`, `docker-compose.dev.yaml`, `.dockerignore`, `justfile`, `.devcontainer/devcontainer.json`, `.envrc.example`, `docs/adr/0002-containerized-dev-workflow.md`. See [ADR 0002](0002-containerized-dev-workflow.md). |
| 3 | TBD | `feat(palette): extract design tokens from docs.copia.io` | `feature/N-design-tokens` | `scripts/extract-tokens.mjs`, `scripts/generate-palette.mjs`, `references/copia-design-tokens.json`, `references/docs-dark-screenshot.png`, `references/EXTRACTION.md`, generated `src/_palette.css` |
| 4 | TBD | `chore: scaffold Playwright + .env for app inspection` | `feature/N-app-inspection` | Playwright install + config, `scripts/auth-setup.mjs`, `scripts/inspect.mjs`, `.env.example` |
| 5 | TBD | `feat(login): style SSO login page` | `feature/N-login-page` | First real CSS — login page is the only publicly accessible Copia page (Phase A capture) |
| 6+ | TBD | `feat(<area>): style <area>` | `feature/N-<area>` | Dashboard → repo file tree → **diff view** → settings → PR view → modal (capture-driven order) |
| release | TBD | `chore: prepare release v0.1.0` | `release/0.1.0` | Version bump + CHANGELOG move from Unreleased → tagged section |

Capture wishlist priority after PR for row #5 (login): dashboard → repo file tree → **diff view (most important)** → PR / code review → settings → modal.

## Consequences

### Benefits

- Brand-consistent dark mode without requiring Copia to redesign.
- Reproducible palette derivation — anyone can rerun `extract-tokens` and verify the JSON.
- Solo-friendly: no tooling drag, but Gitflow discipline preserves a professional history.
- Public from day one — discoverable for any Copia user searching "copia dark".
- License and brand aligned with `qubernetic/copia-cli`.

### Costs / risks

- Palette extraction depends on `docs.copia.io` remaining accessible and dark-mode-toggleable. If GitBook or Copia removes that, the scrape script breaks (recoverable, not fatal).
- The theme will break with Copia UI updates — this is the nature of all userstyles. The `selector-broken` issue template invites user reports.
- Single maintainer; bus factor of 1.
- AGPL-3.0 may discourage contributors who prefer MIT. Acceptable trade-off for qubernetic org consistency.

### Legal hygiene obligations

- README declares the project unofficial: *"Copia Dark is an unofficial community userstyle. Qubernetic is not affiliated with, nor endorsed by, Copia Automation Inc."*
- `references/EXTRACTION.md` records the fair-use rationale for the docs.copia.io scrape (numerical colour values are facts, not creative works; no redistribution of Copia CSS or layout).
- `samples/` is permanently gitignored to avoid accidentally committing proprietary Copia content captured during inspection.

## Revisit triggers

This ADR should be revisited and either amended or superseded by a new ADR if any of these become true:

- userstyles.world emerges as the primary install channel, with eligibility constraints that force a license change.
- A would-be contributor declines participation on AGPL-3.0 grounds, and their contribution is critical.
- `docs.copia.io` removes dark mode or otherwise breaks the palette extraction — a new palette source must be chosen.
- Copia Automation ships an official dark mode — the project may pivot to deprecation, or to extending Copia's official mode.
- The project gains three or more active contributors — enforcement tooling (Husky, PR-title check) may then be worth its overhead.

Subsequent ADRs should be numbered sequentially (`0002-…`, `0003-…`) and link back to this one whenever they narrow, replace, or reverse a decision recorded here.

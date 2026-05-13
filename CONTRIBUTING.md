# Contributing to Copia Dark

Thanks for your interest! This is a small CSS project — bug reports, PRs, and palette refresh contributions are welcome.

## Code of Conduct

This project adheres to the [Contributor Covenant 2.1](CODE_OF_CONDUCT.md). By participating, you agree to uphold this code. Reports go to `info@qubernetic.com`.

## Reporting bugs and requesting features

Open an issue using the appropriate template:

- **Bug report** — Something is broken: CSS doesn't apply, colors are wrong, layout shifts, contrast issues.
- **Selector broken** — Copia shipped a UI update and a previously-working selector no longer matches. (Use this instead of "Bug" — it carries different triage urgency.)
- **Feature request** — A new component to style, a new variant, or a behavior change.

For private security issues, see [`SECURITY.md`](SECURITY.md).

## Development setup

This project is developed inside a Docker container so the host stays free of dev dependencies. See [ADR 0002](docs/adr/0002-containerized-dev-workflow.md) for rationale.

Requirements (on the host):

- **Docker** (or Podman with docker-compatibility) + the **Compose v2** plugin
- [**just**](https://just.systems/man/en/chapter_4.html)
- Optional: [**direnv**](https://direnv.net/docs/installation.html)
- A **Stylus** browser extension for live testing

```sh
git clone https://github.com/qubernetic/copia-dark-userstyle.git
cd copia-dark-userstyle
just setup                   # build image + install deps in a named volume
just verify                  # what CI runs: lint + build + dist drift check
```

If you prefer a bare-host install (no container), Node 24+ and `npm ci && npm run verify` also work — `package.json` scripts are container-agnostic and `just` is a thin facade over them.

### Local testing with Stylus

1. `just dev` — start the persistent container.
2. `just watch` — incremental rebuild on src/ changes.
3. In the Stylus extension, create a new style and paste `dist/copia-dark.user.css`, or use Stylus's "Edit file" feature pointed at your local clone (browser-dependent).
4. Visit [app.copia.io](https://app.copia.io) — changes apply on save.

## Git workflow

This project enforces a strict **Gitflow + Conventional Commits + issue-driven** workflow. See [`docs/adr/0001-bootstrap-decisions.md`](docs/adr/0001-bootstrap-decisions.md) §6 for full rationale.

Quick rules:

- **Branches**: `feature/<issue>-<slug>` and `fix/<issue>-<slug>` off `develop`; `hotfix/<issue>-<slug>` off `main`; `release/<version>` off `develop`.
- **Always pull** the base branch before creating a new branch.
- **Every branch needs a backing GitHub Issue.** No drive-by branches.
- **Commit messages** follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`, `style:`, `perf:`, `ci:`, `build:`, `revert:`.
- **One logical change per commit.** If your description needs "and", split the commit.
- **PR title format**: `<type>(<scope>): <description> (#<issue>)`. PR body: `Closes #<issue>`.
- **Merges into `main` and `develop` are `--no-ff` only** — no squash, no rebase merge.
- **No AI co-author signatures** in commits.

## CSS conventions

- **Modern CSS only** — CSS custom properties, native nesting, `@layer`. No Sass/Less/Stylus preprocessor. PostCSS is bundling-only.
- **stylelint** with `stylelint-config-standard` — auto-fixed via `just lint-fix`.
- **No `!important`** unless overriding Copia's inline styles. Document each with a `/* !important: Copia inlines this on .foo */` comment.
- **No `outline: none`.** Ever. If Copia stripped focus indicators, we restore them.
- **One partial per concern**: `_palette.css`, `_layout.css`, `_components.css`, `_diff-view.css`, `_syntax.css`, ... Keep each under ~300 lines.
- **WCAG AA contrast floor** (4.5:1 body text, 3:1 large text) — verify with browser DevTools or an audit tool.

## Updating the palette

The palette is **derived**, not authored. Source of truth is `references/copia-design-tokens.json`, extracted from `docs.copia.io`.

```sh
just extract-tokens          # Playwright scrape docs.copia.io → JSON
just generate-palette        # JSON → src/_palette.css
just build                   # bundle src/ → dist/
```

Open an issue (`chore(palette): refresh from docs.copia.io`), create a `feature/<issue>-refresh-palette` branch, commit all four artefacts together (`references/copia-design-tokens.json`, `references/docs-dark-screenshot.png`, `src/_palette.css`, `dist/copia-dark.user.css`).

## Inspecting `app.copia.io`

Auth-gated content (logged-in pages) requires Playwright session capture:

```sh
cp .env.example .env         # configure paths
just auth-setup              # opens headed browser; you complete SSO + 2FA once
just inspect                 # headless; dumps HTML + screenshots to samples/
```

`auth/` (Playwright storage state) and `samples/` (captured DOM and PNGs) are **gitignored** — they may contain proprietary Copia content. Do not commit, and verify the `.gitignore` entries are intact if you fork.

## Release process (maintainers)

See [`docs/adr/0001-bootstrap-decisions.md`](docs/adr/0001-bootstrap-decisions.md) §11. Short form:

1. Open a `chore: prepare release vX.Y.Z` issue (label `chore`).
2. `release/X.Y.Z` branch off `develop`.
3. Bump UserCSS `@version` and `package.json` `version`; move `## [Unreleased]` entries under a new `## [X.Y.Z] - YYYY-MM-DD` heading in CHANGELOG.
4. PR `release/X.Y.Z → main`, merge with `--no-ff`.
5. Tag `vX.Y.Z` on `main`; push tag — `release.yml` workflow auto-creates the GitHub Release.
6. Back-merge: PR `main → develop`, merge with `--no-ff` (no review).

## Questions?

Use [GitHub Discussions](https://github.com/qubernetic/copia-dark-userstyle/discussions) — that is the right channel for "how do I..." or "what about..." questions.

<div align="center">

# Copia Dark

[![CI](https://github.com/qubernetic/copia-dark-userstyle/actions/workflows/ci.yml/badge.svg)](https://github.com/qubernetic/copia-dark-userstyle/actions/workflows/ci.yml)
[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/qubernetic/copia-dark-userstyle?include_prereleases)](https://github.com/qubernetic/copia-dark-userstyle/releases)

</div>

An unofficial brand-consistent dark theme for [Copia Automation](https://app.copia.io), delivered as a [Stylus](https://add0n.com/stylus.html) browser-extension userstyle.

> **Why this exists**: Copia Automation currently ships only a light theme. For evening and night work that is fatiguing. `copia-dark` derives its palette from the publicly available [Copia documentation site](https://docs.copia.io) — which has a built-in dark mode — and applies it to the app itself.

## Status

🚧 **Work in progress** — pre-`v0.1.0`. Not yet usable. Watch [Releases](https://github.com/qubernetic/copia-dark-userstyle/releases) for the first installable cut.

## Install (once `v0.1.0` is released)

1. Install the [Stylus](https://add0n.com/stylus.html) browser extension (Chrome, Firefox, Edge).
2. Click the install URL:
   ```
   https://raw.githubusercontent.com/qubernetic/copia-dark-userstyle/main/dist/copia-dark.user.css
   ```
3. Stylus prompts to install — approve.
4. Visit [app.copia.io](https://app.copia.io). The theme applies automatically.

To stay up-to-date, Stylus polls the install URL periodically; new releases ship automatically.

## How it's built

| Layer | What it is |
|---|---|
| **Palette source** | Extracted from `docs.copia.io` (dark mode) via Playwright → `references/copia-design-tokens.json` (W3C Design Tokens format) |
| **CSS source** | Modern CSS partials in `src/*.css` (`_palette.css`, `_layout.css`, `_diff-view.css`, ...) |
| **Bundle** | PostCSS resolves `@import`s → single `dist/copia-dark.user.css` (the install URL points to this file) |
| **Scope** | `@-moz-document domain("app.copia.io")` — strict, never affects other sites |

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the development setup and contribution workflow.

## Disclaimer

**Copia Dark is an unofficial community userstyle.** Qubernetic is an independent vendor of third-party tooling for the Copia Automation ecosystem. We are **not affiliated with, nor endorsed by, Copia Automation Inc.**

The theme may break when Copia ships UI updates — that is the nature of all userstyles. Please [open an issue](https://github.com/qubernetic/copia-dark-userstyle/issues/new/choose) when something breaks.

## License

Released under the [GNU Affero General Public License v3.0 or later](LICENSE).

## Maintainer

Qubernetic — [info@qubernetic.com](mailto:info@qubernetic.com)

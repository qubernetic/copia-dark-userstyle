# Security Policy

## Scope

`copia-dark-userstyle` is a CSS-only browser-extension userstyle. The realistic security surface is narrow but non-zero:

- **Malicious CSS payload** — a compromised release could include CSS that hides legitimate UI (e.g., 2FA prompts, security-sensitive buttons) or visually impersonates trusted Copia controls. Mitigation: every PR is reviewed; releases are tagged manually; no auto-publish from `develop`.
- **Selector-based content exfiltration** — in principle, CSS attribute selectors combined with `background-image: url(...)` requests to attacker-controlled origins can leak DOM attribute values. The build pipeline rejects any external URL in property values; only `data:` URIs (e.g., inline SVG icons) are permitted.
- **Supply chain (npm dependencies)** — the build tooling (`postcss`, `stylelint`, `playwright`, etc.) uses npm packages. We keep dependencies minimal, pin versions in `package-lock.json`, and review Dependabot/manual updates.
- **`auth/` and `samples/` exposure** — these directories contain Playwright session state and snapshots of `app.copia.io` (potentially proprietary). Both are listed in `.gitignore`; if you fork, verify the listings are preserved before pushing.

What is **NOT** in scope for this project:

- Bugs in Copia Automation's web app — report those directly to Copia.
- Bugs in the Stylus browser extension — report to its maintainers.
- Decisions a user makes about installing third-party userstyles in general.

## Reporting a vulnerability

**Do not open a public GitHub issue for security vulnerabilities.**

Use one of the following private channels:

- **GitHub Security Advisories** — Report privately via the [Security tab](https://github.com/qubernetic/copia-dark-userstyle/security/advisories/new).
- **Email** — `info@qubernetic.com`.

Please include:

- A description of the issue and its potential impact
- Affected versions (UserCSS `@version` — visible in the Stylus extension UI)
- Reproduction steps or a proof-of-concept
- Your browser and Stylus extension version
- Whether you intend to disclose publicly and on what timeline

## Response timeline

- **Acknowledgement**: within 5 business days
- **Initial assessment**: within 10 business days
- **Fix or mitigation**: scaled by severity; critical issues ship as a `hotfix/*` branch with an out-of-band release

## Disclosure policy

We follow coordinated disclosure. After a fix is released and users have had a reasonable window to update (typically 14 days), you may publish details. We will credit you in the release notes unless you prefer to remain anonymous.

# ADR 0002 — Containerized dev workflow on Aurora-DX hosts

- **Status**: Accepted
- **Date**: 2026-05-13
- **Deciders**: Csaba Biró (Qubernetic owner)
- **Supplements**: ADR 0001 §5 (tooling stack is unchanged — only the *runtime* moves from host to container)
- **Amends**: ADR 0001 §11 (schedule table renumbered inline)

## Context

The maintainer's primary dev environment is **Aurora-DX**, the immutable Fedora dev flavor of Universal Blue. The host OS deliberately resists per-project mutation: installing language-native dev dependencies (`npm install`, `pip install`, `go install`, etc.) directly on the host pollutes the daily driver and risks cross-project version conflicts. The same maintainer already uses this pattern in [`qubernetic/copia-cli`](https://github.com/qubernetic/copia-cli) — Docker + `just` + devcontainer — so introducing it here is alignment with existing house style, not a new convention.

ADR 0001 §5 chose npm + PostCSS + stylelint as the tooling stack. That stack does not change. What changes is **where it runs**: in a container, not on the host.

PR #2 (Issue #1) shipped the build pipeline but, by oversight, ran `npm install` directly on the host. This ADR closes that gap.

## Decisions

### 1. Runtime: Docker + Compose

A persistent `node` service runs `node:24-alpine` with `sleep infinity`. All dev commands (`build`, `lint`, `verify`, etc.) are issued via `docker compose exec node …`.

| File | Role |
|---|---|
| `Dockerfile` | Base image `node:24-alpine` + `git` + `bash`. Runs `npm ci` at image-build time so the named volume initialises with deps. |
| `docker-compose.yml` | Production-shape service definition: image only, no bind mounts. |
| `docker-compose.dev.yaml` | Dev overlay: bind-mount the repo at `/app`, named volumes for `/app/node_modules` (`node-modules-cache`) and `/root/.npm` (`npm-cache`). |
| `.dockerignore` | Excludes `.git/`, `auth/`, `samples/`, transient notes, etc. from the build context. |

The named-volume strategy means the host sees only an empty `node_modules/` mount point (gitignored, 0 bytes); the real install lives inside a Docker-managed volume. Daily-driver hygiene is preserved across many projects.

### 2. Command facade: `just`

A `justfile` exposes thin wrappers over `docker compose` operations:

- **Lifecycle**: `setup`, `dev`, `down`, `clean`, `rebuild`, `shell`
- **Build**: `build`, `watch`
- **Checks**: `lint`, `lint-fix`, `verify`

The `npm` scripts in `package.json` remain the source of truth — `just` is a thin alias layer that runs them inside the container. This means `package.json` works equally well on a non-Aurora-DX host (someone running `npm ci` directly) without divergence between dev and CI.

### 3. Editor integration: devcontainer

`.devcontainer/devcontainer.json` points at the same Compose service so VS Code (and any Dev Containers-compatible editor) gets the identical environment as the CLI workflow. Bundled extensions: `stylelint.vscode-stylelint`, `editorconfig.editorconfig`. No Prettier (per ADR 0001 §5).

### 4. CI is exempt

`.github/workflows/ci.yml` continues to use `actions/setup-node@v4` + `npm ci` directly on the ephemeral GitHub Actions runner. The host-cleanliness rule applies only to the maintainer's persistent dev machine. Mirroring the Compose layer in CI would buy nothing — the runner is destroyed after each job.

### 5. ADR 0001 §11 schedule, renumbered

The original ADR 0001 §11 schedule has been amended inline. The containerized workflow is inserted as new row #2 (Issue #3 in GitHub); palette extraction moves to #3, Playwright scaffold to #4, login styling to #5. The GitHub issue numbers diverge from the table row numbers because Issue #1 and PR #2 already consumed numbers 1 and 2.

### 6. direnv

`.envrc.example` is the template; `.envrc` is gitignored. Used only to set `COMPOSE_PROJECT_NAME` and (in future) Playwright env paths. No secrets land here.

## Consequences

### Benefits

- Host stays unmutated; one less project to leak `node_modules/`, `.cache/`, etc. onto the daily driver.
- Mirrors the maintainer's existing `copia-cli` workflow — no new mental model.
- `just setup && just verify` is a one-shot reproducible bootstrap for any new contributor.
- VS Code Dev Containers users get parity with the CLI workflow.
- The Compose layer is optional for outside contributors: `npm ci && npm run verify` still works on any Node 24 host.

### Costs / risks

- Modest indirection: `just build` instead of `npm run build`. The README and CONTRIBUTING.md document the mapping.
- First `just setup` downloads the Node image (~150 MB). Subsequent runs are cached.
- Named-volume init from image content (`/app/node_modules`) means changing `package.json` requires `just clean && just setup` to rebuild deps. Acceptable for a small project; `npm install` inside the container is the lighter-weight alternative for incremental changes.
- Bind-mount file watching can be slower than native FS on some host setups (e.g. macOS + Docker Desktop). Aurora-DX uses native Linux Docker, so this is not an issue here.

### Legal hygiene

- No new license or third-party redistribution. `node:24-alpine` is upstream Docker Hub Node, MIT-licensed.

## Revisit triggers

- Aurora-DX adds a first-class per-project sandbox primitive (e.g. an integrated devcontainer runner) that obsoletes the Compose layer.
- `node:24-alpine` lifecycle ends before the project does — bump base image tag.
- Maintainer migrates to a non-immutable distro and finds the indirection unhelpful — revisit Compose layer; `just` recipes can still be useful even on a bare-host install.
- Project gains active contributors who do not use Aurora-DX or Linux Docker — may need to add Codespaces config or document alternative paths beyond the Compose default.

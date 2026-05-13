set shell := ["bash", "-euo", "pipefail", "-c"]

compose_dev := "docker compose -f docker-compose.yml -f docker-compose.dev.yaml"

# List all recipes
default:
    @just --list --unsorted

# ─── Lifecycle ────────

# First-time setup: build image + install deps in the named volume
setup:
    {{ compose_dev }} build
    {{ compose_dev }} run --rm node npm ci

# Start dev container (detached)
dev:
    {{ compose_dev }} up -d

# Stop containers (keep volumes)
down:
    {{ compose_dev }} down

# Nuclear: remove containers + named volumes
clean:
    {{ compose_dev }} down -v

# Rebuild image after Dockerfile changes
rebuild:
    {{ compose_dev }} build --no-cache

# Drop into a bash shell inside the node container
shell:
    {{ compose_dev }} exec node bash

# ─── Build ────────────

# Bundle src/ into dist/copia-dark.user.css
build:
    {{ compose_dev }} exec node npm run build

# Incremental rebuild on src/ changes (foreground)
watch:
    {{ compose_dev }} exec node npm run watch

# ─── Checks ───────────

# Run stylelint
lint:
    {{ compose_dev }} exec node npm run lint

# Run stylelint --fix
lint-fix:
    {{ compose_dev }} exec node npm run lint:fix

# Full verify chain: lint + build + dist/ drift check
verify:
    {{ compose_dev }} exec node npm run verify

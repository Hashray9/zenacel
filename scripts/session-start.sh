#!/usr/bin/env bash
# SessionStart hook: prepares a Claude cloud session, then prints the pipeline status.
# - Runs only in cloud sessions (CLAUDE_CODE_REMOTE=true); does nothing on a laptop.
# - Installs exact dependencies for what the repo contains (skips npm when the
#   lockfile has not changed). Add the stack's own tools below when it is chosen.
# - Always exits 0 so a hiccup never blocks the session; problems are printed.
set -u
[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0
cd "${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}" || exit 0

log() { echo "[setup] $*"; }
retry() {
  local n=0
  until "$@"; do
    n=$((n + 1))
    [ "$n" -ge 3 ] && return 1
    sleep $((n * 5))
  done
}

# ── npm: the root and every folder listed here that has a package-lock.json ──
NPM_DIRS=". web app server"
for dir in $NPM_DIRS; do
  if [ -f "$dir/package.json" ] && [ ! -f "$dir/package-lock.json" ] && grep -q '"dependencies\|"devDependencies' "$dir/package.json"; then
    log "WARNING: $dir/package.json lists libraries but has no package-lock.json (CI will fail): run npm install there and commit it"
  fi
  [ -f "$dir/package-lock.json" ] || continue
  hash="$(sha256sum "$dir/package-lock.json" | cut -d' ' -f1)"
  if [ -f "$dir/node_modules/.lockhash" ] && [ "$(cat "$dir/node_modules/.lockhash")" = "$hash" ]; then
    log "npm deps in $dir up to date"
  elif retry npm ci --prefix "$dir" --no-audit --no-fund >/dev/null 2>&1; then
    mkdir -p "$dir/node_modules" && echo "$hash" > "$dir/node_modules/.lockhash"
    log "npm deps in $dir installed"
  else
    log "WARNING: npm ci failed in $dir"
  fi
done

# ── Python (uv), only if the repo uses it ──
if [ -f uv.lock ]; then
  command -v uv >/dev/null 2>&1 || retry pip install -q uv >/dev/null 2>&1
  if retry uv sync --frozen >/dev/null 2>&1; then log "Python deps installed (uv)"; else log "WARNING: uv sync failed"; fi
fi

# ── Rust, only if the repo pins a toolchain ──
if [ -f rust-toolchain.toml ] && command -v rustup >/dev/null 2>&1; then
  channel="$(sed -n 's/^channel *= *"\(.*\)"/\1/p' rust-toolchain.toml | head -n 1)"
  if [ -n "$channel" ] && retry rustup toolchain install "$channel" --profile minimal --component rustfmt --component clippy >/dev/null 2>&1; then
    log "Rust $channel ready"
  fi
  [ -f Cargo.lock ] && { retry cargo fetch --locked >/dev/null 2>&1 && log "Rust crates fetched" || log "WARNING: cargo fetch failed"; }
fi

# ── Add the stack's own tools here (apt packages, CLIs) when the stack is agreed ──

node scripts/automation/status.mjs || true
exit 0

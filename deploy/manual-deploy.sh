#!/usr/bin/env bash
# MANUAL BASELINE. A sanitized copy of the kind of script used to release the real
# internal app today. A person SSHes into the server and runs it there by hand.
# It pulls main, decides from the changed files what to rebuild, builds the image
# on the server, recreates the container, and waits for HTTP 200.
#
#   deploy/manual-deploy.sh            pull origin/main and rebuild what changed
#   deploy/manual-deploy.sh --full     force a full no-cache rebuild and recreate
#   deploy/manual-deploy.sh --dry-run  show the plan without changing anything
#
# No tests run, the image is not versioned, and there is no rollback step.
set -euo pipefail

cd "$(dirname "$0")/.."

BRANCH=main
FULL=0
DRY=0
for arg in "$@"; do
  case "$arg" in
    --full) FULL=1 ;;
    --dry-run) DRY=1 ;;
    -h|--help) sed -n '2,13p' "$0"; exit 0 ;;
    *) echo "Unknown option: $arg" >&2; exit 1 ;;
  esac
done

log() { printf '\n==> [%s] %s\n' "$(date +%T)" "$*"; }
START=$(date +%s)

# --- Preflight ---
current=$(git rev-parse --abbrev-ref HEAD)
if [ "$current" != "$BRANCH" ]; then
  echo "On branch '$current', expected '$BRANCH'." >&2; exit 1
fi
if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "Uncommitted changes on the server. Commit or stash them first." >&2
  git status --short >&2; exit 1
fi

# --- Pull ---
log "Fetching origin/$BRANCH"
git fetch origin "$BRANCH"
old=$(git rev-parse HEAD)
new=$(git rev-parse "origin/$BRANCH")
if [ "$old" = "$new" ] && [ "$FULL" -eq 0 ]; then
  echo "Already at $(git log -1 --format='%h %s'). Nothing to deploy."; exit 0
fi
changed=$(git diff --name-only "$old" "$new")
[ -n "$changed" ] && { log "Incoming commits"; git log --oneline "$old..$new"; }

# --- Decide what is needed ---
need_image=0; need_app=0; need_prisma=0
while IFS= read -r f; do
  [ -z "$f" ] && continue
  case "$f" in
    demo-app/Dockerfile|demo-app/docker-compose.yml|demo-app/package.json|demo-app/yarn.lock) need_image=1; need_app=1 ;;
    demo-app/prisma/*) need_prisma=1; need_app=1 ;;
    demo-app/*) need_app=1 ;;
    *) ;;  # docs, workflow, scripts: no runtime effect
  esac
done <<< "$changed"
[ "$FULL" -eq 1 ] && { need_image=1; need_app=1; need_prisma=1; }

log "Plan"
echo "  pull:            $( [ "$old" = "$new" ] && echo no || echo "yes ${old:0:7} -> ${new:0:7}")"
echo "  prisma generate: $( [ $need_prisma -eq 1 ] && echo yes || echo no)"
echo "  image rebuild:   $( [ $need_image -eq 1 ] && echo 'yes (--no-cache)' || echo no)"
echo "  recreate:        $( [ $need_app -eq 1 ] && echo yes || echo no)"
[ "$DRY" -eq 1 ] && { echo "Dry run, nothing changed."; exit 0; }

# --- Execute ---
[ "$old" != "$new" ] && { log "Pulling"; git merge --ff-only "origin/$BRANCH"; }
cd demo-app
if [ "$need_image" -eq 1 ]; then
  log "Rebuilding image (no cache)"
  docker compose build --no-cache --build-arg APP_VERSION="manual-$(git rev-parse --short HEAD)"
elif [ "$need_app" -eq 1 ]; then
  log "Rebuilding image"
  docker compose build --build-arg APP_VERSION="manual-$(git rev-parse --short HEAD)"
fi
[ "$need_app" -eq 1 ] && { log "Recreating container"; docker compose up -d --force-recreate; }

# --- Smoke check: only checks that the page answers ---
log "Checking http://localhost:${PORT:-8080}"
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:${PORT:-8080}/" || true)
  [ "$code" = "200" ] && { echo "App is up (HTTP 200)."; break; }
  [ "$i" -eq 30 ] && { echo "App did not return 200 after 60s (last: $code)." >&2; exit 1; }
  sleep 2
done

log "Deployed $(git log -1 --format='%h %s') in $(( $(date +%s) - START ))s"

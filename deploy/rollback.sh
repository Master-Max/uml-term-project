#!/usr/bin/env bash
# Rolls the app back to an earlier image tag and confirms it is running.
# Usage: deploy/rollback.sh <image-with-previous-tag> <expected-version> [port]
# The database volume is kept. This only rolls back the app image; a database
# migration that already ran is NOT undone (see docs on recovery).
set -euo pipefail
START=$(date +%s)
"$(dirname "$0")/smoke-deploy.sh" "$@"
echo "Rollback finished in $(( $(date +%s) - START ))s"

#!/usr/bin/env bash
# Starts one release of the app in a container and checks that it works.
# Usage: deploy/smoke-deploy.sh <image> <expected-version> [port]
# Set DEPLOY_HOST when the Docker daemon is not on this machine (Jenkins uses a
# Docker-in-Docker sidecar named "docker", so the app is reached there).
# Exits non-zero (and prints container logs) if any check fails.
set -euo pipefail

IMAGE="$1"
EXPECTED_VERSION="$2"
PORT="${3:-8080}"
NAME="form-post-demo-test"
URL="http://${DEPLOY_HOST:-127.0.0.1}:${PORT}"

echo "[$(date -u +%T)] Starting ${IMAGE} on port ${PORT}"
docker rm -f "$NAME" >/dev/null 2>&1 || true
docker run -d --name "$NAME" -p "${PORT}:3000" -v form-post-demo-data:/app/data "$IMAGE" >/dev/null

fail() {
  echo "[$(date -u +%T)] FAILED: $1"
  docker logs "$NAME" || true
  exit 1
}

# 1. Wait up to 60s for the health check to pass
for i in $(seq 1 30); do
  if HEALTH=$(curl -fsS "${URL}/api/health" 2>/dev/null); then break; fi
  sleep 2
  [ "$i" -eq 30 ] && fail "health check never passed"
done
echo "[$(date -u +%T)] Health: ${HEALTH}"

# 2. The running version must be the one we meant to deploy
echo "$HEALTH" | grep -q "\"version\":\"${EXPECTED_VERSION}\"" || fail "expected version ${EXPECTED_VERSION}"

# 3. A valid post is saved, an invalid one is rejected
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X POST "${URL}/api/posts" \
  -H 'Content-Type: application/json' -d '{"author":"Pipeline Check","body":"Automated smoke test post"}')
[ "$CODE" = "201" ] || fail "valid post returned ${CODE}, expected 201"
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X POST "${URL}/api/posts" \
  -H 'Content-Type: application/json' -d '{"author":"","body":""}')
[ "$CODE" = "400" ] || fail "invalid post returned ${CODE}, expected 400"

# 4. The home page renders
curl -fsS "${URL}/" | grep -q "Form Post Demo" || fail "home page did not render"

echo "[$(date -u +%T)] All smoke checks passed for version ${EXPECTED_VERSION}"

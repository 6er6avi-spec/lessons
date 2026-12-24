#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

: "${DB_NAME:=taskmanager_test}"
: "${DB_HOST:=127.0.0.1}"
: "${DB_PORT:=5432}"
: "${DB_USER:=taskuser}"
: "${DB_PASSWORD:=taskpass}"
export DB_NAME DB_HOST DB_PORT DB_USER DB_PASSWORD

if [[ ! "$DB_NAME" =~ test ]]; then
  echo "[FAIL] Refusing to run tests against database '$DB_NAME' (database name must contain 'test')." >&2
  exit 1
fi

npm install --prefix backend --no-audit --no-fund
node scripts/init-test-db.js

UPLOAD_DIR="$(mktemp -d)"
LOG_FILE="$(mktemp)"
PORT=3000 UPLOAD_DIR="$UPLOAD_DIR" node backend/server.js >"$LOG_FILE" 2>&1 &
API_PID=$!
cleanup() {
  kill "$API_PID" 2>/dev/null || true
  wait "$API_PID" 2>/dev/null || true
  rm -rf "$UPLOAD_DIR" "$LOG_FILE"
}
trap cleanup EXIT

ready=0
for attempt in $(seq 1 40); do
  if curl --silent --fail http://127.0.0.1:3000/api/tasks >/dev/null; then
    ready=1
    break
  fi
  if ! kill -0 "$API_PID" 2>/dev/null; then
    cat "$LOG_FILE"
    exit 1
  fi
  sleep 1
done
if [[ "$ready" != 1 ]]; then
  cat "$LOG_FILE"
  echo "[FAIL] Backend API did not become ready." >&2
  exit 1
fi
echo "[PASS] Backend API is ready"

node --test backend/tests/*.test.js
node backend/test-testing-workflow.js

echo "[PASS] Backend integration suite completed"

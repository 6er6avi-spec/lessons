#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "=== TaskManager full automated test suite ==="
echo "[1/2] Backend, database, workflow and attachment tests"
bash scripts/test-backend.sh

echo "[2/2] Headless browser UI tests"
npx playwright install chromium
npx playwright test

echo "RESULT: FULL TEST SUITE PASSED"

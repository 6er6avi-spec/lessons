#!/usr/bin/env bash
set -Eeuo pipefail

# Install as /usr/local/sbin/taskmanager-pm77-test-deploy-gate.
# The matching SSH key must use this script as its forced command.
if [[ "${SSH_ORIGINAL_COMMAND:-}" != "deploy" ]]; then
  echo "Only the fixed 'deploy' command is allowed." >&2
  exit 64
fi

# The deploy account must have a narrowly scoped, no-argument sudoers rule:
# blizu-deploy ALL=(root) NOPASSWD: /usr/local/sbin/taskmanager-pm77-test-deploy ""
# This root-owned wrapper protects the root-only environment file and Docker.
exec /usr/bin/sudo -n /usr/local/sbin/taskmanager-pm77-test-deploy

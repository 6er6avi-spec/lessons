#!/usr/bin/env bash
set -Eeuo pipefail

# Install this file as /usr/local/sbin/taskmanager-pm77-test-deploy-gate.
# The matching SSH public key must use this script as its forced command.
if [[ "${SSH_ORIGINAL_COMMAND:-}" != "deploy" ]]; then
  echo "Only the fixed 'deploy' command is allowed." >&2
  exit 64
fi

exec /bin/bash /opt/taskmanager-pm77-test/Sterk2020/TaskManager/deploy/pm77-test-deploy.sh

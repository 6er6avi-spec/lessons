# GitHub Actions: isolated PM-77 test deployment

This deployment is intentionally manual (`workflow_dispatch`) and targets only
`/opt/taskmanager-pm77-test` and the Compose project `taskmanager-pm77-test`.
It does not deploy the production TaskManager URL or production Compose project.

## GitHub setup

Create a GitHub Environment named `pm77-test` in repository
`6er6avi-spec/lessons`. Add these environment secrets:

- `TASKMANAGER_PM77_SSH_HOST` — test server hostname or IP.
- `TASKMANAGER_PM77_SSH_USER` — `blizu-deploy`.
- `TASKMANAGER_PM77_SSH_KEY` — private key dedicated to this test deployment.
- `TASKMANAGER_PM77_KNOWN_HOSTS` — verified SSH host-key line(s), obtained and
  fingerprint-checked out of band. Do not generate trust with `ssh-keyscan`
  during the workflow.

Do not reuse a general-purpose administrator key. The key must be restricted on
the server with a forced command and forwarding/PTY disabled.

## Server prerequisites (one-time)

1. Confirm the server is the intended test host and that Docker network `proxy`
   already exists. Do not create or modify production proxy routes as part of
   this setup.
2. Keep `/opt/taskmanager-pm77-test.env` root-owned with mode `0600`. It must
   contain `TASKMANAGER_PM77_TEST_DB_PASSWORD` with at least 20 ASCII
   letters/digits. Do not expose this file to the deployment user.
3. Ensure `/opt/taskmanager-pm77-test` is a clean checkout of this repository's
   `task-77-testing-workflow` branch. The deploy script refuses to overwrite
   a non-repository directory or a dirty working tree.
4. Install `pm77-test-ssh-gate.sh` as
   `/usr/local/sbin/taskmanager-pm77-test-deploy-gate`, owned by root and not
   writable by the deployment user (recommended mode `0755`).
5. The deployment user must have this narrowly scoped sudoers permission:
   `blizu-deploy ALL=(root) NOPASSWD: /usr/local/sbin/taskmanager-pm77-test-deploy ""`.
   The root-owned wrapper validates the existing environment file and invokes
   the checked-in PM-77 deploy script with root-only Docker and file access.
   Do not add the deployment user to the Docker group.
6. In `/home/blizu-deploy/.ssh/authorized_keys`, prefix only the dedicated
   public key with:
   `command="/usr/local/sbin/taskmanager-pm77-test-deploy-gate",no-port-forwarding,no-agent-forwarding,no-X11-forwarding,no-pty`
   followed by the public key. Keep all other authorized keys unchanged.

The gate accepts exactly the SSH command `deploy` and invokes only the
root-owned, no-argument sudo wrapper. Any other requested command is rejected.

## Running

After the server-side forced-command gate and the four GitHub environment
secrets are configured, open Actions → **TaskManager PM-77 isolated test
deploy** → Run workflow. This is manual by design; pushing code does not
automatically change the test server.

The workflow uses strict host-key checking and never uses `ssh-keyscan` to
trust an unverified host. It does not contain production hostnames, production
paths, or production Compose commands.

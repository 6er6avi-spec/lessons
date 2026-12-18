# PM-77 isolated test deployment

This stack is separate from the production TaskManager deployment.

- Test URL: https://taskmanager-pm77-test.blizu.club
- Compose project: `taskmanager-pm77-test`
- Containers: `taskmanager-pm77-test-db`, `taskmanager-pm77-test-backend`, `taskmanager-pm77-test-frontend`
- Database volume: `taskmanager_pm77_test_data`
- Production containers, volume and compose project are not referenced.

## One-time VPS preparation

The VPS must already have Docker Compose and the shared Docker network `proxy`.
Do not create or modify the production TaskManager stack. The existing PM-99
sandbox has its own test data and is deliberately left untouched; PM-77 gets a
new database and volume.

For GitHub-only deployment, add these **repository Actions secrets** in
`forestjava/lessons` → Settings → Secrets and variables → Actions:

- `TASKMANAGER_PM77_SSH_HOST` — VPS hostname/IP.
- `TASKMANAGER_PM77_SSH_USER` — VPS account with Docker access and permission to write under `/opt` (root is the current VPS admin account).
- `TASKMANAGER_PM77_SSH_KEY` — private SSH key for that account.
- `TASKMANAGER_PM77_KNOWN_HOSTS` — the pinned `known_hosts` entry for the VPS; do not disable host-key checking.
- `TASKMANAGER_PM77_TEST_DB_PASSWORD` — unique random password of at least 32 letters and digits (no punctuation).

The workflow stores the database password in
`/opt/taskmanager-pm77-test.env` with mode `600` on first deployment and
preserves that file on later updates. Use an alphanumeric password so Docker Compose does not interpret special characters in the env file. Do not change the password secret after
the first deployment unless the database password is deliberately rotated in
PostgreSQL too. Secrets are not committed into the repository.

## Deploy / update the test stack

GitHub only allows manual workflow dispatch when the workflow file
exists on the default branch. PR
[forestjava/lessons #25](https://github.com/forestjava/lessons/pull/25) adds
only this deployment workflow to `master`; it does not merge PM-77 application
code or deploy anything. After that workflow-only PR is merged and the secrets
are configured, open `Deploy TaskManager PM-77 test` in GitHub Actions, select
branch `task-77-testing-workflow`, and run it manually. It clones the public
repository into `/opt/taskmanager-pm77-test` on first deployment, checks the
expected Git remote and clean working tree, fetches only
`task-77-testing-workflow`, validates Compose, and builds/updates only the
`taskmanager-pm77-test` project.

The same guarded script can also be run manually on the VPS:

```sh
bash /opt/taskmanager-pm77-test/Sterk2020/TaskManager/deploy/pm77-test-deploy.sh
```

The script refuses to continue if the environment file, Docker network, expected
Git remote, or clean working tree checks fail.

## Proxy route

The proxy change is proposed separately in
[6er6avi-spec/lessons-proxy PR #2](https://github.com/6er6avi-spec/lessons-proxy/pull/2).
After that PR is reviewed and merged, apply the proxy repository's documented
safe procedure: pull the new config, validate it in a temporary nginx container,
and only then restart `proxy-nginx`. Do not restart the shared proxy if
`nginx -t` fails.

The wildcard DNS/certificate setup already covers `*.blizu.club`; the route
still needs to be applied before the test URL can serve this stack.

## Verify

```sh
curl -sS -I https://taskmanager-pm77-test.blizu.club/
curl -sS https://taskmanager-pm77-test.blizu.club/api/tasks
docker compose --project-name taskmanager-pm77-test \
  --env-file /opt/taskmanager-pm77-test.env \
  -f /opt/taskmanager-pm77-test/Sterk2020/TaskManager/docker-compose.pm77-test.yml ps
```

Use synthetic test tasks only. Do not copy production task data into this database.

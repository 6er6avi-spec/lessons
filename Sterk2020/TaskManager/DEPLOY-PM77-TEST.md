# PM-77 isolated test deployment

This stack is separate from the production TaskManager deployment.

- Test URL: https://taskmanager-pm77-test.blizu.club
- Compose project: `taskmanager-pm77-test`
- Containers: `taskmanager-pm77-test-db`, `taskmanager-pm77-test-backend`, `taskmanager-pm77-test-frontend`
- Database volume: `taskmanager_pm77_test_data`
- Production containers, volume and compose project are not referenced.

## One-time VPS preparation

The VPS must already have Docker Compose and the shared Docker network `proxy`.
Do not create or modify the production TaskManager stack.

Clone the test branch once into its dedicated directory:

```sh
git clone --branch task-77-testing-workflow --single-branch \
  https://github.com/forestjava/lessons.git /opt/taskmanager-pm77-test
```

Create a private environment file outside the Git checkout:

```sh
sudo sh -c 'umask 077; printf "TASKMANAGER_PM77_TEST_DB_PASSWORD=%s\\n" "REPLACE_WITH_A_RANDOM_PASSWORD_OF_AT_LEAST_20_CHARACTERS" > /opt/taskmanager-pm77-test.env'
sudo chmod 600 /opt/taskmanager-pm77-test.env
```

Replace the sample password with a unique random value. Do not commit this file or send its contents to GitHub.

## Deploy / update the test stack

The deployment script clones the public repository into the dedicated directory
`/opt/taskmanager-pm77-test`, checks the expected origin and a clean working
tree, fetches only `task-77-testing-workflow`, validates the Compose file,
then builds and updates only the `taskmanager-pm77-test` Compose project.

Run as a VPS account with permission to use Docker and write under `/opt`:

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

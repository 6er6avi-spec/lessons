# TaskManager automated testing

## One-command run

Run from `Sterk2020/TaskManager` on a Linux/macOS test machine with Node.js 22+, PostgreSQL 16+, and Chromium system libraries:

```bash
npm install
npm install --prefix backend
npm run test:full
```

The command:
1. Refuses to initialize a database unless its name contains `test`.
2. Initializes the test schema and starts the API against that database.
3. Runs backend unit/integration checks, including task keys, attachments, and the PM-77 status workflow/history/discussion.
4. Starts a local static frontend and runs headless Chromium UI checks for task creation, editing, status selection, and file upload interaction.
5. Exits non-zero on the first failed check.

Set `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` to use a dedicated test database. Defaults are local PostgreSQL credentials for `taskmanager_test`. Never point these variables at production.

## GitHub Actions

The `TaskManager full automated tests` workflow runs on pull requests targeting `task-77-testing-workflow`, on pushes to that branch, and via manual workflow dispatch. It provisions a disposable PostgreSQL 16 service and installs Chromium in the runner. It does not deploy or connect to PM-77 Test or Production.

The browser test intercepts API calls with an in-memory test fixture; backend integration tests separately exercise the real API and disposable PostgreSQL database. No production or PM-77 Test data is used.

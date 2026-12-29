# Student Results Management System

ICST HDIT 12103, Lab Sheet 07. Express 5 + mysql2/promise + MariaDB + HTML/CSS/JavaScript.

Project root: `C:\Users\Administrator\Desktop\results-api-mysql`. XAMPP: `C:\xampp_new`.

## Current verified state

- Existing schema and original seed rows were preserved; create/seed scripts were NOT rerun.
- Original students: Nimali 78, Kavin 64, Fathima 91.
- Lab Task 6 added Tharindu (actual id 12) and changed marks from 35 to 45: grade C.
- Final summary: **4 students, average 69.5, highest 91, passed 4**.
- Temporary Zero, O'Brien, Dilani and `<b>Hi</b>` fixtures were removed by their actual IDs.
- Only dependencies: express 5.3.0 and mysql2 3.27.0. Node 24.24.0; npm 11.21.3.
- Exact 13-request collection passed through an automated Node runner executing its Postman test scripts. Desktop Postman was not driven by automation.
- Frontend JavaScript + live API + MariaDB integration passed, including actual server/database restarts. Browser rendering was NOT verified: computer/browser automation host was unavailable.

See [lab checklist](docs/lab-checklist.md), [test evidence](docs/test-evidence.json), and [learning notes](docs/learning-notes.md).

## Run the existing project (PowerShell)

1. Open **XAMPP Control Panel** from the Windows Start menu, or double-click `C:\xampp_new\xampp-control.exe`. Ensure that Apache and MySQL are running. Do not start a second instance if these services are already running.
2. In VS Code, select **File → Open Folder** and choose the project folder. Then select **Terminal → New Terminal**.
3. If the terminal is not already in the project folder, run:

   ```powershell
   Set-Location 'C:\Users\Administrator\Desktop\results-api-mysql'
   ```

   This command changes the terminal's working directory to the project folder.

4. Dependencies are already installed in the current workspace. For a new checkout only, run:

   ```powershell
   npm.cmd ci
   ```

   This command installs the exact dependency versions recorded in the lockfile without adding additional dependencies.

5. `.env` is already configured locally. Do not share its contents in chat, screenshots or GitHub. For a new checkout, copy `.env.example` to `.env` and configure your own local database credentials.
6. Start:

   ```powershell
   npm.cmd run dev
   ```

   Node loads `.env` and restarts the server when files change. `dotenv`/`nodemon` are not required. If the application is already using port 3000, press Ctrl+C in its existing terminal before starting it again.
7. Enter `http://localhost:3000` in the browser's address bar and press Enter. Enter a name and marks, then select **Add student**. To update an existing row, select **Edit**, change the values and select **Save changes**. **Cancel edit** cancels editing, while **Remove** deletes the selected row.
8. Open `http://localhost/phpmyadmin/` and select **icst_results → students → Browse**. Use this view to verify that changes made through the API are reflected in the database.

There is no need to change the PowerShell execution policy; use `npm.cmd` instead.

## Files and responsibilities

| Files | Purpose |
|---|---|
| `database/01-create.sql`, `02-insert.sql` | Exact original lab schema and seed scripts; reference only for this existing database |
| `database/03-user.sql` | Sanitised user/grants template; real password absent |
| `database/icst_results.sql` | Final database export with schema, FK, data and database selection |
| `db.js` | Shared mysql2/promise pool, limit 10, startup connection check |
| `server.js` | Port 3000, JSON/static middleware, routes, 404/error handling |
| `routes/students.js` | Validation, safe queries, all core endpoints and PUT challenge |
| `utils/grade.js` | Exact ICST scale, page 10 |
| `public/index.html`, `style.css`, `app.js` | Accessible labelled form, results, messages, summary, Add/Edit/Remove |
| `.env` | Generated local application credentials; ignored |
| `.env.example`, `.gitignore` | Placeholder configuration; secret/package/PDF exclusions |
| `package.json`, `package-lock.json` | Scripts and dependency versions |
| `postman/Student-Results-API.postman_collection.json` | Importable exact 13 lab requests and assertions |
| `tests/project.test.js` | Grading, baseline collection, update, validation and injection tests |
| `tests/dom-harness.js`, `full-stack.test.js` | Real frontend-script/API/database integration and restart/outage checks |
| `tools/setup-user.mjs` | One-time credential/user creation; refuses existing account or `.env` |
| `tools/create-postman.mjs` | Rebuilds only the generated Postman collection |
| `tools/verify-setup.mjs` | Verifies privileges/startup failure and regenerates final export |
| `docs/*` | Checklist, learning notes and recorded evidence |

Existing `.postman/` connection metadata and `postman/globals/` were preserved and excluded from commits.

## API

| Method/path | Behaviour |
|---|---|
| GET `/api/students` | List by id, with grades |
| GET `/api/students?minMarks=70` | Parameterised minimum filter |
| GET `/api/students/summary` | Numeric count, rounded average, highest, passed |
| GET `/api/students/search?name=Nimali` | Parameterised exact-name search |
| GET `/api/students/:id` | Student or 404 |
| POST `/api/students` | `{ "name": "Tharindu", "marks": 35 }`; 201 or 400 |
| PUT `/api/students/:id` | Update name/marks; 200, 400 or 404; Edit challenge |
| DELETE `/api/students/:id` | 204 empty body or 404 |

Names are trimmed, required, maximum 50 characters. Marks must be numeric and between 0 and 100; zero is valid. In addition to the lab's given validator, null/boolean/array/object/whitespace-only marks and fractional marks are rejected to match the whole-number database column. Invalid minimum filters return 400. Empty-database summary fields use zero.

All final application SQL values use placeholders. Aggregate SQL has no user input. Static `/summary` and `/search` routes precede `/:id`. Internal database details/passwords are not returned; logs use error codes.

## Tests and their effects

With the application already running:

```powershell
npm.cmd test
```

Repeatable checks: 101 grade values, temporary student Update/validation tests, safe quoted-name and injection checks. A loopback-only temporary teaching server demonstrates the unsafe route and is closed immediately. Unsafe SQL is never mounted in the application. Test-created student is removed in cleanup.

```powershell
npm.cmd run test:lab
```

**Baseline-sensitive, one-time lab sequence.** Requires exactly Nimali 78/Kavin 64/Fathima 91; refuses a different baseline. Creates Tharindu and removes Zero. The recorded initial run passed all 13. Current database has Tharindu 45, so do not rerun by deleting/resetting existing data. The saved results are in `docs/test-evidence.json`.

```powershell
npm.cmd run test:fullstack
```

Stop the application first; this test owns port 3000. Uses local XAMPP root access with the lab's empty password. It changes lab Tharindu to 45, creates/removes its fixtures, restarts its Node process and temporarily shuts down/restarts MariaDB with its existing `C:\xampp_new\mysql\bin\my.ini`. It needs permission to restart XAMPP and should run only when no other work depends on the database. It does NOT drop/reseed databases. This test uses a lightweight DOM adapter, not a rendering browser. Sandboxed environments may require escalation for database recovery; check MySQL running afterwards.

```powershell
node --env-file=.env tools/verify-setup.mjs
```

Checks the app account has only four schema privileges and no extra global/table/role grants, tests wrong-password startup in a child process, then exports the current database. It reads the existing default local root account; it does not change root credentials. Don't run it during data edits.

Ignored `test-results/` contains detailed local machine-readable runs. Committed `docs/test-evidence.json` contains a snapshot without credentials.

## Postman instructions

In Postman, select **Import → Files** and choose `postman/Student-Results-API.postman_collection.json`. The collection is named **Student Results API**, and `baseUrl` is set to `http://localhost:3000`. The collection automatically saves the actual IDs assigned to Kavin, Tharindu and Zero.

The 13 requests must run in order against the original baseline. Do not reset the existing database after completing the lab tasks. Read requests can be inspected manually against the current data; the seed-summary assertions will naturally differ after Task 6. Execution through the desktop Postman interface and screenshots remain manual review items; automated execution of the exact collection scripts has already been recorded.

## Database files / importing on a separate clean installation

This workspace's database already exists. **Do not rerun 01/02 here.**

For a new, clean installation, either import the final export or run the schema script followed by the original seed script. Performing both procedures will cause duplicate-object or duplicate-record errors. In phpMyAdmin, **Server → Import → Choose File → database/icst_results.sql → Go** imports the final four-student state into an installation where `icst_results` does not already exist. The export intentionally contains no DROP statements, user accounts or passwords. No restore or import was performed against the current database.

For a fresh target user, `database/03-user.sql` is a placeholder template. Configure a new local password privately; never commit the real value. `tools/setup-user.mjs` can generate one on the lab's default local-root installation, but refuses to replace an existing account or `.env`; do not rerun it here.

## Git and GitHub submission

Local commits separate database, API, frontend and verification/documentation. `.env`, `node_modules`, the PDF and local test outputs are excluded. Only `.env.example` with a fake password is tracked.

Before submission, open `docs/lab-checklist.md` and finish the browser/manual learning items. GitHub account/repository destination was not supplied; no remote repository was created or pushed.

After creating your repository on GitHub, its **Code** button gives the HTTPS URL. In VS Code terminal:

```powershell
git -c safe.directory=C:/Users/Administrator/Desktop/results-api-mysql remote add origin <your-repository-HTTPS-URL>
git -c safe.directory=C:/Users/Administrator/Desktop/results-api-mysql push -u origin main
```

First command links the local repository; second uploads commits. Replace the angle-bracket placeholder; authenticate through GitHub's normal prompt. The `-c safe.directory=...` option trusts only this selected project for that command: sandbox-created Git metadata has a different Windows owner. No global Git trust setting was changed. Automatic approval review rejected a recursive ownership change as an unnecessary persistent access-control change, so it was not performed. Use this same command prefix for `status`/`log` in a normal Windows terminal if Git reports dubious ownership. Do not paste passwords/tokens into commands or README. Submit the actual repository URL and any instructor-required screenshots separately.

## Commands used during implementation

| Command | Explanation |
|---|---|
| `Get-ChildItem`, `rg --files` | Inspected existing files and instructions while preserving user files |
| `mysql.exe ... SELECT / SHOW CREATE TABLE` | Verified the existing schema and data using read-only queries |
| `npm.cmd init -y` | Initialised package.json |
| `npm.cmd pkg set type=module` | Enabled import/export syntax |
| `npm.cmd install express mysql2` | Installed the two required packages; the audit reported 0 vulnerabilities |
| `npm.cmd pkg set ...` | Configured development, startup and test scripts, along with project metadata |
| `git init` | Initialised the local repository |
| `node tools/setup-user.mjs` | Generated a random password privately and created the least-privilege application user and ignored .env file |
| `node tools/create-postman.mjs` | Generated the collection containing the exact lab requests |
| `npm.cmd test` / `npm.cmd run test:fullstack` | Executed automated assertions, as described above |
| `mysqldump.exe ... --single-transaction --skip-add-drop-table --databases icst_results` | Exported a consistent schema and data snapshot without modifying the existing database |
| `Start-Process ... mysqld.exe ... -WindowStyle Hidden` | Restored the database service after the outage test using the same configuration |
| `git check-ignore`, staged secret scan, `git diff --check` | Verified secret and PDF exclusions and checked formatting |
| `git add`, `git commit`, `git branch -M main` | Staged and committed only selected project files and prepared the submission branch |

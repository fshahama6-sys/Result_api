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

## Run the existing project (PowerShell / Tanglish)

1. Windows Start-la **XAMPP Control Panel** open pannunga, or `C:\xampp_new\xampp-control.exe` double-click pannunga. Apache and MySQL running-a irukkanum. Already running-na second instance start panna vendam.
2. VS Code-la **File → Open Folder** → project folder choose pannunga. **Terminal → New Terminal** click pannunga.
3. Terminal correct folder-la illa-na:

   ```powershell
   Set-Location 'C:\Users\Administrator\Desktop\results-api-mysql'
   ```

   Idhu terminal working folder-ai project-ku change pannum.

4. Dependencies already installed. New checkout-la mattum:

   ```powershell
   npm.cmd ci
   ```

   Lockfile-la irukkura exact versions install pannum; extra dependency add pannadhu.

5. `.env` already local-ah configured. Adhai chat/screenshot/GitHub-la share panna vendam. New checkout-la `.env.example` copy panni own local credentials configure pannanum.
6. Start:

   ```powershell
   npm.cmd run dev
   ```

   Node `.env` load pannum; file changes-ku restart pannum. `dotenv`/`nodemon` thevai illa. Port 3000 already running-na existing terminal-la Ctrl+C press pannittu start pannunga.
7. Browser address bar-la `http://localhost:3000` type panni Enter press pannunga. Name/marks enter → **Add student**. Existing row-la **Edit** → values change → **Save changes**; **Cancel edit** editing-ai cancel pannum. **Remove** selected row-ai delete pannum.
8. phpMyAdmin-ku `http://localhost/phpmyadmin/` → **icst_results → students → Browse**. API changes database-la irukka verify pannalaam.

PowerShell execution policy change panna thevai illa: `npm.cmd` use pannunga.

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

## Postman clicks

Postman-la **Import → Files** → `postman/Student-Results-API.postman_collection.json` choose pannunga. Collection name **Student Results API**. `baseUrl` = `http://localhost:3000`. Collection saves actual Kavin/Tharindu/Zero IDs automatically.

The 13 requests must run in order on the original baseline. Existing completed database-ai reset panna vendam. Current data-ku read requests manually inspect pannalaam; seed-summary assertions naturally differ after Task 6. Desktop Postman UI execution/screenshots remain a manual review item; automated execution of those exact scripts is already recorded.

## Database files / importing on a separate clean installation

This workspace's database already exists. **Do not rerun 01/02 here.**

For a new clean target, either import the final export OR run schema then original seeds; both together run panna duplicate errors varum. phpMyAdmin **Server → Import → Choose File → database/icst_results.sql → Go** imports the final four-student state into a target without `icst_results`. Export intentionally contains no DROP statements, user accounts or passwords. A restore/import was not executed against the current database.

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

| Command | Tanglish explanation |
|---|---|
| `Get-ChildItem`, `rg --files` | Existing files/instructions inspect pannom; user files preserve pannom |
| `mysql.exe ... SELECT / SHOW CREATE TABLE` | Existing schema/data read-only verify pannom |
| `npm.cmd init -y` | package.json initialize pannom |
| `npm.cmd pkg set type=module` | import/export enable pannom |
| `npm.cmd install express mysql2` | Required two packages install pannom; audit reported 0 vulnerabilities |
| `npm.cmd pkg set ...` | dev/start/test scripts and metadata configure pannom |
| `git init` | Local repository initialize pannom |
| `node tools/setup-user.mjs` | Random password private-ah generate; least-privilege user + ignored .env create pannom |
| `node tools/create-postman.mjs` | Exact lab collection generate pannom |
| `npm.cmd test` / `npm.cmd run test:fullstack` | Automated assertions execute pannom; details above |
| `mysqldump.exe ... --single-transaction --skip-add-drop-table --databases icst_results` | Consistent schema/data export; existing DB modify pannadhu |
| `Start-Process ... mysqld.exe ... -WindowStyle Hidden` | Outage test-kku appuram same configuration-la DB service restore pannom |
| `git check-ignore`, staged secret scan, `git diff --check` | Secret/PDF exclusions and formatting verify pannom |
| `git add`, `git commit`, `git branch -M main` | Only selected project files stage/commit; submission branch prepare pannom |

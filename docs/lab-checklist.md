# Lab Sheet 07 completion checklist

Status distinguishes user-reported manual learning, automated verification, and pending visual/manual work. No screenshots or manual observations were invented.

| Part / page | Requirement | Status / evidence |
|---|---|---|
| General p1 | Individual work, type and predict before running, clear commits | Mentor notes provided; typing/predictions must be the learner's own work. Commits grouped by implemented changes; no fabricated historical commits |
| 1 p2 | Persistence, relational terms, three tiers | Implemented and explained in learning-notes.md; learner self-check pending |
| 2 p3 | XAMPP, Apache, MySQL, phpMyAdmin | Previously verified localhost 200 and database access; XAMPP path is C:\xampp_new. Actual MySQL outage/recovery tested |
| 2 p3 | Inspect Status/User accounts/Variables; phpMyAdmin stop/refresh observation | Manual UI learning observation not recorded by automation; learner review pending |
| 3 p4 | Exact schema and 01-create.sql | Existing schema verified, file created; NOT rerun |
| 3 p5 | Three modules and students; 02-insert.sql | Original students verified, file created; NOT reseeded |
| 3 p5 | Task 3.1 constraint predictions/errors and two-sentence explanation | User reports exercises completed; missing marks rejected in session strict mode; accidental Amal records removed by user. Original prediction/error wording not invented |
| 4 p6–7 | SQL reading, JOIN/LEFT JOIN, Tasks 4.1/4.2 | User reports executed in phpMyAdmin; original baseline verified; SQL learning reference retained |
| 4 p7 | Task 4.3 SQL challenge | Optional, not executed; mandatory Part 8 challenge completed instead |
| 5 p8 | results_app + four privileges on icst_results | PASS: SELECT/INSERT/UPDATE/DELETE; global USAGE only; no extra roles/table grants |
| 5 p8 | Remove saved password before commit | PASS: 03-user.sql placeholder, .env ignored; staged files checked against real password |
| 6 p9–11 | Exact folders, only express/mysql2, env/watch, pool, startup/error handlers | PASS: installed and server connected; wrong-password and DB-unavailable startup tested |
| 6 p10 | Exact grade scale | PASS: all 101 integer values checked |
| 6 p12–13 | List/filter/summary/by-id/POST/DELETE TODOs + validation | PASS: exact collection and additional validation assertions |
| 6 p14 | Exact 13 Postman tests, actual IDs, ordered sequence | PASS in automated collection-script runner; desktop Postman execution not performed |
| 6 p14 | Tharindu timestamp/DB edit/grade/persistence/outage | PASS: id12 created_at 2026-12-29 23:03:10 Asia/Colombo; direct DB edit45 → C; Node restart retained data; outage500/recovery200 |
| 7 p15–16 | Unsafe normal/injection/quoted-name comparison | PASS using isolated loopback-only temporary demo route; never mounted in final app |
| 7 p15–16 | Safe search and placeholders; explain attack | PASS safe normal/O'Brien/injection checks; explanation supplied for learner review |
| 8 p17–19 | Exact frontend files, fetch, summary, safe textContent | Implemented; actual frontend JavaScript executed with DOM adapter against live API and DB |
| 8 p20 | Nine full-stack cases | All nine integration equivalents passed; real browser layout, colour rendering and human clicks remain manual |
| 8 p20 | Update Student challenge | PASS PUT200/400/404, unchanged-update200; frontend Edit → Save → DB and grade verified |
| 8 p20 | Final export database/icst_results.sql | PASS exported/structurally checked; restore not run against current database |
| Reference p21 | Troubleshooting | Connection/access/JSON/process-restart issues handled and recorded |
| Review p22 | Ten self-check questions | Answer guidance in learning-notes.md; learner should answer in own words |
| Reference p23 | Quick reference | Covered by SQL/code and documentation |
| Submission | Git commits and GitHub upload | Local commits prepared; GitHub destination/authentication/push remain manual |

## Actual verification notes

- Initial collection-runner cross-realm object comparison failed; fixed by comparing JSON values. Clean rerun passed all 13.
- Initial frontend-runner process-stop check assumed numeric exitCode; Windows signalCode handling fixed. Clean rerun reached persistence/outage checks.
- Sandbox blocked DB child-process recovery; service restored with existing configuration via approved escalation. Full outage/recovery suite then passed.
- Test runner child lifetime required a separate persistent service restart; database was restored and verified again before export. Test restart helper now requests detached child mode.
- No schema/seed scripts were rerun, no databases dropped/truncated, original three student rows unchanged.
- Browser/native automation host was unavailable. DOM-adapter results are not claimed as real browser screenshots or desktop Postman runs.
- Git metadata ownership differs between sandbox and normal Windows user. Automatic approval review rejected recursive ownership changes; no ownership or global trust change was made. Project-specific command-level `safe.directory` is used instead; README gives working submission commands.

## Remaining manual review/submission

1. Browser address bar → `http://localhost:3000`: inspect form/table/summary, colours and mobile layout; try Edit/Cancel/Save.
2. Postman → Import → select the collection. Inspect saved requests/assertions; don't reset the current DB just to repeat the original-baseline sequence.
3. Complete personal predictions, error explanations, Part 2 tab inspection and page22 self-check answers in your own words.
4. Read the recorded evidence; collect any instructor-required screenshots without exposing `.env`.
5. Create/select GitHub repository, add its remote URL, authenticate and push `main`; submit the repository URL.

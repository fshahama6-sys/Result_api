# Manual learning reference (not a claim that the learner typed these answers)

Task 3.1 and Tasks 4.1/4.2 were already completed in phpMyAdmin according to the user's verified state. We did not repeat their mutations or invent exact past error messages. Missing marks was rejected with session strict mode; both accidental Amal records had already been removed.

## Part 3: predict before running

The five lab inputs test: marks150 (CHECK), omitted marks (required field / strict mode), NULL name (NOT NULL), repeated module code (PK), and unknown module (FK). Write the predicted broken rule and actual observed error in your own words. Failed inserts can consume AUTO_INCREMENT numbers; uniqueness matters, continuity does not.

Database rules useful yen? API validation user-ku friendly error kudukkum. Database constraints direct phpMyAdmin/other-program writes-kum rules enforce pannum; invalid relationships/data store aagaama stop pannum.

## Part 4 SQL reference (not executed again)

```sql
SELECT * FROM students;
SELECT name, marks FROM students WHERE marks >= 70;
SELECT name, marks FROM students WHERE name LIKE 'K%';
SELECT name, marks FROM students ORDER BY marks DESC LIMIT 2;
SELECT COUNT(*), AVG(marks), MAX(marks) FROM students;
SELECT module_code, COUNT(*) FROM students GROUP BY module_code;

-- Task 4.1 query 3: original baseline -> 3,77.7,91,3
SELECT COUNT(*) AS count, ROUND(AVG(marks), 1) AS average,
       MAX(marks) AS highest, SUM(marks >= 40) AS passed
FROM students;

SELECT s.name, s.marks, m.title
FROM students s JOIN modules m ON s.module_code = m.code;

SELECT m.title, COUNT(s.id) AS students
FROM modules m LEFT JOIN students s ON s.module_code = m.code
GROUP BY m.code, m.title;
```

Task4.2 completed sequence: Kavin64→82; Sanduni58/HDIT12104 added; module counts3/1/0; Sanduni removed by actual id; Kavin restored64. Before UPDATE/DELETE, SELECT with the same WHERE. Name unique illa; primary-key id one row identify pannum.

Optional Part4.3 questions: AVG for an empty module is NULL; lowest baseline student Kavin64; module movement needs an existing module; referenced module deletion is prevented by the FK. These optional mutations were not run here.

## Part 7 explanation

Unsafe string joining-la `x' OR '1'='1` input quote-ai close panni always-true condition add pannum; every row match aagum. Placeholder-la complete input one text value-ah send aagum, SQL syntax-ah interpret aagadhu; matching name illa-na empty array. O'Brien unsafe quote parsing break pannum; safe query literal name-ah search pannum. Automated tests proved this with a temporary loopback demo route and the final safe route. Final application exposes only parameterised search.

## Page 22 answer guidance

1. Database benefits: restart persistence, enforced rules/relationships, concurrent access; backups/indexed search/permissions are other examples.
2. PK uniquely identifies a row (`students.id`, `modules.code`); FK references another table's key (`students.module_code`).
3. TINYINT UNSIGNED stores small nonnegative integers; numeric comparisons/averages make sense. VARCHAR is text and permits nonnumeric content unless separately checked.
4. `SELECT name FROM students WHERE marks < 40 ORDER BY marks ASC;`
5. JOIN returns matches; LEFT JOIN also keeps left-side modules without students. COUNT(s.id) counts actual students, not an unmatched placeholder row.
6. DELETE without WHERE removes every row. First inspect SELECT with the intended WHERE, use actual PK and verify affected rows.
7. Least privilege: app has only SELECT/INSERT/UPDATE/DELETE on icst_results; no schema/admin privileges.
8. .env separates local credentials from source. .gitignore excludes it; .env.example contains fake values. Never commit credentials in SQL scripts either.
9. SQL injection changes query syntax when input is concatenated. Placeholders send values separately, protecting even quoted names.
10. Browser calls Express via fetch; Express validates and controls DB access. Database credentials stay on the server.

Rewrite these in your own words and demonstrate understanding; don't label supplied guidance as your own prior observations.

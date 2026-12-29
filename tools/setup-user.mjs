// One-time local setup. Never prints the generated password or credential SQL.
import { randomBytes } from 'node:crypto';
import { access, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

try { await access('.env'); console.error('.env already exists; refusing to replace credentials.'); process.exit(1); }
catch (err) { if (err.code !== 'ENOENT') throw err; }
const executable = 'C:/xampp_new/mysql/bin/mysql.exe';
function admin(sql) {
  const r = spawnSync(executable, ['--host=127.0.0.1', '--user=root', '--batch', '--skip-column-names'],
    { input: sql, encoding: 'utf8', windowsHide: true });
  if (r.status !== 0) throw new Error('Database setup failed; administrator access or account state needs review. No credentials printed.');
  return r.stdout.trim();
}
const existing = admin("SELECT COUNT(*) FROM mysql.user WHERE User='results_app';");
if (existing !== '0') throw new Error('results_app already exists; refusing to replace or alter an existing account.');
const password = randomBytes(36).toString('base64url');
admin(`CREATE USER 'results_app'@'127.0.0.1' IDENTIFIED BY '${password}';
GRANT SELECT, INSERT, UPDATE, DELETE ON icst_results.* TO 'results_app'@'127.0.0.1';`);
await writeFile('.env', `DB_HOST=127.0.0.1\nDB_PORT=3306\nDB_USER=results_app\nDB_PASSWORD=${password}\nDB_NAME=icst_results\n`, { flag: 'wx', mode: 0o600 });
console.log('Created results_app with four database-only privileges. Generated credentials saved to ignored .env; password not displayed.');

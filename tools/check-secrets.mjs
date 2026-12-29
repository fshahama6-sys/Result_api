import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
// Trust only this explicitly selected project for this command, not a global Git exception.
const gitArgs=['-c',`safe.directory=${process.cwd().replaceAll('\\','/')}`];
const paths=execFileSync('git',[...gitArgs,'diff','--cached','--name-only','--diff-filter=ACMR','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
assert.ok(process.env.DB_PASSWORD,'Load local .env to check staged files without printing its value.');
for(const path of paths){
  assert.ok(path!=='.env'&&!/\.pdf$/i.test(path)&&!path.startsWith('node_modules/'),'Excluded path staged: '+path);
  const content=execFileSync('git',[...gitArgs,'show',':'+path],{encoding:'utf8',maxBuffer:10_000_000});
  assert.ok(!content.includes(process.env.DB_PASSWORD),'Local password found in staged file; commit blocked.');
}
console.log(`PASS: ${paths.length} staged files scanned; local password and excluded paths absent.`);

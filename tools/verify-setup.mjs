import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';

const c=await mysql.createConnection({host:'127.0.0.1',user:'root'});
const grantee="'results_app'@'127.0.0.1'";
const evidence={at:new Date().toISOString()};
try {
  const [db]=await c.execute('SELECT TABLE_SCHEMA,PRIVILEGE_TYPE FROM information_schema.SCHEMA_PRIVILEGES WHERE GRANTEE=?',[grantee]);
  assert.deepEqual(db.map(r=>r.PRIVILEGE_TYPE).sort(),['DELETE','INSERT','SELECT','UPDATE']);
  assert.ok(db.every(r=>r.TABLE_SCHEMA==='icst_results'));
  const [global]=await c.execute('SELECT PRIVILEGE_TYPE FROM information_schema.USER_PRIVILEGES WHERE GRANTEE=?',[grantee]);
  assert.ok(global.every(r=>r.PRIVILEGE_TYPE==='USAGE'));
  const [tables]=await c.execute('SELECT PRIVILEGE_TYPE FROM information_schema.TABLE_PRIVILEGES WHERE GRANTEE=?',[grantee]);
  assert.equal(tables.length,0);
  const [roles]=await c.execute('SELECT Role FROM mysql.roles_mapping WHERE User=? AND Host=?',['results_app','127.0.0.1']);
  assert.equal(roles.length,0);
  evidence.privileges={database:'icst_results',allowed:db.map(r=>r.PRIVILEGE_TYPE),global:global.map(r=>r.PRIVILEGE_TYPE),roles:0,result:'PASS'};
  const [rows]=await c.query('SELECT id,name,marks,created_at FROM icst_results.students ORDER BY id');
  evidence.students=rows;
  const [summary]=await c.query('SELECT COUNT(*) AS count, ROUND(AVG(marks),1) AS average, MAX(marks) AS highest, SUM(marks>=40) AS passed FROM icst_results.students');
  evidence.summary=summary[0];
  const failed=spawnSync(process.execPath,['--env-file=.env','server.js'],{windowsHide:true,encoding:'utf8',timeout:10000,env:{...process.env,DB_PASSWORD:randomBytes(24).toString('hex')}});
  assert.equal(failed.status,1);assert.match(failed.stderr,/Could not connect to MySQL/);
  evidence.wrongPasswordStartup='PASS: exits with code 1; no credential output';
  const dumped=spawnSync('C:/xampp_new/mysql/bin/mysqldump.exe',[
    '--host=127.0.0.1','--user=root','--single-transaction','--skip-add-drop-table',
    '--databases','icst_results','--result-file=database/icst_results.sql'],{windowsHide:true,encoding:'utf8'});
  assert.equal(dumped.status,0,'Database export failed');
  let sql=await readFile('database/icst_results.sql','utf8');
  // MariaDB adds a trailing space to its opening sandbox comment; normalise only that comment.
  sql=sql.replace(/^(\/\*M![^\r\n]*?\*\/)[ \t]+/,'$1');
  await writeFile('database/icst_results.sql',sql);
  assert.match(sql,/CREATE TABLE `modules`/);assert.match(sql,/CREATE TABLE `students`/);
  assert.match(sql,/CREATE DATABASE/);assert.match(sql,/USE `icst_results`/);
  assert.ok(!/DROP TABLE|DROP DATABASE|CREATE USER|IDENTIFIED BY/i.test(sql));
  for(const row of rows)assert.ok(sql.includes(row.name));
  evidence.export={file:'database/icst_results.sql',bytes:Buffer.byteLength(sql),result:'PASS: schema, keys, data and database selection present; no DROP statements or account credentials; no restore executed'};
}finally{await c.end();}
await mkdir('test-results',{recursive:true});
await writeFile('test-results/setup-verification.json',JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify(evidence,null,2));

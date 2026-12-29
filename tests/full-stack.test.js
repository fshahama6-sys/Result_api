import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import { createFrontend } from './dom-harness.js';

const base='http://localhost:3000';
const mysqlExe='C:/xampp_new/mysql/bin/mysql.exe';
let server;
let databaseStopped=false;
let databaseProcess;
let output='';
const results=[];
const fixtures=new Set();
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,label){for(let n=0;n<80;n++){try{if(await fn())return;}catch{}await delay(100);}throw new Error('Timed out: '+label);}
async function startServer(){
  server=spawn(process.execPath,['--env-file=.env','server.js'],{cwd:process.cwd(),windowsHide:true,stdio:['ignore','pipe','pipe']});
  server.stdout.on('data',b=>{output+=b;});server.stderr.on('data',b=>{output+=b;});
  await until(async()=>{if(server.exitCode!==null)throw new Error('Server exited');return (await fetch(base+'/api/students')).ok;},'server startup');
}
async function stopServer(){
  if(server&&server.exitCode===null&&server.signalCode===null){
    server.kill();
    await until(()=>server.exitCode!==null||server.signalCode!==null,'server stop');
  }
}
async function admin(sql,values=[]){const c=await mysql.createConnection({host:'127.0.0.1',user:'root',connectTimeout:2000});try{return (await c.execute(sql,values))[0];}finally{await c.end();}}
async function startDatabase(){
  databaseProcess=spawn('C:/xampp_new/mysql/bin/mysqld.exe',['--defaults-file=C:/xampp_new/mysql/bin/my.ini','--standalone'],{cwd:'C:/xampp_new',windowsHide:true,stdio:'ignore',detached:true});
  await until(async()=>{await admin('SELECT 1');return true;},'database restart');
  databaseStopped=false;
  databaseProcess.unref();
}
function pass(name,detail){results.push({name,result:'PASS',detail});console.log('PASS: '+name+' — '+detail);}

test('Task 6 persistence, frontend integration, Update challenge, and DB outage/recovery',async()=>{
  await startServer();
  try{
    const [tharindu]=await admin("SELECT id,name,marks,created_at FROM icst_results.students WHERE name='Tharindu' ORDER BY id DESC LIMIT 1");
    assert.ok(tharindu,'Run the 13-request lab sequence first');
    await admin('UPDATE icst_results.students SET marks=? WHERE id=?',[45,tharindu.id]);
    let data=await (await fetch(base+'/api/students/'+tharindu.id)).json();assert.equal(data.grade,'C');
    pass('Task 6 direct database edit',`Tharindu id ${tharindu.id}, created_at ${tharindu.created_at.toISOString()}, marks 45, API grade C`);
    const ui=await createFrontend();
    assert.ok(ui.findRow('Nimali'));assert.match(ui.elements.summary.textContent,/Students: 4/);
    pass('Full-stack 1','Real frontend script loaded database students and summary via fetch');
    await ui.submit('Dilani','88');assert.match(ui.elements.message.textContent,/Dilani added/);
    assert.ok(ui.findRow('Dilani'));
    const [dilani]=await admin("SELECT id,marks FROM icst_results.students WHERE name='Dilani' ORDER BY id DESC LIMIT 1");fixtures.add(dilani.id);assert.equal(dilani.marks,88);
    pass('Full-stack 2','Dilani 88 added by frontend; success class ok; database row exists');
    assert.equal(ui.elements.message.className,'ok');
    await admin('UPDATE icst_results.students SET marks=? WHERE id=?',[95,dilani.id]);await ui.reload();
    assert.equal(ui.findRow('Dilani').children[1].textContent,'95');assert.equal(ui.findRow('Dilani').children[2].textContent,'A+');
    pass('Full-stack 3','Direct database edit to 95 displayed with A+');
    const before=await (await fetch(base+'/api/students')).json();
    await stopServer();await startServer();
    assert.deepEqual(await (await fetch(base+'/api/students')).json(),before);await ui.reload();
    pass('Full-stack 4 / Task 6 persistence','Stopped/restarted Node; all rows unchanged');
    const count=before.length;
    await ui.submit('','50');assert.match(ui.elements.message.textContent,/Name is required/);assert.equal(ui.elements.message.className,'error');
    assert.equal((await (await fetch(base+'/api/students')).json()).length,count);
    pass('Full-stack 5','Empty name rejected; no row added');
    await ui.submit('Big','150');assert.match(ui.elements.message.textContent,/Marks must be between 0 and 100/);
    pass('Full-stack 6','Big 150 rejected and server error shown');
    await ui.submit('<b>Hi</b>','50');
    const literal=ui.findRow('<b>Hi</b>');assert.ok(literal);assert.equal(literal.children[0].textContent,'<b>Hi</b>');assert.equal(literal.children[0].children.length,0);
    const [hi]=await admin('SELECT id FROM icst_results.students WHERE name=? ORDER BY id DESC LIMIT 1',['<b>Hi</b>']);fixtures.add(hi.id);
    pass('Full-stack 7','Name inserted as literal textContent, no HTML child elements');
    await ui.action('Dilani','Edit');await ui.submit('Dilani','75');
    assert.match(ui.elements.message.textContent,/Dilani updated/);assert.equal(ui.findRow('Dilani').children[2].textContent,'A');
    assert.equal((await admin('SELECT marks FROM icst_results.students WHERE id=?',[dilani.id]))[0].marks,75);
    pass('Update frontend challenge','Edit click → form → PUT → grade A; database marks 75');
    await ui.action('Dilani','Remove');await ui.action('<b>Hi</b>','Remove');
    assert.equal(ui.findRow('Dilani'),undefined);assert.equal(ui.findRow('<b>Hi</b>'),undefined);
    assert.equal((await admin('SELECT id FROM icst_results.students WHERE id IN (?,?)',[dilani.id,hi.id])).length,0);
    fixtures.clear();pass('Full-stack 8','Both test fixtures removed through frontend and absent in database');
    const shutdown=spawnSync(mysqlExe,['--host=127.0.0.1','--user=root','--execute=SHUTDOWN'],{windowsHide:true,encoding:'utf8'});
    assert.equal(shutdown.status,0,'Database shutdown failed');databaseStopped=true;
    const response=await fetch(base+'/api/students');assert.equal(response.status,500);assert.deepEqual(await response.json(),{error:'Something went wrong on the server'});
    await ui.reload();assert.equal(ui.elements.message.className,'error');assert.equal(ui.elements.message.textContent,'Could not load students. Is the server running?');
    pass('Full-stack 9 / Task 6 outage','Actual database stopped; API 500; frontend load error');
    // Also prove a new Node process exits before listen when DB is unavailable.
    const failed=spawnSync(process.execPath,['--env-file=.env','server.js'],{encoding:'utf8',windowsHide:true,timeout:10000});
    assert.equal(failed.status,1);assert.match(failed.stderr,/Could not connect to MySQL/);
    pass('Startup failure','Database unavailable → server exits with code 1');
    await startDatabase();
    await ui.reload();assert.match(ui.elements.summary.textContent,/Students: 4/);
    assert.equal((await fetch(base+'/api/students')).status,200);
    pass('Database recovery','MariaDB restarted with original configuration; API responds 200');
  }finally{
    try {
      if(databaseStopped)await startDatabase();
      for(const id of fixtures)await admin('DELETE FROM icst_results.students WHERE id=?',[id]);
    } finally {
      await stopServer();
      await mkdir('test-results',{recursive:true});
      await writeFile('test-results/full-stack-results.json',JSON.stringify({at:new Date().toISOString(),mode:'Real frontend JS with lightweight DOM adapter + live HTTP + MariaDB; no browser rendering',results,serverLog:output},null,2));
    }
  }
});

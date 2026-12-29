import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import vm from 'node:vm';
import express from 'express';
import { pool } from '../db.js';
import { getGrade } from '../utils/grade.js';

const base = 'http://localhost:3000';
const events = [];
const fixtures = new Set();
const original = [{name:'Nimali',marks:78,grade:'A'},{name:'Kavin',marks:64,grade:'B'},{name:'Fathima',marks:91,grade:'A+'}];
async function request(method,path,body) {
  const res = await fetch(base+path, {method, ...(body !== undefined ? {
    headers:{'Content-Type':'application/json'},body:typeof body==='string'?body:JSON.stringify(body)}:{})});
  const text = await res.text();
  return { status:res.status, text, data:text?JSON.parse(text):undefined };
}

test('ICST grading: every integer 0 through 100', () => {
  const bands=[[29,'E'],[34,'D'],[39,'D+'],[44,'C-'],[49,'C'],[54,'C+'],[59,'B-'],[64,'B'],[69,'B+'],[74,'A-'],[84,'A'],[100,'A+']];
  for(let marks=0;marks<=100;marks++) assert.equal(getGrade(marks),bands.find(([max])=>marks<=max)[1]);
});

test('Exact Postman collection: all 13 requests and scripts in order', async () => {
  // The collection is intentionally baseline-sensitive. Never delete user rows to reset it.
  const before=await request('GET','/api/students');
  assert.deepEqual(before.data.map(({name,marks,grade})=>({name,marks,grade})),original,
    'Baseline differs: use the recorded first run; do not reseed or delete existing records.');
  const c=JSON.parse(await readFile('postman/Student-Results-API.postman_collection.json','utf8'));
  assert.equal(c.item.length,13);
  const variables={baseUrl:base};
  for(const item of c.item){
    const url=item.request.url.replace(/\{\{(\w+)\}\}/g,(_,k)=>variables[k]);
    const r=await request(item.request.method,url.slice(base.length),item.request.body?.raw);
    if(r.status===201) fixtures.add(r.data.id);
    // Postman scripts execute in a VM realm; compare JSON values, not realm prototypes.
    const normal=value=>JSON.parse(JSON.stringify(value));
    const chain=value=>({to:{eql:expected=>assert.deepEqual(normal(value),normal(expected)),match:expected=>assert.match(value,expected),be:{a:type=>assert.equal(typeof value,type)}}});
    const pm={response:{to:{have:{status:s=>assert.equal(r.status,s)}},json:()=>r.data,text:()=>r.text},
      test:(name,fn)=>{fn();},expect:chain,collectionVariables:{set:(k,v)=>{variables[k]=v;}}};
    vm.runInNewContext(item.event[0].script.exec.join('\n'),{pm},{timeout:1000});
    events.push({test:item.name,status:r.status,result:'PASS'});
    console.log(`${item.name}: PASS (${r.status})`);
    if(item.name.startsWith('10'))fixtures.delete(Number(variables.zeroId));
  }
  // Tharindu is intentional lab data, retained for Task 6 and the final export.
  fixtures.delete(Number(variables.tharinduId));
  await mkdir('test-results',{recursive:true});
  await writeFile('test-results/lab-13-results.json',JSON.stringify({at:new Date().toISOString(),variables,events},null,2));
});

test('Update challenge, additional validation, and safe/unsafe SQL learning comparison', async () => {
  const created=await request('POST','/api/students',{name:"O'Brien",marks:50});
  assert.equal(created.status,201); const id=created.data.id;fixtures.add(id);
  try {
    let r=await request('PUT',`/api/students/${id}`,{name:"O'Brien",marks:85});
    assert.equal(r.status,200);assert.equal(r.data.grade,'A+');
    r=await request('PUT',`/api/students/${id}`,{name:'',marks:101});assert.equal(r.status,400);
    r=await request('PUT','/api/students/4294967295',{name:'Missing',marks:40});assert.equal(r.status,404);
    r=await request('PUT',`/api/students/${id}`,{name:"O'Brien",marks:85});assert.equal(r.status,200,'No-change update must succeed');
    r=await request('GET','/api/students/search?name='+encodeURIComponent("O'Brien"));assert.equal(r.data[0].id,id);
    const attack="x' OR '1'='1";
    // Isolated, loopback-only teaching server; never mounted in the final application.
    const demo=express();
    demo.get('/search',async(req,res)=>{
      const name=String(req.query.name??'');
      try {
        const [rows]=await pool.query(`SELECT id,name,marks FROM students WHERE name = '${name}'`);
        res.json(rows);
      }catch{res.status(500).json({error:'Unsafe SQL parsing failed'});}
    });
    const demoServer=await new Promise(resolve=>{const s=demo.listen(0,'127.0.0.1',()=>resolve(s));});
    try{
      const demoUrl=`http://127.0.0.1:${demoServer.address().port}/search?name=`;
      assert.equal((await (await fetch(demoUrl+'Nimali')).json()).length,1);
      const unsafe=await (await fetch(demoUrl+encodeURIComponent(attack))).json();assert.ok(unsafe.length>=4);
      assert.equal((await fetch(demoUrl+encodeURIComponent("O'Brien"))).status,500);
    }finally{await new Promise(resolve=>demoServer.close(resolve));}
    r=await request('GET','/api/students/search?name='+encodeURIComponent(attack));assert.deepEqual(r.data,[]);
    for(const marks of [null,true,[],{},' ',1.5])assert.equal((await request('POST','/api/students',{name:'Invalid',marks})).status,400);
    assert.equal((await request('POST','/api/students',{name:'x'.repeat(51),marks:40})).status,400);
    assert.equal((await request('GET','/api/students?minMarks=bad')).status,400);
    assert.equal((await request('GET','/not-a-route')).status,404);
    events.push({test:'Update, unchanged update, validation and injection checks',result:'PASS'});
  } finally {await request('DELETE',`/api/students/${id}`);fixtures.delete(id);}
});

test.after(async()=>{
  for(const id of fixtures)await request('DELETE',`/api/students/${id}`);
  await pool.end();
});

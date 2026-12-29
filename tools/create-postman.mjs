import { writeFile } from 'node:fs/promises';
const tests = [];
function add(name, method, path, status, checks = [], body) {
  const script = [
    `pm.test('HTTP ${status}', () => pm.response.to.have.status(${status}));`,
    ...(status !== 204 ? ['const data = pm.response.json();'] : []), ...checks,
  ];
  tests.push({ name, request: { method,
    header: body !== undefined ? [{ key: 'Content-Type', value: 'application/json' }] : [],
    url: '{{baseUrl}}' + path,
    ...(body !== undefined ? { body: { mode: 'raw', raw: typeof body === 'string' ? body : JSON.stringify(body), options: { raw: { language: 'json' } } } } : {}),
  }, event: [{ listen: 'test', script: { type: 'text/javascript', exec: script } }] });
}
add('01 List original students', 'GET', '/api/students', 200, [
  "pm.test('Original three students and grades', () => pm.expect(data.map(({name,marks,grade})=>({name,marks,grade}))).to.eql([{name:'Nimali',marks:78,grade:'A'},{name:'Kavin',marks:64,grade:'B'},{name:'Fathima',marks:91,grade:'A+'}]));",
  "pm.collectionVariables.set('kavinId', data.find(s=>s.name==='Kavin').id);",
]);
add('02 Minimum marks 70', 'GET', '/api/students?minMarks=70', 200, ["pm.test('Nimali and Fathima only',()=>pm.expect(data.map(s=>s.name)).to.eql(['Nimali','Fathima']));"]);
add('03 Original summary', 'GET', '/api/students/summary', 200, ["pm.test('Seed summary',()=>pm.expect(data).to.eql({count:3,average:77.7,highest:91,passed:3}));"]);
add('04 Kavin by actual id', 'GET', '/api/students/{{kavinId}}', 200, ["pm.test('Kavin grade B',()=>{pm.expect(data.name).to.eql('Kavin');pm.expect(data.grade).to.eql('B');});"]);
add('05 Missing id 99', 'GET', '/api/students/99', 404, ["pm.test('Missing student',()=>pm.expect(data.error).to.eql('Student not found'));"]);
add('06 Create Tharindu 35', 'POST', '/api/students', 201, ["pm.test('New id and D+',()=>{pm.expect(data.id).to.be.a('number');pm.expect(data.name).to.eql('Tharindu');pm.expect(data.marks).to.eql(35);pm.expect(data.grade).to.eql('D+');});", "pm.collectionVariables.set('tharinduId', data.id);"], {name:'Tharindu',marks:35});
add('07 Empty name and 150 marks', 'POST', '/api/students', 400, ["pm.test('Both validation errors',()=>pm.expect(data.errors).to.eql(['Name is required.','Marks must be between 0 and 100.']));"], {name:'  ',marks:150});
add('08 Empty object', 'POST', '/api/students', 400, ["pm.test('Required values',()=>pm.expect(data.errors).to.eql(['Name is required.','Marks must be a number.']));"], {});
add('09 Zero is valid', 'POST', '/api/students', 201, ["pm.test('Zero grade E',()=>{pm.expect(data.name).to.eql('Zero');pm.expect(data.marks).to.eql(0);pm.expect(data.grade).to.eql('E');});", "pm.collectionVariables.set('zeroId', data.id);"], {name:'Zero',marks:0});
add('10 Delete Zero', 'DELETE', '/api/students/{{zeroId}}', 204, ["pm.test('No response body',()=>pm.expect(pm.response.text()).to.eql(''));"]);
add('11 Delete Zero again', 'DELETE', '/api/students/{{zeroId}}', 404, ["pm.test('Missing student',()=>pm.expect(data.error).to.eql('Student not found'));"]);
add('12 Summary after additions', 'GET', '/api/students/summary', 200, ["pm.test('Four-student summary',()=>pm.expect(data).to.eql({count:4,average:67,highest:91,passed:3}));"]);
add('13 Malformed JSON', 'POST', '/api/students', 400, ["pm.test('JSON error',()=>pm.expect(data.error).to.match(/json/i));"], '{ bad json');
const collection = { info: { name: 'Student Results API', schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  description: 'Exact 13 requests from Lab Sheet 07 page 14. Run once, in order, against the original three-student baseline. This collection writes test data. Do not reset an existing database just to rerun it.' },
  variable: [{key:'baseUrl',value:'http://localhost:3000'},{key:'kavinId',value:''},{key:'tharinduId',value:''},{key:'zeroId',value:''}], item: tests };
await writeFile('postman/Student-Results-API.postman_collection.json', JSON.stringify(collection,null,2)+'\n');
console.log('Created importable collection with exactly 13 lab requests and assertions.');

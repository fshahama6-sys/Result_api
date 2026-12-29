// Lightweight DOM adapter for running the real public/app.js against the live API.
// This verifies JS/HTTP/database integration, not browser layout or accessibility.
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

class Element {
  constructor(tag='div') { this.tagName=tag.toUpperCase();this.children=[];this.events={};this.value='';this.className='';this.hidden=false;this.attributes={}; }
  set textContent(value) { this.text=String(value);this.children=[]; }
  get textContent() { return (this.text??'')+this.children.map(c=>c.textContent).join(''); }
  append(child) { this.children.push(child); }
  addEventListener(type,fn) { this.events[type]=fn; }
  setAttribute(key,value) {this.attributes[key]=value;}
  focus() {}
}
export async function createFrontend() {
  const elements=Object.fromEntries(['add-form','name','marks','message','rows','summary','submit-button','cancel-edit'].map(id=>[id,new Element()]));
  elements['add-form'].reset=()=>{elements.name.value='';elements.marks.value='';};
  const document={getElementById:id=>elements[id],createElement:tag=>new Element(tag)};
  const context={document,fetch:(url,options)=>fetch(new URL(url,'http://localhost:3000'),options),console};
  const script=await readFile('public/app.js','utf8');
  vm.runInNewContext(script+'\nglobalThis.ui = {loadAll};',context,{timeout:2000});
  await context.ui.loadAll();
  return {elements,reload:context.ui.loadAll,
    async submit(name,marks){elements.name.value=name;elements.marks.value=marks;await elements['add-form'].events.submit({preventDefault(){}});},
    findRow(name){return elements.rows.children.find(tr=>tr.children[0]?.textContent===name);},
    async action(name,label){const row=this.findRow(name);if(!row)throw new Error('Missing row '+name);const button=row.children[3].children.find(b=>b.textContent===label);await button.events.click();},
  };
}

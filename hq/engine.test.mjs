import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import HQ from './engine.js';
const make=()=>({name:'Little World',memory:'private-A',tasks:[],logs:[]});
test('nine specialist profiles and bounded local delegation',()=>{
 assert.equal(new Set(HQ.people.map(p=>p.id)).size,9);
 assert.deepEqual(HQ.plan('riset\nbug UI\naudit\nIELTS\nbiaya').map(t=>t.agent),['atlas','forge','sentinel','scholar','ledger']);
 assert.throws(()=>HQ.plan('x\n'.repeat(13)));assert.throws(()=>HQ.plan('  '));
});
test('invalid, zero and overflowing quantities fail',()=>{
 assert.match(HQ.budget('Meja | 2 | 1500\nKursi | 3 | 1000'),/Total Rp6\.000/);
 for(const s of ['a|0|10','a|1|3.5','a|9007199254740992|0','a|2|9007199254740991'])assert.throws(()=>HQ.budget(s));
});
test('only approved input in the same project enters the prompt',()=>{
 const p=make(),t={agent:'muse',dep:'A',brief:'Test'};
 const other=make();other.tasks.push({id:'A',state:'done',output:'cannot leak'});
 assert.throws(()=>HQ.prompt(p,t));p.tasks.push({id:'A',state:'review',output:'local only'});
 assert.throws(()=>HQ.local(p,t));p.tasks[0].state='done';
 assert.match(HQ.prompt(p,t),/local only/);assert.doesNotMatch(HQ.prompt(p,t),/cannot leak/);
});
test('status reflects active work before stale approvals',()=>{
 const p=make();for(const state of ['done','queued','review','running']){p.tasks.push({agent:'forge',state});assert.equal(HQ.status(p,'forge'),state)}
 assert.equal(HQ.status(p,'muse'),'idle')
});
test('backup recovery resets interrupted requests and rejects malformed IDs',()=>{
 const p=make();p.tasks.push({...HQ.plan('test')[0],id:crypto.randomUUID(),at:new Date(),state:'running'});
 assert.equal(HQ.recover(JSON.stringify(p)).tasks[0].state,'queued');
 p.tasks[0].id='"><script>';assert.throws(()=>HQ.recover(JSON.stringify(p)));
});
const read=name=>fs.readFileSync(new URL(name,import.meta.url),'utf8');
function harness(store=new Map()){
 const elements={},noop=()=>{},events={};
 const ctx=new Proxy({measureText:s=>({width:s.length*5}),createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
 const el=()=>({innerHTML:'',style:{},classList:{toggle:noop},elements:{items:{}},setAttribute:noop,showModal(){this.open=true},close(){this.open=false},clientWidth:960,clientHeight:600,getBoundingClientRect:()=>({left:0,top:0,width:960,height:600}),getContext:()=>ctx,addEventListener:(n,f)=>events[n]=f,removeEventListener:n=>delete events[n]});
 const doc={getElementById:id=>elements[id]??=el(),createElement:el,addEventListener:noop};
 const env={window:{matchMedia:()=>({matches:false}),devicePixelRatio:2,addEventListener:noop,removeEventListener:noop},document:doc,crypto,location:{protocol:'file:'},innerWidth:1220,
 localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},setInterval:noop,clearInterval:noop,setTimeout:noop,clearTimeout:noop,
 ResizeObserver:class{observe(){}disconnect(){}},FormData:class{constructor(form){return Object.entries(form.data)}}};
 vm.createContext(env);
 const run=s=>vm.runInContext(s,env);
 for(const f of ['engine.js','office.js','ui.js'])run(read(f));
 const submit=data=>{elements.form.data=data;elements.form.onsubmit({preventDefault:noop,target:elements.form})};
 return {run,elements,events,submit};
}
test('canvas targeting and agent controls at DPR 2',()=>{
 const {run,events}=harness();
 const points=[[240,170],[166,138],[240,106],[314,138],[92,170],[388,170],[166,202],[314,202],[240,234]];
 points.forEach(([x,y],i)=>{events.click({clientX:x*2,clientY:(y+25)*2});assert.equal(run('selected'),HQ.people[i].id)});
 run("action('page:tasks')");assert.equal(events.click,undefined);
});
test('queue → local calculation → approval → reload → new project',()=>{
 const store=new Map(),{run,submit,elements}=harness(store);
 run("action('new')");submit({title:'<b>test</b>',agent:'auto',brief:'Meja | 2 | 500',format:'',check:'',dep:''});
 assert.equal(run('current().tasks[0].agent'),'ledger');assert.match(elements.main.innerHTML,/&#60;b&#62;/);
 run("action('run:'+current().tasks[0].id);action('local:'+current().tasks[0].id)");
 assert.equal(run('current().tasks[0].state'),'review');assert.match(elements.modal.innerHTML,/Rp1\.000/);
 submit({output:'approved'});assert.equal(run('current().tasks[0].state'),'done');
 const again=harness(store);assert.equal(again.run('current().tasks[0].output'),'approved');
 again.run("action('projectNew')");again.submit({name:'Other'});assert.equal(again.run('current().tasks.length'),0);
});
test('batch creates distinct jobs and no automatic execution',()=>{
 const {run,submit}=harness();run("action('batch')");submit({items:'riset produk\nimplementasi kode'});
 assert.equal(run('current().tasks.length'),2);assert.ok(run('current().tasks.every(t=>t.state==="queued")'));
});

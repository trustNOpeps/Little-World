import test from 'node:test';
import assert from 'node:assert/strict';
import HQ from '../src/engine.js';
const make=()=>({name:'Pixel World',memory:'private-A',tasks:[],logs:[]});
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

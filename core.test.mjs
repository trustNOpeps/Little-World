import test from 'node:test';
import assert from 'node:assert/strict';
import {AGENTS,freshState,loadState,assignTask,tick,exportWorld,restoreWorld} from './core.mjs';
import {instantReport} from './reports.mjs';
test('all nine crew are distinct, selectable and can complete visits',()=>{assert.equal(AGENTS.length,9);assert.equal(new Set(AGENTS.map(a=>a.id)).size,9);const s=freshState();for(const a of AGENTS)assert.ok(assignTask(s,a.id,'organize'));for(let i=0;i<60;i++)tick(s);assert.equal(s.completed.length,9);assert.equal(s.coins,135);});
test('old three-person save migrates without losing progress',()=>{const s=freshState();s.version=1;s.agents=s.agents.slice(0,3);s.coins=75;s.day=9;s.selected='byte';const loaded=loadState(JSON.stringify(s));assert.equal(loaded.agents.length,9);assert.equal(loaded.coins,75);assert.equal(loaded.day,9);assert.equal(loaded.selected,'byte');assert.equal(loaded.version,2);});
test('invalid saves and pause remain safe',()=>{assert.equal(loadState('bad').agents.length,9);const s=freshState();s.speed=0;const before=exportWorld(s);tick(s,20);assert.equal(exportWorld(s),before);});
test('instant brief and caption outputs are honestly labeled and include input',()=>{for(const mode of ['brief','captions']){const out=instantReport(mode,'AFTER WANTING untuk mahasiswa');assert.match(out,/AFTER WANTING/);assert.match(out,/not AI generation/);assert.ok(out.length>300);}});
test('budget calculations reject malformed inputs and keep rupiah exact',()=>{const out=instantReport('budget','Kaos | 3 | 95000\nPack | 3 | 12000');assert.match(out,/321\.000/);assert.throws(()=>instantReport('budget','Kaos | 3 | 95.000'));assert.throws(()=>instantReport('brief',''));});

test('restore retains a paused visit, rejects damage and blocks reassignment',()=>{
 const s=freshState();
 assignTask(s,'nova','measure');
 tick(s,12);
 assert.equal(assignTask(s,'nova','research'),false);
 s.speed=0;
 assert.deepEqual(restoreWorld(exportWorld(s)),s);
 for(const changed of [{agents:[]},{day:0},{speed:-1},{version:99},{coins:'30'},{log:[{}]}]){
  assert.throws(()=>restoreWorld(JSON.stringify({...s,...changed})));
 }
 s.agents[0].task='unknown';
 assert.throws(()=>restoreWorld(exportWorld(s)));
});
test('all desks complete and the simulation rolls over at midnight',()=>{
 for(const id of ['editorial','collection','explore','measure','organize','research']){
  const s=freshState();s.minute=1439;s.speed=3;
  assert.ok(assignTask(s,'miso',id));
  tick(s,20);
  assert.deepEqual(s.completed,[id]);
  assert.equal(s.day,2);
  assert.equal(s.minute,59);
  assert.deepEqual(restoreWorld(exportWorld(s)),s);
 }
});
test('budget validates quantities, line numbers and safe totals',()=>{
 for(const item of ['Ink | 0 | 3','Ink | 1.5 | 4','Ink | 2 | -5','Ink | 2 | 9007199254740991','A|1|9007199254740991\nB|1|1']){
  assert.throws(()=>instantReport('budget',item));
 }
 assert.throws(()=>instantReport('budget','Box|1|1000\n\nInk'),/Line 3/);
 assert.throws(()=>instantReport('brief',' '.repeat(10)));
 assert.throws(()=>instantReport('captions','a'.repeat(1801)));
 assert.throws(()=>instantReport('unsupported','hello'));
});

test('localized reports preserve input and reject invalid rupiah amounts',()=>{
 assert.match(instantReport('brief','Lokakarya','id'),/Rencana proyek/);
 assert.match(instantReport('captions','Pameran','id'),/di balik Pameran/);
 assert.match(instantReport('captions','Bali','en'),/behind Bali/);
 assert.match(instantReport('budget','Tinta|2|15000','id'),/30\.000/);
 assert.throws(()=>instantReport('budget','Tinta|2|1.000','id'),/Baris 1/);
});
const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const body=fs.readFileSync(path.join(__dirname,'../index.html'));
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html;charset=utf-8');setTimeout(()=>res.end(body),220)});
server.listen(0,'127.0.0.1',async()=>{
 let b;try{
 b=await chromium.launch({headless:true,executablePath:process.env.PW_EXE||undefined});
 const url='http://127.0.0.1:'+server.address().port+'/';
 const p=await b.newPage({locale:'id-ID',viewport:{width:1280,height:720}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const click=cmd=>p.locator('[data-cmd="'+cmd+'"]').click({timeout:3000});
 const shot=()=>p.locator('canvas').evaluate(c=>c.toDataURL());
 await p.goto(url);const before=await shot();await p.waitForTimeout(340);
 assert.ok(await shot()!==before,'animation failed to move');
 await click('motion');const still=await shot();await p.waitForTimeout(330);assert.ok(await shot()===still,'pause failed');
 await p.focus('.s0');await p.keyboard.press('ArrowRight');assert.equal(await p.locator(':focus').getAttribute('data-cmd'),'pick:mercury');
 await p.keyboard.press('Enter');await p.locator('dialog').waitFor({state:'visible'});await click('close');
 await click('motion');await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>matchMedia('(prefers-reduced-motion: reduce)').matches&&document.querySelector('[data-cmd=motion]').innerText==='▶',null,{timeout:2500});const paused=await shot();await p.waitForTimeout(300);assert.ok(await shot()===paused);
 console.log('PASS live motion, pause, arrow travel, reduced motion');
 const original={active:'10000000-0000-4000-8000-000000000001',projects:[{id:'10000000-0000-4000-8000-000000000001',name:'Sample',memory:'test note',logs:[],tasks:[{id:'10000000-0000-4000-8000-000000000002',at:'2026-12-30T03:00:00Z',agent:'nova',state:'done',brief:'Legacy',title:'Sample task',output:'Preserved result'}]}]};
 await p.evaluate(v=>localStorage.setItem('pixel-world.v2',JSON.stringify(v)),original);
 await p.goto(url+'?lang=en');await click('board:done');await click('result:'+original.projects[0].tasks[0].id);assert.match(await p.locator('dialog').innerText(),/Preserved result/);await click('close');
 await click('new');await p.fill('[name=title]','Rotate this draft');
 for(const width of [319,320,374,375,376,648,649,650,839,840,841,1019,1020,1021,1600,2560]){
   await p.setViewportSize({width,height:width===1600?500:710});
   assert.equal(await p.inputValue('[name=title]'),'Rotate this draft');
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth+1),'width '+width)
 }
 await click('close');await click('page:office');
 for(const width of [320,374,375,376,648,649,650,839,840,841,1019,1020,1021,1600,2560]){
   await p.setViewportSize({width,height:width===1600?500:790});
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('.nameplate')].every(e=>e.getBoundingClientRect().left>=0&&e.getBoundingClientRect().right<=innerWidth)), 'label at '+width)
 }
 assert.deepEqual(errors,[]);console.log('PASS prior review output, slow response, form resize, breakpoint edges, console');
 }catch(e){console.error(e);process.exitCode=1}finally{await b?.close();server.close()}
});
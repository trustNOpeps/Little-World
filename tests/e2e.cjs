const {chromium}=require('playwright');
const http=require('node:http'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const pageFile=path.join(__dirname,'..','index.html'),body=fs.readFileSync(pageFile);
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(body)});
const errors=[];
async function exercise(b,url,width,height,full,en=false){
 const context=await b.newContext({viewport:{width,height},locale:en?'en-US':'id-ID',hasTouch:width<641,acceptDownloads:true,reducedMotion:'reduce'});
 const p=await context.newPage();p.setDefaultTimeout(5500);
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url()!==url)errors.push('Unexpected request: '+r.url())});
 const el=x=>p.locator(x),button=cmd=>el('[data-cmd="'+cmd+'"]'),tap=async l=>width<641?l.tap():l.click(),go=async cmd=>tap(button(cmd)),first=async name=>tap(el('[data-cmd^="'+name+':"]').first()),submit=()=>tap(el('dialog button:not([type])')),field=name=>el('dialog [name="'+name+'"]'),check=async()=>{assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+'px page overflow');assert.ok(await p.evaluate(()=>[...document.querySelectorAll('dialog[open]')].every(x=>x.scrollWidth<=x.clientWidth+1)),width+'px dialog overflow')};
 await p.goto(url);await button('pick:nova').focus();await p.keyboard.press('ArrowLeft');if(width>640)assert.equal(await p.locator(':focus').getAttribute('data-cmd'),'pick:muse');await p.keyboard.press('ArrowRight');assert.ok(await button('motion').getAttribute('aria-label'));await go('motion');await go('motion');assert.equal(await p.title(),en?'Pixel World · Islands':'Pixel World · Kepulauan');assert.equal(await el('.seat').count(),9);await check();
 for(let i=0;i<9;i++){const seat=el('.s'+i),name=await seat.locator('.nameplate').innerText();await tap(seat);assert.equal(await el('#heading').innerText(),name);await check();await go('close')}
 await go('team');assert.equal(await el('dialog .member').count(),9);await tap(el('.member').last());await go('assign');assert.equal(await field('agent').inputValue(),'sentinel');await go('close');
 const size=async()=> (await el('.s1').boundingBox()).width;
 const before=await size();await go('in');assert.ok((await size())>before+1,'zoom in '+width);await go('reset');await go('out');assert.ok(await size()<before-1,'zoom out '+width);await go('reset');
 await go('expand');assert.equal(await el('header').isVisible(),false);await go('expand');assert.ok(await el('header').isVisible());await go('expand');await p.keyboard.press('Escape');assert.ok(await el('header').isVisible());
 if(!full){await context.close();console.log('PASS layout, desks, controls',width);return}
 await go('batch');await field('items').fill('Riset');await go('close');await go('help');await go('example');await submit();await check();await first('prompt');assert.match(await el('dialog').innerText(),en?/Chair/:/Kursi/);await go('close');
 await first('run');await first('local');assert.match(await field('output').inputValue(),en?/540,000/:/540\.000/);await check();
 await first('revise');await go('close');await first('result');await first('revise');await field('brief').fill('Kopi | 0 | 25000');await submit();await first('run');await first('local');assert.match(await el('#err').innerText(),en?/Row/:/Baris/);await go('close');
 await first('edit');await field('brief').fill('Kopi | 3 | 25000');await tap(el('dialog summary').last());await field('check').fill('Verifikasi harga');await field('format').fill('IDR');await submit();await first('run');await first('local');assert.match(await field('output').inputValue(),en?/75,000/:/75\.000/);
 await field('output').fill('Disetujui Rp75.000');await submit();await p.reload();await go('board:done');await first('result');assert.match(await el('dialog').innerText(),/Disetujui/);
 const file=async click=>{const [d]=await Promise.all([p.waitForEvent('download'),click()]);return fs.readFileSync(await d.path(),'utf8')};
 assert.match(await file(()=>first('download')),/Rp75.000/);await tap(el('dialog [data-cmd^="next:"]'));assert.equal(await field('agent').inputValue(),'sentinel');assert.ok(await field('dep').inputValue());await field('title').fill('Audit');await field('brief').fill('Periksa nota');await submit();
 await first('run');await first('local');assert.match(await field('output').inputValue(),/Disetujui Rp75.000/);await go('close');
 await go('filter:review');await first('result');await submit();await go('filter:done');await first('repeat');await submit();await go('filter:queued');assert.equal(await el('article').count(),1);await go('filter:all');
 await go('batch');await field('items').fill('Riset produk\nDesain UI');assert.equal(await el('#suggestions small').count(),2);await submit();assert.equal(await el('article').count(),5);
 await go('new');await field('title').fill('<b>Anggaran</b>');await field('brief').fill('Meja | 2 | 450000');await submit();assert.equal(await el('article h3 b').count(),0);await check();
 await go('page:log');assert.ok(await el('.log').count()>=6);await go('settings');await field('memory').fill('Catatan privat');await submit();await go('settings');const json=await file(()=>go('export'));assert.equal(JSON.parse(json).memory,'Catatan privat');await go('close');
 await go('page:office');await go('projectNew');await field('name').fill(en?'Main Studio':'Studio Utama');await submit();assert.ok(await el('#err').innerText());await field('name').fill('Studio lain');await submit();await go('page:tasks');assert.equal(await el('article').count(),0);
 await go('settings');assert.equal(await field('memory').inputValue(),'');const upload=data=>el('#restore').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(data)});await upload('{}');await el('#err:not(:empty)').waitFor();await upload(json);await el('dialog').waitFor({state:'hidden'});assert.equal(await el('article').count(),6);
 await el('#project').selectOption({index:1});assert.equal(await el('article').count(),0);await el('#project').selectOption({index:0});assert.equal(await el('article').count(),6);await go('page:office');await go('board:queued');assert.equal(await el('article').count(),4);await go('page:office');await go('board:review');await check();await go('page:office');await button('pick:atlas').focus();await p.keyboard.press('Enter');await el('dialog[open]').waitFor();await p.keyboard.press('Escape');await el('dialog').waitFor({state:'hidden'});
 if(width===1366 && process.env.PW_PREVIEW){const clean=await b.newPage({locale:'en-US',viewport:{width:1250,height:818},reducedMotion:'reduce'});await clean.goto(url);await clean.screenshot({path:process.env.PW_PREVIEW,type:'jpeg',quality:87});await clean.close()}
 await context.close();console.log('PASS full interactive flow',width,en?'EN':'ID')
}
server.listen(0,'127.0.0.1',async()=>{let b;try{
 b=await chromium.launch({executablePath:process.env.PW_EXE||undefined,headless:true});
 const url='http://127.0.0.1:'+server.address().port+'/apps/little-world/';
 console.log(b.version());const sizes=process.env.PW_QUICK?[[1366,830,true],[390,844,true]]:[[1366,830,true],[390,844,true],[320,640,true],[768,1024,true],[1920,1080,true]];
 const runs=[];
 for(const lang of [false,true])runs.push(...await Promise.allSettled(sizes.map(d=>exercise(b,url,...d,lang))));
 for(const x of runs)if(x.status==='rejected'){console.error(x.reason);process.exitCode=1}
 assert.deepEqual(errors,[]);
 }catch(e){console.error(e);process.exitCode=1}finally{await b?.close();server.close()}});

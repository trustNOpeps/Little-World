import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {readFile,mkdir} from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
await mkdir('test-results',{recursive:true});
try {
 for(const [width,height] of [[375,812],[390,844],[768,1024],[1366,768],[1920,1080]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<=768});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url())});
  page.setDefaultTimeout(6000);
  await page.goto('http://127.0.0.1:8070/');
  const el=s=>page.locator(s);
  const press=s=>width<=768?el(s).tap():el(s).click();
  await el('[data-agent="nova"]').waitFor();
  assert.equal(await el('[data-agent]').count(),9);
  assert.equal(await el('#project-grid a').count(),6);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.ok(await el('button:visible,select,textarea').evaluateAll(xs=>xs.every(x=>x.getBoundingClientRect().height>=44)));
  await page.screenshot({path:'test-results/'+width+'.png',fullPage:true});
  const layout=await page.evaluate(()=>{
   const box=selector=>{
    const {x,y,width,height}=document.querySelector(selector).getBoundingClientRect();
    return [x,y,width,height].map(Math.round);
   };
   return {office:box('#world'),crew:box('aside'),input:box('form'),report:box('#job-output'),
    loadMs:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),
    paintMs:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0),
    bytes:performance.getEntriesByType('resource').reduce((sum,r)=>sum+r.transferSize,0)};
  });
  console.log('Layout',width,JSON.stringify(layout));
  const [x,y,w,h]=layout.office;
  const [cx,cy]=layout.crew;
  assert.ok(width<900?cy>=y+h-1:cx>=x+w-1);
  assert.ok(width<=700?layout.report[1]>layout.input[1]+layout.input[3]:layout.report[0]>=layout.input[0]+layout.input[2]-1);
  await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'});
  const problems=await page.evaluate(async()=>{
   const {violations}=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
   return violations.map(v=>[v.id,v.nodes.map(n=>n.target)]);
  });
  console.log('Accessibility',width,JSON.stringify(problems));
  if(problems.length)errors.push(problems);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Skip to office');
  await el('[data-agent="rio"]').focus();
  await page.keyboard.press('Enter');
  assert.equal(await el('#agent-title').innerText(),'Rio');
  await press('[data-speed="0"]');
  await press('[data-agent="byte"]');
  await el('#task').selectOption('measure');
  await press('#assign');
  assert.ok(await el('#assign').isDisabled());
  assert.match(await el('#task-status').innerText(),/Paused.*Engineering/);
  const download=async s=>{
   const [file]=await Promise.all([page.waitForEvent('download'),press(s)]);
   return readFile(await file.path(),'utf8');
  };
  const backup=await download('#download');
  assert.equal(JSON.parse(backup).selected,'byte');
  page.on('dialog',d=>d.accept());
  await press('#reset');
  assert.equal(await el('#agent-title').innerText(),'Nova');
  await el('#backup').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await page.getByText(/Cannot load this backup/).waitFor();
  await el('#backup').setInputFiles({name:'world.json',mimeType:'application/json',buffer:Buffer.from(backup)});
  await page.getByText(/Loaded world.json/).waitFor();
  assert.equal(await el('#agent-title').innerText(),'Byte');
  await press('nav a[href="#work-orders"]');
  const input=el('#brief'),out=el('#job-output');
  const submit='#job-form button[type=submit]';
  await input.fill('   ');await press(submit);
  assert.ok(await input.evaluate(x=>!x.validity.valid));
  await input.fill('Launch an exhibition');await press(submit);
  assert.match(await out.inputValue(),/Launch an exhibition/);
  await el('#mode').selectOption('captions');await press(submit);
  assert.match(await out.inputValue(),/Miso/);
  await out.fill('Edited caption');
  await el('#mode').selectOption('budget');
  await input.fill('Ink | 2 | -2');await press(submit);
  assert.equal(await out.inputValue(),'Edited caption');
  assert.equal(await input.getAttribute('aria-invalid'),'true');
  assert.match(await el('#input-error').innerText(),/Line 1/);
  await input.fill('Ink | 2 | 5000');await press(submit);
  assert.match(await out.inputValue(),/10\.000/);
  assert.ok(await out.evaluate(x=>document.activeElement===x));
  assert.equal(await el('#input-error').innerText(),'');
  await el('#mode').selectOption('ai');
  await page.context().route('https://**/*',r=>r.abort());
  await press(submit);
  await page.getByText(/Local AI (stopped|could not run)/).waitFor();
  assert.match(await out.inputValue(),/10\.000/);
  await page.reload();await press('#undo');
  assert.equal(await download('#save-job'),'Edited caption');
  await press('#clear-work');await page.reload();
  assert.equal(await out.inputValue(),'');
  assert.equal(await el('#agent-title').innerText(),'Byte');
  await el('#language').selectOption('id');
  await press('#theme');
  await page.reload();
  assert.equal(await el('html').getAttribute('lang'),'id');
  assert.equal(await el('html').getAttribute('data-theme'),'dark');
  assert.equal(await el('#agent-role').innerText(),'Asisten teknik');
  assert.equal(await el('#assign').innerText(),'Kirim ke meja →');
  await el('#mode').selectOption('budget');
  await input.fill('Kaos | 0 | 25000');await press(submit);
  assert.match(await el('#input-error').innerText(),/baris 1/i);
  await input.fill('Kaos | 2 | 25000');await press(submit);
  assert.match(await out.inputValue(),/Anggaran[\s\S]+50\.000/);
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.screenshot({path:'test-results/id-dark-'+width+'.png',fullPage:true});
  if(width<=700){
   await press('#zoom');
   assert.ok(await el('#map').evaluate(x=>x.scrollWidth>x.clientWidth&&x.scrollLeft>0));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await press('#zoom');
   assert.ok(await el('#map').evaluate(x=>x.scrollWidth===x.clientWidth));
  }
  await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'});
  for(const [lang,dark] of [['id',true],['en',true],['id',false]]){
   await el('#language').selectOption(lang);
   if(!dark)await press('#theme');
   assert.match(await out.inputValue(),/Anggaran/);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const issues=await page.evaluate(async()=>{
    const {violations}=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
    return violations.map(v=>[v.id,v.nodes.map(n=>n.target)]);
   });
   console.log('Accessibility',width,lang,dark?'dark':'light',JSON.stringify(issues));
   if(issues.length)errors.push(issues);
  }
  console.log('Verified',width,height);
  await page.close();
 }
 const portable=await browser.newPage({locale:'id-ID',colorScheme:'dark'});
 portable.on('pageerror',e=>errors.push(e.message));
 await portable.goto('http://127.0.0.1:8070/dist/Little-World-Studio.html');
 assert.equal(await portable.locator('[data-agent]').count(),9);
 assert.equal(await portable.locator('html').getAttribute('lang'),'id');
 assert.equal(await portable.locator('html').getAttribute('data-theme'),'dark');
 await portable.fill('#brief','Lokakarya');
 await portable.click('#job-form button[type=submit]');
 assert.match(await portable.inputValue('#job-output'),/Rencana proyek/);
 console.log('Portable HTML verified');
 assert.deepEqual(errors,[]);
} finally {await browser.close()}

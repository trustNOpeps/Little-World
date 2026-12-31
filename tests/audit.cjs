'use strict';
// Run after node build.mjs. Use the same NODE_PATH and PW_EXE as e2e.cjs.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const page=fs.readFileSync(path.join(__dirname,'..','index.html'));
const server=http.createServer((req,res)=>{
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.end(page);
});
let axe;
try {axe=require.resolve('axe-core/axe.min.js')} catch {}
const issues=[];
const timing=[];
async function scenario(browser,url,label,width,height,run){
  const context=await browser.newContext({viewport:{width,height},locale:'id-ID',
    reducedMotion:'reduce',timezoneId:'Asia/Makassar',serviceWorkers:'block'});
  try {
    const fail=msg=>issues.push(label+' '+msg);
    const start=issues.length;
    await context.route('**/*',route=>{
      const req=route.request();
      if([url,url+'?lang=en',url+'?lang=id'].includes(req.url())&&
          req.resourceType()==='document'&&req.method()==='GET')return route.continue();
      fail('Unexpected '+req.resourceType()+' to '+new URL(req.url()).origin);
      return route.abort();
    });
    await context.routeWebSocket('**/*',ws=>{fail('Unexpected WebSocket');return ws.close()});
    const p=await context.newPage();
    p.setDefaultTimeout(3500);
    p.on('pageerror',e=>fail(e.message));
    const cmd=name=>p.locator('[data-cmd="'+name+'"]').first();
    const click=name=>cmd(name).click();
    const first=op=>p.locator('[data-cmd^="'+op+':"]').first().click();
    const field=name=>p.locator('dialog [name="'+name+'"]');
    const submit=()=>p.locator('dialog button:not([type]),dialog button[type=submit]').first().click();
    const storage=()=>p.evaluate(()=>localStorage.getItem('pixel-world.v2'));
    const inspect=async screen=>{
      const failures=await p.evaluate(()=>{
        const bad=[];
        const dialog=document.querySelector('dialog[open]');
        if(document.documentElement.scrollWidth>innerWidth+1)bad.push('page overflow');
        if(dialog){
          if(dialog.scrollWidth>dialog.clientWidth+1)bad.push('dialog overflow');
          if(!document.getElementById(dialog.getAttribute('aria-labelledby'))?.textContent.trim()
              &&!dialog.getAttribute('aria-label'))bad.push('unnamed dialog');
        }
        const root=dialog||document;
        for(const el of root.querySelectorAll('button,select,input,textarea,summary,a[href]')){
          const {width,height}=el.getBoundingClientRect();
          if(!width||!height||!el.checkVisibility({visibilityProperty:true})||
            (el.closest('details:not([open])')&&!el.matches('summary')))continue;
          const id=el.dataset.cmd||el.id||el.name||el.tagName;
          const name=el.getAttribute('aria-label')||el.title||el.labels?.[0]?.innerText||
            document.getElementById(el.getAttribute('aria-labelledby'))?.innerText||
            (el.matches('button,summary,a')&&el.innerText);
          if(!name||!name.trim())bad.push('missing label '+id);
          if(width<24||height<24)bad.push('small target '+id+' '+Math.round(width)+'x'+Math.round(height));
        }
        return bad;
      });
      failures.forEach(x=>fail(screen+' '+x));
      if(axe){
        if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({path:axe});
        const results=await p.evaluate(async()=>(await axe.run(document)).violations
          .filter(v=>['serious','critical'].includes(v.impact)).map(v=>[v.id,v.nodes[0].target]));
        results.forEach(([rule,target])=>fail(screen+' axe '+rule+' '+target));
      }
    };
    await p.goto(url);
    await p.locator('.seat').first().waitFor();
    timing.push(await p.evaluate(()=>performance.getEntriesByType('navigation')[0].loadEventEnd));
    await run({p,cmd,click,field,first,submit,storage,inspect});
    if(issues.length===start)console.log('PASS',label);
  } catch(e){issues.push(label+' '+e.message.slice(0,500))}
  finally{await context.close()}
}
server.listen(0,'127.0.0.1',async()=>{
  let browser;
  try{
    browser=await chromium.launch({executablePath:process.env.PW_EXE||undefined,headless:true});
    const url='http://127.0.0.1:'+server.address().port+'/apps/little-world/';
    const test=(...args)=>scenario(browser,url,...args);
    console.log('Chromium',browser.version(),axe?'axe enabled':'axe-core unavailable, DOM checks only');
    await test('keyboard and dialogs',1366,830,async({p,inspect,click})=>{
      await inspect('office');
      for(let i=0;i<45&&!await p.locator('.seat:focus').count();i++)await p.keyboard.press('Tab');
      const seat=await p.locator('.seat:focus').getAttribute('data-cmd');
      assert.ok(await p.locator('.seat:focus').evaluate(el=>getComputedStyle(el).outlineStyle!=='none'));
      await p.keyboard.press('Enter');
      await p.locator('dialog[open]').waitFor();
      await inspect('profile');
      for(let i=0;i<5;i++){
        await p.keyboard.press(i===0?'Shift+Tab':'Tab');
        assert.ok(await p.evaluate(()=>document.querySelector('dialog').contains(document.activeElement)
          ||document.activeElement===document.body),'focus moved to background');
      }
      await p.keyboard.press('Escape');
      await p.locator('dialog').waitFor({state:'hidden'});
      assert.equal(await p.evaluate(()=>document.activeElement.dataset.cmd),seat,'focus restore');
      await p.keyboard.press('Space');
      await p.locator('dialog[open]').waitFor();
      await click('close');
    });
    await test('ID to EN, reload, ID',375,667,async({p,cmd,click,inspect,field,submit,first})=>{
      const locale=async(lang,office,tasks)=>{
        assert.equal(await p.locator('html').getAttribute('lang'),lang);
        assert.match(await cmd('page:office').innerText(),office);
        assert.match(await cmd('page:tasks').innerText(),tasks);
      };
      const id=()=>locale('id',/^Peta$/i,/Tugas/i),en=()=>locale('en',/^Map$/i,/Tasks/i);
      await id();
      assert.ok(await cmd('language').count(),'missing language button');
      await click('language');await en();await inspect('EN office');
      await p.reload();await en();await p.goto(url);await en();
      await click('help');await inspect('EN help');await click('example');
      const example=await field('brief').inputValue();
      await click('languageDialog');await id();
      assert.equal(await field('brief').inputValue(),example,'language switch changed input');
      await click('languageDialog');await en();
      await inspect('EN form');await submit();await first('run');await first('local');
      assert.match(await field('output').inputValue(),/540[., ]?000/);
      await inspect('EN draft');await click('close');await click('language');
      await p.goto(url);await id();await click('board:review');
      assert.equal(await p.locator('article').count(),1);
    });
    await test('long fields, draft and revision',320,640,async({p,click,field,submit,first,inspect})=>{
      await inspect('office');await click('new');await p.locator('dialog summary').last().click();
      await inspect('create');
      await field('title').fill(' ');await field('brief').fill('   ');await submit();
      await p.locator('#err:not(:empty)').waitFor();
      const title='<b>日本🌱</b>'+'x'.repeat(100),brief='Audit '+'z'.repeat(3010);
      await field('title').fill(title);await field('brief').fill(brief);
      assert.equal(await field('title').inputValue(),title.slice(0,90));
      assert.equal(await field('brief').inputValue(),brief.slice(0,3000));
      await submit();await inspect('board');
      assert.equal(await p.locator('article h3 b').count(),0);
      await first('run');await inspect('run');await first('local');await inspect('review');
      const draft=await field('output').inputValue();
      assert.ok(draft.includes(brief.slice(0,3000)));
      await p.reload();await click('board:review');await first('result');
      assert.equal(await field('output').inputValue(),draft);
      await field('output').fill('    ');await submit();await p.locator('#err:not(:empty)').waitFor();
      const revision='Revisi 🌱 <b>v2</b>';
      await field('output').fill(revision);await first('revise');await submit();
      await p.reload();await click('board:queued');await first('edit');
      assert.equal(await p.locator('dialog details pre').first().textContent(),revision);
      await click('close');await click('page:log');await inspect('log');
    });
    await test('invalid imports and batch limits',390,844,async({p,click,storage,field,submit,inspect})=>{
      await click('batch');await field('items').fill('Riset\n'.repeat(13));await submit();
      await p.locator('#err:not(:empty)').waitFor();
      await field('items').fill('Riset\n'.repeat(12));await submit();
      assert.equal(await p.locator('article').count(),12);
      const initial=await storage(),project=JSON.parse(initial).projects[0],t=project.tasks[0];
      const invalid=tasks=>JSON.stringify({...project,tasks});
      for(const raw of ['{','[]',invalid([t,t]),invalid([{...t,agent:'unknown'}]),
        invalid([{...t,dep:t.id}]),invalid([{...t,state:'done',output:''}]),' '.repeat(2000001)]){
        await click('settings');
        await p.locator('#restore').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from(raw)});
        await p.locator('dialog[open] #err:not(:empty)').waitFor();
        assert.equal((await storage())===initial,true,'invalid import altered data');
        await inspect('import');await click('close');
      }
      await p.reload();await click('board:queued');assert.equal(await p.locator('article').count(),12);
    });
    await test('oversized result recovery',1024,768,async({p,click,field,first,submit})=>{
      await click('help');await click('example');await submit();await first('run');await first('local');
      await field('output').fill('abcdefghij '.repeat(18182));await submit();
      const rejected=await p.locator('dialog[open]').count();
      if(rejected)await p.locator('#err:not(:empty)').waitFor();
      await p.reload();
      assert.equal(await p.locator('#warning').count(),0,'oversized approval locked storage');
      await click(rejected?'board:review':'board:done');assert.equal(await p.locator('article').count(),1);
    });
    await test('corrupt storage preservation',768,1024,async({p,click,storage,field,submit})=>{
      await p.evaluate(()=>localStorage.setItem('pixel-world.v2','{bad'));
      await p.reload();await p.locator('#warning').waitFor();
      await click('settings');await field('memory').fill('Unsaved');await submit();
      assert.equal(await storage(),'{bad','overwrote malformed data');
    });
    console.log('Navigation loadEventEnd ms',timing.map(Math.round),
      'isolated headless contexts on loopback, mixed sizes, reduced motion, not field performance');
    if(issues.length){issues.forEach(msg=>console.error('FAIL',msg));process.exitCode=1}
  } catch(e){console.error(e);process.exitCode=1}
  finally{server.close();server.closeAllConnections();await browser?.close()}
});

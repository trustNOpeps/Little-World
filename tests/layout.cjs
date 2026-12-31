const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const sizes=[[320,568],[360,800],[375,667],[390,844],[412,915],[430,932],[568,320],[667,375],[812,375],[844,390],[932,430],[768,1024],[820,1180],[1024,768],[1024,1366],[1280,720],[1366,768],[1440,900],[1536,864],[1920,1080],[2560,1440]], shots=[1,9,11,16,19];
const root=process.cwd(),base=process.argv.includes('--before'),dir=process.env.QA_DIR||'qa';
const file=base?dir+'/baseline.html':path.join(__dirname,'../index.html');
const html=fs.readFileSync(file);const report=[],suite=base?'before':'after';fs.mkdirSync(dir,{recursive:true});
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html;charset=utf-8');res.end(html)});
const failures=[];
async function inspect(b,lang){
 const p=await b.newPage({locale:lang==='id'?'id-ID':'en-US',reducedMotion:'reduce'});
 p.on('pageerror',e=>failures.push(e.message));p.setDefaultTimeout(3500);
 await p.goto('http://127.0.0.1:'+server.address().port+'/?lang='+lang);
 let actual=await p.locator('html').getAttribute('lang');if(!actual.startsWith(lang))throw Error('Wrong locale '+actual);
 for(const route of ['office','tasks','log']){
  await p.locator('[data-cmd="page:'+route+'"]').click();
  for(const [i,[width,height]] of sizes.entries()){
   await p.setViewportSize({width,height});await p.evaluate(async()=>{await document.fonts.ready;window.scrollTo(0,0);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
   const data=await p.evaluate(()=>{
    let targets=[...document.querySelectorAll('button,select,a')].filter(e=>e.offsetWidth&&e.offsetHeight);
    let issues=[];
    if(document.documentElement.scrollWidth>innerWidth+1)issues.push('page width');
    for(let el of targets){
      let r=el.getBoundingClientRect(),id=el.dataset.cmd||el.id||el.tagName;
      if(r.width<24||r.height<24)issues.push('size '+id);
      if(el.tagName==='BUTTON'&&el.scrollWidth>el.clientWidth+2&&!el.classList.contains('seat'))issues.push('width '+id);
      if(r.y>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth){
        const above=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        if(!el.contains(above)&&!el.closest('.tabs'))issues.push('covered '+id);
      }
    }
    const labels=[...document.querySelectorAll('.nameplate')].map(t=>t.getBoundingClientRect());
    labels.forEach((r,i)=>{if(r.left<0||r.right>innerWidth)issues.push('clipped label '+i);for(const s of labels.slice(i+1))if(r.left<s.right&&r.right>s.left&&r.top<s.bottom&&r.bottom>s.top)issues.push('overlap '+i)});
    return {width:innerWidth,height:innerHeight,targets:targets.length,issues};
   });
   const item={route,lang,...data};report.push(item);if(item.issues.length)failures.push(item);
   if((shots.includes(i)&&route==='office')||data.issues.length)await p.screenshot({path:dir+'/'+suite+'-'+lang+'-'+route+'-'+width+'x'+height+'.jpg',type:'jpeg',quality:86,fullPage:true});
  }
 }
 await p.close()
}
server.listen(0,'127.0.0.1',async()=>{let b;try{b=await chromium.launch({executablePath:process.env.PW_EXE||undefined});await Promise.all((base?['id']:['id','en']).map(l=>inspect(b,l)));
 console.log(b.version(),report.length,'layouts',failures.length,'issues',JSON.stringify(failures.slice(0,8)));
 fs.writeFileSync(dir+'/'+suite+'.json',JSON.stringify({browser:b.version(),report,failures},null,2));if(failures.length)process.exitCode=1;
 }catch(e){console.error(e);process.exitCode=1}finally{await b?.close();server.close()}})

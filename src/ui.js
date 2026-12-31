'use strict';
const $=id=>document.getElementById(id), key='pixel-world.v2', uid=()=>globalThis.crypto?.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>(c==='x'?Math.random()*16|0:8+(Math.random()*4|0)).toString(16)), esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const paths={help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3c-1 0-1 1-1 2M12 17h.01',office:'M3 21V5l11-3v19M14 9h7v12M1 21h22M7 8h2m-2 4h2m-2 4h2m8-3h1m-1 4h1',tasks:'M9 4h6v4H9zM7 6H4v16h16V6h-3M8 14l3 3 5-6',log:'M2 12h5l3-8 4 16 3-8h5',plus:'M12 5v14M5 12h14',minus:'M5 12h14',expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',close:'M6 6l12 12M6 18 18 6',gear:'M3 7h8m4 0h6M3 17h3m4 0h11M11 4h4v6h-4zM6 14h4v6H6z',folder:'M2 6h8l2 3h10v11H2z',arrow:'M4 12h16m-6-6 6 6-6 6',logo:'M12 2 2 7v10l10 5 10-5V7L12 2ZM2 7l10 5 10-5M12 12v10M7 5l10 5v5l-5 2.5'};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[n]+'"/></svg>';
const btn=(cmd,label,ico='',cls='',title='')=>'<button type="button" data-cmd="'+cmd+'" class="'+cls+'" '+(title?'aria-label="'+title+'" title="'+title+'"':'')+'>'+(ico?icon(ico):'')+label+'</button>';
const mini=(cmd,ico,title)=>btn(cmd,'',ico,'mini',title);
const {tr,fmt}=HQ, langKey=key+'.language';
const validLang=s=>s==='en'||s==='id';
function preferredLanguage(){
 const requested=new URL(location.href).searchParams.get('lang');
 if(validLang(requested))return requested;
 try{const saved=localStorage.getItem(langKey);if(validLang(saved))return saved}catch{}
 return /^en(?:-|$)/i.test(navigator.language)?'en':'id';
}
HQ.setLanguage(preferredLanguage());
document.documentElement.lang=HQ.language;
const languageButton=(cmd='language')=>btn(cmd,tr('EN','ID'),'','mini',tr('EN · Switch to English','ID · Ganti ke bahasa Indonesia'));
const tags={get idle(){return tr('Siap','Ready')},get queued(){return tr('Antre','Queued')},get running(){return tr('Bekerja','Working')},get review(){return tr('Perlu ditinjau','In review')},get done(){return tr('Selesai','Done')}};
const dot=s=>'<i class="dot '+s+'"></i>',stamp=()=>new Date().toISOString(),date=s=>new Date(s).toLocaleString(HQ.locale(),{timeZone:'Asia/Makassar',dateStyle:'medium',timeStyle:'short'});
const project=name=>({name,id:uid(),memory:'',tasks:[],logs:[]});
let db,locked=false;
try{
 const raw=localStorage.getItem(key);
 if(raw!==null){
  db=JSON.parse(raw);
  if(!Array.isArray(db.projects)||!db.projects.some(p=>p.id===db.active)||new Set(db.projects.map(p=>p.id)).size!==db.projects.length)throw Error();
  for(const p of db.projects){if(!HQ.validId(p.id))throw Error();HQ.recover(JSON.stringify(p))}
 }
}catch{db=null;locked=true}
if(!db){let first=project(tr('Studio Utama','Main Studio'));first.defaultName=true;db={projects:[first],active:first.id}}
const projectName=p=>p.defaultName===true&&['Studio Utama','Main Studio'].includes(p.name)?tr('Studio Utama','Main Studio'):p.name;
const current=()=>db.projects.find(p=>p.id===db.active);
let page='office',selected='nova',zoom=100,filter='all',timer,expanded=false;
function toast(s){$('notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',4200)}
function save(){try{if(locked)throw Error();localStorage.setItem(key,JSON.stringify(db))}catch{locked=true;toast(tr('Penyimpanan tidak tersedia. Ekspor data sebelum menutup tab.','Storage unavailable. Export your data before closing this tab.'))}}
function log(p,id,en){p.logs.unshift({text:tr(id,en),id,en,at:stamp()});save()}
for(const p of db.projects)for(const t of p.tasks)if(t.state==='running'){t.state='queued';log(p,'Eksekusi terputus • cek penggunaan sebelum mengulang '+t.title,'Interrupted • check usage before retrying '+t.title)}
function portrait(a){
 return '<span class="portrait" style="--c:'+a.color+'"><svg viewBox="-18 -18 36 36" aria-hidden="true">'+Studio.glyph(HQ.people.indexOf(a))+'</svg></span>'
}
const projectSelect=()=>'<select id="project" aria-label="'+tr('Pilih proyek','Select project')+'">'+db.projects.map(p=>'<option value="'+p.id+'" '+(p===current()?'selected':'')+'>'+esc(projectName(p))+'</option>').join('')+'</select>';
function office(){
 const p=current(),stats=['queued','review','done'];
 const seats=HQ.people.map((a,i)=>{
 const state=HQ.status(p,a.id);
 return '<button class="seat s'+i+'" style="--c:'+a.color+'" data-cmd="pick:'+a.id+'" aria-label="'+a.name+', '+a.role+', '+tags[state]+'">' + '<span class="nameplate">'+dot(state)+a.name+'</span><span class="role">'+a.role+'</span></button>';
 }).join('');
 return '<section id="stage"><div class="deck"><div class="row">'+icon('folder')+projectSelect()+mini('projectNew','plus',tr('Proyek baru','New project'))+'</div><div class="counts">'+stats.map(s=>btn('board:'+s,dot(s)+fmt(p.tasks.filter(t=>t.state===s).length)+' '+tags[s],'','plain')).join('')+'</div><div class="tools">'+btn('motion','Ⅱ','','mini')+mini('out','minus',tr('Perkecil','Zoom out'))+btn('reset','100%','','plain',tr('Atur ulang zoom','Reset zoom'))+mini('in','plus',tr('Perbesar','Zoom in'))+mini('expand','expand',tr('Layar penuh','Full screen'))+'</div></div><div id="view"><div id="surface"><canvas id="ocean" aria-hidden="true"></canvas>'+seats+'</div></div><div class="dock">'+btn('team',tr('Tim','Team'),'office','plain')+btn('batch',tr('Bagi tugas','Split tasks'),'tasks','primary')+btn('help',tr('Panduan','Guide'),'help','plain')+'</div></section>';
}
function pick(id){
 selected=id;const a=HQ.person(id),work=current().tasks.filter(t=>t.agent===id);
 dialog(a.name,'<div class="row">'+portrait(a)+'<div><h3>'+a.role+'</h3><small>'+a.skill+'</small></div></div><p>'+a.desc+'</p>'+btn('assign',tr('Tugaskan ke ','Assign to ')+a.name,'arrow','primary')+'<h3>'+tr('Tugas terkait','Related tasks')+'</h3>'+(work.map(t=>btn((t.state==='queued'?'run:':'result:')+t.id,esc(t.title)+' · '+tags[t.state])).join('')||'<small>'+tr('Belum ada tugas untuk ','No tasks yet for ')+a.name+'.</small>'));
}
const calc=t=>t.agent==='ledger'&&t.brief.includes('|');
function source(t){
 switch(t.source){
 case 'Kalkulasi lokal':case 'Local calculation':return tr('Kalkulasi lokal','Local calculation');
 case 'Templat lokal':case 'Local template':return tr('Templat lokal','Local template');
 case 'Perlu revisi':case 'Needs revision':return tr('Perlu revisi','Needs revision');
 default:return t.source||HQ.person(t.agent).skill;
 }
}
function tasks(){
 const p=current(),ts=p.tasks.filter(t=>filter==='all'||t.state===filter);
 return '<div class="wrap" style="margin-bottom:16px">'+btn('batch',tr('Bagi tugas dengan Nova','Split tasks with Nova'),'plus')+'<small>'+tr('Setiap baris menjadi satu tugas.','Each line becomes a task.')+'</small></div><div class="tabs">'+['all','queued','review','done'].map(s=>btn('filter:'+s,(s==='all'?tr('Semua','All'):tags[s])+' · '+fmt(p.tasks.filter(t=>s==='all'||t.state===s).length),'',filter===s?'active':'plain')).join('')+'</div><div class="stack">'+(ts.map(t=>{
 const a=HQ.person(t.agent),dep=p.tasks.find(k=>k.id===t.dep);
 const controls=t.state==='running'?'<small>'+tr('Diproses','Processing')+'</small>':t.state==='queued'?btn('run:'+t.id,tr('Jalankan','Run'),'arrow','primary')+btn('edit:'+t.id,'Edit'):btn('result:'+t.id,t.state==='done'?tr('Lihat hasil','View result'):tr('Tinjau hasil','Review result'),'','primary');
 return '<article class="task panel stack"><div class="row">'+portrait(a)+'<div class="grow"><h3>'+esc(t.title)+'</h3><small>'+a.name+' · '+esc(source(t))+' · '+date(t.at)+'</small></div><span class="badge">'+dot(t.state)+tags[t.state]+'</span></div><p class="soft">'+esc(t.brief.slice(0,220))+'</p>'+(dep?'<small>'+tr('Masukan dari ','Input from ')+esc(dep.title)+' · '+tags[dep.state]+'</small>':'')+'<div class="row">'+controls+btn('prompt:'+t.id,'Brief','', 'plain')+(t.state==='done'?btn('next:'+t.id,tr('Teruskan','Pass on'),'arrow')+btn('repeat:'+t.id,tr('Ulangi','Repeat')):'')+'</div></article>'
 }).join('')||'<div class="panel empty stack">'+icon('tasks')+'<h2>'+tr('Belum ada tugas di sini','No tasks here yet')+'</h2><p class="soft">'+tr('Buat tugas atau pilih status lain.','Create a task or choose another status.')+'</p>'+btn('new',tr('Tugas baru','New task'),'plus','primary')+'</div>')+'</div>';
}
function historyView(){
 const p=current();
 return '<section class="panel task"><h2>'+tr('Riwayat proyek','Project history')+' · WITA</h2>'+(p.logs.map(l=>'<div class="log"><time>'+date(l.at)+'</time><span>'+esc(typeof l[HQ.language]==='string'?l[HQ.language]:l.text)+'</span></div>').join('')||'<p class="soft">'+tr('Aktivitas pertama akan muncul di sini.','Your first activity will appear here.')+'</p>')+'</section>'
}
function clock(){if($('time'))$('time').textContent=new Date().toLocaleTimeString(HQ.locale(),{timeZone:'Asia/Makassar',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})+' WITA'}
let world,motionPaused=false;
function render(){
 world?.stop(); world=null;
 document.title=tr('Pixel World · Kepulauan','Pixel World · Islands');
 expanded=false;zoom=100;document.body.classList.remove('expanded');document.body.classList.toggle('home',page==='office');
 $('top').innerHTML='<div class="brand">'+icon('logo')+'<div>Pixel <span>World</span></div></div><nav>'+[['office',tr('Peta','Map')],['tasks',tr('Tugas','Tasks')],['log',tr('Aktivitas','Activity')]].map(([id,label])=>btn('page:'+id,label,id,page===id?'active':'')).join('')+'</nav><div class="tools"><time class="clock" id="time"></time>'+languageButton()+mini('settings','gear',tr('Pengaturan proyek','Project settings'))+btn('new',tr('Tugas baru','New task'),'plus','primary')+'</div>';clock();
 $('main').innerHTML=(locked?'<p id="warning">'+tr('Penyimpanan bermasalah. Ekspor data di Pengaturan.','Storage unavailable. Export data from project settings.')+'</p>':'')+(page==='office'?office():'<div class="title"><h1>'+(page==='tasks'?tr('Papan tugas','Task board'):tr('Aktivitas','Activity'))+'</h1>'+projectSelect()+'</div>'+(page==='tasks'?tasks():historyView()));
 if(page==='office'){
  $('surface').dataset.paused=String(motionPaused);
  world=Studio.createMap($('ocean'),$('surface'));
 }
 window.scrollTo(0,0);
}
const modal=$('modal'),close=()=>modal.close();
let refreshDialog,lastField;
function dialog(title,html,submit,submitText=tr('Simpan','Save')){
 lastField=null;modal.returnValue='';
 modal.innerHTML='<div class="title"><h2 id="heading" class="grow">'+esc(title)+'</h2>'+languageButton('languageDialog')+mini('close','close',tr('Tutup','Close'))+'</div><form id="form" class="stack" novalidate>'+html+'<div id="err" role="alert"></div>'+(submit?'<button class="primary">'+submitText+'</button>':'')+'</form>';
 modal.setAttribute('aria-labelledby','heading');
 $('form').onsubmit=e=>{
  e.preventDefault();if(!submit)return;
  try{
   for(const el of e.target.querySelectorAll('[required]'))if(!el.value.trim()){el.focus();throw Error(tr('Lengkapi kolom wajib.','Fill in the required field.'))}
   submit(Object.fromEntries(new FormData(e.target)));
  }catch(err){error(err)}
 };
 if(!modal.open)modal.showModal();modal.scrollTop=0;modal.querySelector("input,textarea,select,button.primary")?.focus({preventScroll:true});
}
modal.addEventListener('focusin',e=>{if(e.target.name)lastField=e.target});
function changeLanguage(){
 const active=modal.open,field=lastField,details=active?[...modal.querySelectorAll('details')].map(d=>d.open):[];
 const oldForm=active&&$('form'),oldFile=active&&$('restore'),scroll=modal.scrollTop;
 const view=$('view'),surface=$('surface'),scale=zoom,full=expanded,position=[scrollX,scrollY];
 HQ.setLanguage(tr('en','id'));document.documentElement.lang=HQ.language;
 try{localStorage.setItem(langKey,HQ.language)}catch{toast(tr('Bahasa hanya berlaku di tab ini.','Language applies to this tab only.'))}
 try{const url=new URL(location.href);url.searchParams.set('lang',HQ.language);history.replaceState(history.state,'',url)}catch{}
 render();
 if(full)action('expand');
 if(view&&surface&&$('surface')){
  zoom=scale;$('surface').style.cssText=surface.style.cssText;
  document.querySelector('[data-cmd="reset"]').textContent=zoom+'%';
  $('view').scrollTo(view.scrollLeft,view.scrollTop);
 }
 if(active){
  refreshDialog();
  for(const el of oldForm.elements){
   const next=el.name&&$('form').elements.namedItem(el.name);
   if(next&&(el.name!=='output'||el.value!==el.defaultValue))next.value=el.value;
  }
  if(oldFile&&$('restore'))$('restore').replaceWith(oldFile);
  modal.querySelectorAll('details').forEach((d,i)=>d.open=details[i]);
  $('agent')?.onchange();
  const items=$('form').elements.items;if(items?.value)items.dispatchEvent(new Event('input'));
  const target=field&&$('form').elements.namedItem(field.name);
  if(target){
   target.focus({preventScroll:true});
   if(field.selectionStart!=null)target.setSelectionRange(field.selectionStart,field.selectionEnd,field.selectionDirection);
   target.scrollTop=field.scrollTop;
  }else modal.querySelector('[data-cmd="languageDialog"]').focus({preventScroll:true});
  modal.scrollTop=scroll;
 }else document.querySelector('[data-cmd="language"]').focus({preventScroll:true});
 window.scrollTo(...position);
}
function error(err){if(modal.open)$('err').textContent=err.message;else toast(err.message)}
const field=(label,name,value='',max=90,required=true)=>'<label>'+label+(max>150?'<textarea rows="4" ':'<input type="text" value="'+esc(value)+'" ')+'name="'+name+'" maxlength="'+max+'" '+(required?'required':'')+'>'+(max>150?esc(value)+'</textarea>':'')+'</label>';
function download(name,text){const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function edit(t,agent,dep,revision){
 refreshDialog=()=>edit(t,agent,dep,revision);
 const repeat=t&&t.id===null,p=current();
 dialog(repeat?tr('Ulangi tugas','Repeat task'):t?tr('Edit tugas','Edit task'):tr('Tugas baru','New task'),field(tr('Judul','Title'),'title',t?.title)+
 '<label>'+tr('Penanggung jawab','Assignee')+'<select name="agent" id="agent"><option value="auto">'+tr('Nova memilih sesuai brief','Let Nova choose based on the brief')+'</option>'+HQ.people.map(a=>'<option value="'+a.id+'" '+(a.id===(t?.agent||agent)?'selected':'')+'>'+a.name+' · '+a.role+'</option>').join('')+'</select></label><small id="hint"></small>'+
 field('Brief','brief',t?.brief,3000)+((revision||t?.previous)?'<details><summary>'+tr('Draf sebelumnya','Previous draft')+'</summary><pre>'+esc(revision||t.previous)+'</pre></details>':'')+'<label>'+tr('Masukan dari tugas sebelumnya','Input from a previous task')+'<select name="dep"><option value="">'+tr('Tanpa dependensi','No dependency')+'</option>'+p.tasks.filter(k=>k.state==='done').map(k=>'<option value="'+k.id+'" '+(k.id===(t?.dep||dep)?'selected':'')+'>'+esc(k.title)+'</option>').join('')+'</select></label>'+
 '<details '+(t?.format||t?.check?'open':'')+'><summary>'+tr('Format dan kriteria penerimaan','Format and acceptance criteria')+'</summary><div class="stack">'+field(tr('Bentuk keluaran','Output format'),'format',t?.format,140,false)+field(tr('Cara memeriksa hasil','How to check the result'),'check',t?.check,450,false)+'</div></details>',
 d=>{if(d.agent==='auto')d.agent=HQ.route(d.brief).id;
 const task=(!repeat&&t)||{id:uid(),at:stamp(),state:'queued'};Object.assign(task,d);
 if(revision!==undefined){task.state='queued';task.previous=revision;task.source=tr('Perlu revisi','Needs revision');delete task.output;delete task.prompt}
 if(!t||repeat)p.tasks.unshift(task);
 const suffix=' • '+HQ.person(task.agent).name+' · '+task.title;
 log(p,(!repeat&&t?'Diedit':'Ditugaskan')+suffix,(!repeat&&t?'Edited':'Assigned')+suffix);
 selected=task.agent;page='tasks';filter='all';close();render()},!repeat&&t?tr('Simpan perubahan','Save changes'):tr('Masukkan ke antrean','Add to queue'));
 const hint=()=>{$('hint').textContent=$('agent').value==='ledger'?tr('Untuk hitungan lokal, satu baris per item. Contoh Kopi | 3 | 25000','For local calculations, enter one item per line. Try Coffee | 3 | 25000'):HQ.person($('agent').value)?.desc||tr('Nova menyarankan agen berdasarkan kata kunci. Pilihan dapat diedit sebelum dijalankan.','Nova suggests an agent by keyword. You can change the assignment before running the task.')};$('agent').onchange=hint;hint();
}
function checkSize(text){
 if(text.length>200000)throw Error(tr('Batas hasil 200.000 karakter. Persingkat masukan.','The result exceeds 200,000 characters. Shorten the input.'));
 return text;
}
function execute(p,t){
 if(t.state!=='queued')throw Error(tr('Selesaikan proses yang sedang berjalan dahulu.','Finish the current run first.'));
 const prompt=checkSize(HQ.prompt(p,t)),draft=checkSize(HQ.local(p,t));
 Object.assign(t,{output:draft,state:'review',source:calc(t)?tr('Kalkulasi lokal','Local calculation'):tr('Templat lokal','Local template'),prompt,language:HQ.language});
 log(p,(calc(t)?'Kalkulasi lokal':'Templat lokal')+' siap ditinjau • '+t.title,(calc(t)?'Local calculation':'Local template')+' ready for review • '+t.title);
 close();filter='all';render();result(t);
}
// Only re-render unedited generated drafts when the stored inputs still match.
function draftText(p,t){
 if(t.state!=='review'||!validLang(t.language)||t.language===HQ.language)return t.output;
 const lang=HQ.language;
 try{
  HQ.setLanguage(t.language);
  if(HQ.local(p,t)!==t.output)return t.output;
  HQ.setLanguage(lang);
  return checkSize(HQ.local(p,t));
 }catch{return t.output}finally{HQ.setLanguage(lang)}
}
function result(t){
 refreshDialog=()=>result(t);
 const done=t.state==='done',p=current();
 dialog(t.title,'<small>'+esc(source(t))+' · '+tags[t.state]+'</small>'+(done?'<pre>'+esc(t.output)+'</pre>': '<label>'+tr('Periksa dan sunting draf','Review and edit draft')+'<textarea name="output" maxlength="200000" rows="11" required>'+esc(draftText(p,t))+'</textarea></label><small>'+tr('Persetujuan hanya menandai tugas selesai di proyek ini.','Approval only marks this task as done in this project.')+'</small>')+
 '<div class="wrap">'+(done?btn('next:'+t.id,tr('Teruskan','Pass on'),'arrow'):btn('revise:'+t.id,tr('Revisi brief','Revise brief')))+btn('download:'+t.id,tr('Unduh .md','Download .md'))+'</div>',done?null:d=>{t.output=checkSize(d.output);t.state='done';log(p,'Disetujui • '+t.title,'Approved • '+t.title);close();render()},tr('Setujui hasil','Approve result'));
}
function action(cmd){
 const [op,id]=cmd.split(':'),p=current(),t=p.tasks.find(k=>k.id===id);
 if(['pick','prompt','run','batch','projectNew','settings','team','help'].includes(op))refreshDialog=()=>action(cmd);
 switch(op){
 case 'language':case 'languageDialog':changeLanguage();break;
 case 'close':close();break;
 case 'page':page=id;filter='all';render();break;
 case 'filter':filter=id;render();break;
 case 'pick':pick(id);break;
 case 'new':edit();break;
 case 'assign':edit(null,selected);break;
 case 'repeat':edit({...t,id:null},t.agent);break;
 case 'next':edit(null,t.agent==='sentinel'?'nova':'sentinel',id);break;
 case 'edit':edit(t);break;
 case 'result':result(t);break;
 case 'revise':edit(t,null,null,checkSize($('form').elements.output.value));break;
 case 'download':download('Pixel-World-'+id.slice(0,8)+'.md','# '+t.title+'\n\n'+source(t)+' · '+tags[t.state]+'\n\n'+($('form').elements.output?.value??t.output));break;
 case 'prompt':dialog(tr('Brief tugas','Task brief'),'<pre>'+esc(t.state==='queued'?HQ.prompt(p,t):t.prompt||HQ.prompt(p,t))+'</pre>');break;
 case 'run':dialog(tr('Jalankan tugas','Run task'),'<h3>'+esc(t.title)+'</h3><p class="soft">'+tr('Mode lokal membuat kerangka kerja atau menghitung anggaran. Tidak memakai model AI.','Local mode creates a template or calculates a budget. It does not use an AI model.')+'</p>'+btn('local:'+id,tr('Jalankan lokal','Run locally'),'arrow','primary')+'<details><summary>'+tr('Brief terstruktur','Structured brief')+'</summary><pre>'+esc(HQ.prompt(p,t))+'</pre></details>');break;
 case 'local':execute(p,t);break;
 case 'batch':dialog(tr('Bagi tugas dengan Nova','Split tasks with Nova'),'<p class="soft">'+tr('Tulis satu pekerjaan per baris. Nova mencocokkan kata kunci dengan peran agen. Setiap tugas masuk antrean tanpa dijalankan.','Enter one task per line. Nova matches keywords to agent roles and queues the tasks for you to run later.')+'</p>'+field(tr('Daftar pekerjaan','Task list'),'items','',3000)+'<div id="suggestions" class="stack"></div>',d=>{const rows=HQ.plan(d.items);p.tasks.unshift(...rows.map(r=>({...r,id:uid(),at:stamp(),state:'queued'})));log(p,'Nova membagi '+rows.length+' tugas','Nova split the work into '+rows.length+(rows.length===1?' task':' tasks'));close();page='tasks';filter='all';render()},tr('Buat antrean','Create queue'));
 $('form').elements.items.oninput=e=>{try{$('suggestions').innerHTML=HQ.plan(e.target.value).map(r=>'<small>'+HQ.person(r.agent).name+' · '+esc(r.title)+'</small>').join('')}catch{$('suggestions').textContent=tr('Gunakan 1–12 baris.','Use 1–12 lines.')}};break;
 case 'projectNew':dialog(tr('Proyek baru','New project'),field(tr('Nama proyek','Project name'),'name','',45),d=>{if(!d.name.trim()||db.projects.some(k=>[k.name,projectName(k)].some(n=>n.toLowerCase()===d.name.trim().toLowerCase())))throw Error(tr('Gunakan nama unik.','Choose a unique project name.'));const k=project(d.name.trim());db.projects.push(k);db.active=k.id;log(k,'Proyek dibuat','Project created');close();render()},tr('Buat proyek','Create project'));break;
 case 'settings':dialog(tr('Pengaturan proyek','Project settings'),'<h3>'+esc(projectName(p))+'</h3>'+field(tr('Catatan bersama untuk agen proyek ini','Shared notes for this project’s agents'),'memory',p.memory,1800,false)+'<small>'+tr('Disimpan di browser ini. Jangan masukkan data rahasia.','Saved in this browser. Keep confidential information out.')+'</small>'+btn('export',tr('Ekspor proyek ini (.json)','Export this project (.json)'))+'<label>'+tr('Impor sebagai proyek terpisah','Import as a separate project')+'<input type="file" id="restore" accept=".json"></label>',d=>{p.memory=d.memory;log(p,'Catatan proyek diperbarui','Project notes updated');close();render()});break;
 case 'export':download('Pixel-World-'+p.id.slice(0,8)+'.json',JSON.stringify({...p,name:projectName(p),memory:$('form').elements.memory.value,logs:p.logs.map(l=>({...l,text:typeof l[HQ.language]==='string'?l[HQ.language]:l.text}))}));break;
 case 'team':dialog(tr('Tim studio','Studio team'),HQ.people.map(a=>btn('pick:'+a.id,portrait(a)+a.name+' · '+a.role,'','member')).join(''));break;
 case 'help':dialog(tr('Panduan Pixel World','Pixel World guide'),tr('<p>Pilih pulau untuk melihat peran dan tugas. Gunakan tombol panah untuk berpindah, Enter untuk membuka, dan Ⅱ untuk menjeda gerakan. Gunakan <b>Bagi tugas</b> untuk membagi daftar berdasarkan kata kunci.</p><p>Setelah masuk antrean, pilih <b>Jalankan</b>, periksa draf, lalu setujui atau revisi. Hasil yang disetujui bisa diteruskan ke rekan lain.</p><p>Semua dikerjakan di browser dengan templat dan kalkulasi lokal. Ekspor cadangan lewat pengaturan proyek.</p>','<p>Choose an island to view roles and tasks. Navigate with the arrow keys, press Enter to open, and use Ⅱ to pause motion. Use <b>Split tasks</b> to assign a list by keyword.</p><p>Choose <b>Run</b> on a queued task, review the draft, then approve or revise it. You can pass approved results to a teammate.</p><p>Templates and calculations run in your browser. Export a backup in project settings.</p>')+btn('example',tr('Coba contoh anggaran','Try a sample budget'),'arrow','primary'));break;
 case 'example':edit(null,'ledger');$('form').elements.title.value=tr('Biaya studio','Studio costs');$('form').elements.brief.value=tr('Meja | 2 | 150000\nKursi | 3 | 80000','Desk | 2 | 150000\nChair | 3 | 80000');break;
 case 'board':page='tasks';filter=id;render();break;
 case 'motion':motionPaused=world.toggle();break;
 case 'expand':expanded=!expanded;document.body.classList.toggle('expanded',expanded);const toggle=$('stage').querySelector('[data-cmd="expand"]');toggle.title=expanded?tr('Keluar layar penuh','Exit full screen'):tr('Layar penuh','Full screen');toggle.setAttribute('aria-label',toggle.title);break;
 case 'in':case 'out':case 'reset':{
 const v=$('view'),z=$('surface');zoom=op==='reset'?100:Math.max(80,Math.min(180,zoom+(op==='in'?20:-20)));
 z.style.width=zoom+'%';z.style.height=zoom+'%';z.style.minHeight=(innerWidth<650?Math.max(710,795*zoom/100):Math.max(445,480*zoom/100))+'px';world.resize();
 document.querySelector('[data-cmd="reset"]').textContent=zoom+'%';
 v.scrollLeft=(v.scrollWidth-v.clientWidth)/2;v.scrollTop=(v.scrollHeight-v.clientHeight)/2;break}
 }}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-cmd]');if(b)try{action(b.dataset.cmd)}catch(err){error(err)}});
document.addEventListener('change',e=>{if(e.target.id==='restore'&&e.target.files[0]){
 const file=e.target.files[0],input=e.target;
 if(file.size>2000000)return error(Error(tr('Batas impor 2 MB.','Import limit is 2 MB.')));
 file.text().then(raw=>{
  if(!modal.open||input!==$('restore')||file!==input.files[0])return;
  const copy=HQ.recover(raw);copy.id=uid();copy.name=copy.name.slice(0,42)+' · '+copy.id.slice(0,5);
  db.projects.push(copy);db.active=copy.id;log(copy,'Salinan diimpor','Project copy imported');close();filter='all';render()
 }).catch(error);
 }if(e.target.id==='project'){db.active=e.target.value;save();filter='all';render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded&&!modal.open)action('expand')});
document.addEventListener('keydown',e=>{
 if(page!=='office'||modal.open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('select,input,textarea'))return;
 const moves={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
 const dir=moves[e.key];if(!dir)return;
 const active=document.activeElement.closest('.seat')||document.querySelector('.s0');
 let best,cost=Infinity;
 for(const n of document.querySelectorAll('.seat')){
   const x=n.offsetLeft-active.offsetLeft,y=n.offsetTop-active.offsetTop;
   const f=x*dir[0]+y*dir[1],d=Math.abs(x*dir[1]-y*dir[0]);
   if(f>3&&d<f*1.55&&f+d*2<cost){best=n;cost=f+d*2}
 }
 if(best){e.preventDefault();best.focus({preventScroll:true});best.scrollIntoView({block:'nearest',inline:'nearest'})}
});
render();setInterval(clock,15000);

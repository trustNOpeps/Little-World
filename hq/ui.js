'use strict';
const $=id=>document.getElementById(id), key='little-world.boris.public.v1', uid=()=>crypto.randomUUID(), esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const paths={office:'M3 21V5l11-3v19M14 9h7v12M1 21h22M7 8h2m-2 4h2m-2 4h2m8-3h1m-1 4h1',tasks:'M9 4h6v4H9zM7 6H4v16h16V6h-3M8 14l3 3 5-6',log:'M2 12h5l3-8 4 16 3-8h5',plus:'M12 5v14M5 12h14',minus:'M5 12h14',expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',close:'M6 6l12 12M6 18 18 6',gear:'M3 7h8m4 0h6M3 17h3m4 0h11M11 4h4v6h-4zM6 14h4v6H6z',folder:'M2 6h8l2 3h10v11H2z',arrow:'M4 12h16m-6-6 6 6-6 6',logo:'M12 2 2 7v10l10 5 10-5V7L12 2ZM2 7l10 5 10-5M12 12v10M7 5l10 5v5l-5 2.5'};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[n]+'"/></svg>';
const btn=(cmd,label,ico='',cls='',title='')=>'<button type="button" data-cmd="'+cmd+'" class="'+cls+'" '+(title?'aria-label="'+title+'" title="'+title+'"':'')+'>'+(ico?icon(ico):'')+label+'</button>';
const mini=(cmd,ico,title)=>btn(cmd,'',ico,'mini',title);
const tags={idle:'Siap',queued:'Antre',running:'Bekerja',review:'Ditinjau',done:'Selesai'};
const dot=s=>'<i class="dot '+s+'"></i>',stamp=()=>new Date().toISOString(),date=s=>new Date(s).toLocaleString('id-ID',{timeZone:'Asia/Makassar',dateStyle:'medium',timeStyle:'short'});
const project=name=>({name,id:uid(),memory:'',tasks:[],logs:[]});
let db,locked=false;
try{db=JSON.parse(localStorage.getItem(key))}catch{locked=true}
if(!db){let first=project('Little World');db={projects:[first],active:first.id}}
const current=()=>db.projects.find(p=>p.id===db.active);
let page='office',selected='boris',zoom=100,filter='all',dispose,timer,expanded=false;
function toast(s){$('notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',4200)}
function save(){try{if(locked)throw Error();localStorage.setItem(key,JSON.stringify(db))}catch{locked=true;toast('Penyimpanan tidak tersedia. Ekspor data sebelum menutup tab.')}}
function log(p,text){p.logs.unshift({text,at:stamp()});save()}
for(const p of db.projects)for(const t of p.tasks)if(t.state==='running'){t.state='queued';log(p,'Eksekusi terputus • cek penggunaan sebelum mengulang '+t.title)}
function portrait(a){
 const i=HQ.people.indexOf(a),hair=['#d8d2ff','#1c324b','#db7542','#cad8ef','#e894be','#ffce65','#244455','#957bd7','#463452'][i],skin=['#ffc9a6','#d59370','#ffcca4','#e2a17e','#ffcfb1','#b87457','#f5bd8f','#f8c4a2','#b77658'][i];
 return '<span class="portrait" style="--c:'+a.color+'"><svg viewBox="0 0 20 20" aria-hidden="true"><path fill="'+hair+'" d="M4 4h2V2h8v2h2v11H4z"/><path fill="'+a.color+'" d="M3 20v-3h2v-2h10v2h2v3z"/><path fill="'+skin+'" d="M5 7h10v6h-2v2H7v-2H5z"/><path fill="'+hair+'" d="'+(i%2?'M4 6h8v2H8v1H4z':'M9 6h7v3h-3V8H9z')+'"/><path fill="#211e38" d="M7 9h1v2H7zm5 0h1v2h-1z"/>'+(i%3===0?'<path stroke="#392f50" stroke-width=".7" fill="none" d="M5 9h4v3H5zm6 0h4v3h-4zM9 10h2"/>':i%3===1?'<path fill="'+a.color+'" d="M3 8h2v5H3zm12 0h2v5h-2z"/>':'<path fill="'+a.color+'" d="M3 6V4h14v2z"/>')+'</svg></span>'
}
const people=()=>HQ.people.map(a=>({...a,status:HQ.status(current(),a.id)}));
function side(){
 const a=HQ.person(selected);
 return '<div class="row spread"><h2>Tim kantor</h2><small>9 agen</small></div><div class="directory">'+people().map(k=>btn('pick:'+k.id,portrait(HQ.person(k.id))+esc(k.name)+dot(k.status),'','tile '+(k.id===selected?'active':''),k.name+' · '+tags[k.status])).join('')+'</div><div class="profile"><div class="row">'+portrait(a)+'<div><h2>'+a.name+'</h2><small>'+a.role+'</small></div><span class="grow"></span><small>'+dot(HQ.status(current(),a.id))+tags[HQ.status(current(),a.id)]+'</small></div><p class="desc">'+a.desc+'</p>'+btn('assign','Tugaskan ke '+a.name,'arrow','wide')+'</div>';
}
const projectSelect=()=>'<select id="project" aria-label="Pilih proyek">'+db.projects.map(p=>'<option value="'+p.id+'" '+(p===current()?'selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select>';
function office(){
 const ts=current().tasks;
 return '<div class="grid"><section class="stage panel" id="stage"><div class="row stagebar">'+projectSelect()+mini('projectNew','plus','Proyek baru')+'<span class="grow"></span>'+mini('out','minus','Perkecil')+'<span class="num" id="zoom">100%</span>'+mini('in','plus','Perbesar')+mini('expand','expand','Ubah ukuran kantor')+'</div><div class="view" id="view"><div class="surface" id="surface"><canvas width="960" height="600" id="scene" aria-label="Kantor isometrik. Pilih agen melalui daftar tim."></canvas></div></div><div class="foot">'+['queued','running','review','done'].map(s=>'<span>'+dot(s)+ts.filter(t=>t.state===s).length+' '+tags[s]+'</span>').join('')+'</div></section><aside id="side" class="side panel">'+side()+'</aside></div><a class="classic" href="'+'../classic.html'+'">Buka Little World Classic ↗</a>';
}
function draw(){
 dispose?.();dispose=null;
 if(page!=='office')return;
 const c=$('scene');if(window.drawOffice)dispose=window.drawOffice(c,people(),selected,id=>{if(expanded)action('expand');pick(id)});
}
function pick(id){selected=id;$('side').innerHTML=side();draw();if(innerWidth<560)$('side').scrollIntoView({block:'nearest'})}
function tasks(){
 const p=current(),ts=p.tasks.filter(t=>filter==='all'||t.state===filter);
 return '<div class="wrap" style="margin-bottom:16px">'+btn('batch','Bagi tugas dengan Boris','plus')+'<small>Setiap baris menjadi satu tugas.</small></div><div class="tabs">'+['all','queued','running','review','done'].map(s=>btn('filter:'+s,(s==='all'?'Semua':tags[s])+' · '+p.tasks.filter(t=>s==='all'||t.state===s).length,'',filter===s?'active':'plain')).join('')+'</div><div class="stack">'+(ts.map(t=>{
 const a=HQ.person(t.agent),dep=p.tasks.find(k=>k.id===t.dep);
 return '<article class="task panel stack"><div class="row">'+portrait(a)+'<div class="grow"><h3>'+esc(t.title)+'</h3><small>'+a.name+' · '+esc(t.source||a.skill)+' · '+date(t.at)+'</small></div><span class="badge">'+dot(t.state)+tags[t.state]+'</span></div><p class="soft">'+esc(t.brief.slice(0,220))+'</p>'+(dep?'<small>Masukan dari '+esc(dep.title)+' · '+tags[dep.state]+'</small>':'')+'<div class="row">'+(t.state==='running'?'<small>Diproses</small>':t.state==='queued'?btn('run:'+t.id,'Jalankan','arrow','primary')+btn('edit:'+t.id,'Edit'):btn('result:'+t.id,t.state==='done'?'Lihat hasil':'Tinjau hasil','','primary'))+btn('prompt:'+t.id,'Brief','', 'plain')+(t.state==='done'?btn('next:'+t.id,'Teruskan','arrow')+btn('repeat:'+t.id,'Ulangi'):'')+'</div></article>'
 }).join('')||'<div class="panel empty stack">'+icon('tasks')+'<h2>Belum ada tugas di sini</h2><p class="soft">Buat tugas atau pilih status lain.</p>'+btn('new','Tugas baru','plus','primary')+'</div>')+'</div>';
}
function historyView(){
 const p=current();
 return '<section class="panel task"><h2>Riwayat proyek · WITA</h2>'+(p.logs.map(l=>'<div class="log"><time>'+date(l.at)+'</time><span>'+esc(l.text)+'</span></div>').join('')||'<p class="soft">Aktivitas pertama akan muncul di sini.</p>')+'</section>'
}
function clock(){if($('time'))$('time').textContent=new Date().toLocaleTimeString('id-ID',{timeZone:'Asia/Makassar',hour:'2-digit',minute:'2-digit'})+' WITA'}
function render(){
 dispose?.();dispose=null;expanded=false;zoom=100;
 $('top').innerHTML='<div class="brand">'+icon('logo')+'<div>Boris <span>HQ</span></div></div><nav>'+[['office','Kantor'],['tasks','Tugas'],['log','Aktivitas']].map(([id,label])=>btn('page:'+id,label,id,page===id?'active':'')).join('')+'</nav><div class="tools"><time class="clock" id="time"></time>'+mini('settings','gear','Pengaturan proyek')+btn('new','Tugas baru','plus','primary')+'</div>';clock();
 $('main').innerHTML=(locked?'<p id="warning">Penyimpanan bermasalah. Ekspor data di Pengaturan.</p>':'')+'<div class="title"><h1>'+({office:'Kantor utama',tasks:'Papan tugas',log:'Aktivitas'})[page]+'</h1>'+(page==='office'?'<span class="badge">'+dot('idle')+'Mode lokal'+'</span>':projectSelect())+'</div>'+(page==='office'?office():page==='tasks'?tasks():historyView());
 draw();if($('view'))$('view').scrollLeft=($('view').scrollWidth-$('view').clientWidth)/2;
}
const modal=$('modal'),close=()=>modal.close();
function dialog(title,html,submit,submitText='Simpan'){
 modal.innerHTML='<div class="title"><h2 id="heading">'+esc(title)+'</h2>'+mini('close','close','Tutup')+'</div><form id="form" class="stack">'+html+'<div id="err" role="alert"></div>'+(submit?'<button class="primary">'+submitText+'</button>':'')+'</form>';
 modal.setAttribute('aria-labelledby','heading');
 $('form').onsubmit=e=>{e.preventDefault();if(submit)try{submit(Object.fromEntries(new FormData(e.target)))}catch(err){error(err)}};
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function error(err){if(modal.open)$('err').textContent=err.message;else toast(err.message)}
const field=(label,name,value='',max=90,required=true)=>'<label>'+label+(max>150?'<textarea rows="4" ':'<input type="text" value="'+esc(value)+'" ')+'name="'+name+'" maxlength="'+max+'" '+(required?'required':'')+'>'+(max>150?esc(value)+'</textarea>':'')+'</label>';
function download(name,text){const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function edit(t,agent,dep){
 const repeat=t&&t.id===null;
 const p=current();
 dialog(repeat?'Ulangi tugas':t?'Edit tugas':'Tugas baru',field('Judul','title',t?.title)+
 '<label>Penanggung jawab<select name="agent" id="agent"><option value="auto">Boris memilih sesuai brief</option>'+HQ.people.map(a=>'<option value="'+a.id+'" '+(a.id===(t?.agent||agent)?'selected':'')+'>'+a.name+' · '+a.role+'</option>').join('')+'</select></label><small id="hint"></small>'+
 field('Brief','brief',t?.brief,3000)+(t?.previous?'<details><summary>Draf sebelumnya</summary><pre>'+esc(t.previous)+'</pre></details>':'')+'<label>Masukan dari tugas sebelumnya<select name="dep"><option value="">Tanpa dependensi</option>'+p.tasks.filter(k=>k.state==='done').map(k=>'<option value="'+k.id+'" '+(k.id===(t?.dep||dep)?'selected':'')+'>'+esc(k.title)+'</option>').join('')+'</select></label>'+
 '<details '+(t?.format||t?.check?'open':'')+'><summary>Format dan kriteria penerimaan</summary><div class="stack">'+field('Bentuk keluaran','format',t?.format,140,false)+field('Cara memeriksa hasil','check',t?.check,450,false)+'</div></details>',
 d=>{if(!d.title.trim()||!d.brief.trim())throw Error('Judul dan brief wajib diisi.');if(d.agent==='auto')d.agent=HQ.route(d.brief).id;
 const task=(!repeat&&t)||{id:uid(),at:stamp(),state:'queued'};Object.assign(task,d);if(!t||repeat)p.tasks.unshift(task);
 log(p,(!repeat&&t?'Diedit':'Ditugaskan')+' • '+HQ.person(task.agent).name+' · '+task.title);
 selected=task.agent;page='tasks';filter='all';close();render()},!repeat&&t?'Simpan perubahan':'Masukkan ke antrean');
 const hint=()=>{$('hint').textContent=$('agent').value==='ledger'?'Untuk hitungan lokal, satu baris per item. Contoh: Kopi | 3 | 25000':HQ.person($('agent').value)?.desc||'Boris menyarankan agen berdasarkan kata kunci. Pilihan dapat diedit sebelum dijalankan.'};$('agent').onchange=hint;hint();
}
function execute(p,t){
 if(t.state!=='queued')throw Error('Selesaikan proses yang sedang berjalan dahulu.');
 const prompt=HQ.prompt(p,t);
 const draft=HQ.local(p,t);Object.assign(t,{output:draft,state:'review',source:t.agent==='ledger'&&t.brief.includes('|')?'Kalkulasi lokal':'Templat lokal',prompt});log(p,t.source+' siap ditinjau • '+t.title);close();filter='all';render();result(t);
}
function result(t){
 const done=t.state==='done',p=current();
 dialog(t.title,'<small>'+esc(t.source)+' · '+tags[t.state]+'</small>'+(done?'<pre>'+esc(t.output)+'</pre>': '<label>Periksa dan sunting draf<textarea name="output" rows="11" required>'+esc(t.output)+'</textarea></label><small>Persetujuan hanya menandai tugas selesai di proyek ini.</small>')+
 '<div class="wrap">'+(done?btn('next:'+t.id,'Teruskan','arrow'):btn('revise:'+t.id,'Revisi brief'))+btn('download:'+t.id,'Unduh .md')+'</div>',done?null:d=>{if(!d.output.trim())throw Error('Hasil kosong.');t.output=d.output;t.state='done';log(p,'Disetujui • '+t.title);close();render()},'Setujui hasil');
}
function action(cmd){
 const [op,id]=cmd.split(':'),p=current(),t=p.tasks.find(k=>k.id===id);
 switch(op){
 case 'close':close();break;
 case 'page':page=id;filter='all';render();break;
 case 'filter':filter=id;render();break;
 case 'pick':pick(id);break;
 case 'new':edit();break;
 case 'assign':edit(null,selected);break;
 case 'repeat':edit({...t,id:null},t.agent);break;
 case 'next':edit(null,t.agent==='sentinel'?'boris':'sentinel',id);break;
 case 'edit':edit(t);break;
 case 'result':result(t);break;
 case 'revise':t.output=$('form').elements.output.value;t.state='queued';t.previous=t.output;t.source='Perlu revisi';log(p,'Dikembalikan ke antrean • '+t.title);filter='all';render();edit(t);break;
 case 'download':download('Boris-'+id.slice(0,8)+'.md','# '+t.title+'\n\n'+t.source+' · '+tags[t.state]+'\n\n'+($('form').elements.output?.value??t.output));break;
 case 'prompt':dialog('Brief tugas','<pre>'+esc(t.state==='queued'?HQ.prompt(p,t):t.prompt||HQ.prompt(p,t))+'</pre>');break;
 case 'run':dialog('Jalankan tugas','<h3>'+esc(t.title)+'</h3><p class="soft">Mode lokal membuat kerangka kerja atau menghitung anggaran. Tidak memakai model AI.</p>'+btn('local:'+id,'Jalankan lokal','arrow','primary')+'<details><summary>Brief terstruktur</summary><pre>'+esc(HQ.prompt(p,t))+'</pre></details>');break;
 case 'local':execute(p,t);break;
 case 'batch':dialog('Bagi tugas dengan Boris','<p class="soft">Tulis satu pekerjaan per baris. Boris mencocokkan kata kunci dengan peran agen. Setiap tugas masuk antrean tanpa dijalankan.</p>'+field('Daftar pekerjaan','items','',3000)+'<div id="suggestions" class="stack"></div>',d=>{const rows=HQ.plan(d.items);p.tasks.unshift(...rows.map(r=>({...r,id:uid(),at:stamp(),state:'queued'})));log(p,'Boris membagi '+rows.length+' tugas');close();filter='all';render()},'Buat antrean');
 $('form').elements.items.oninput=e=>{try{$('suggestions').innerHTML=HQ.plan(e.target.value).map(r=>'<small>'+HQ.person(r.agent).name+' · '+esc(r.title)+'</small>').join('')}catch{$('suggestions').textContent='Gunakan 1–12 baris.'}};break;
 case 'projectNew':dialog('Proyek baru',field('Nama proyek','name','',45),d=>{if(!d.name.trim()||db.projects.some(k=>k.name.toLowerCase()===d.name.trim().toLowerCase()))throw Error('Gunakan nama unik.');const k=project(d.name.trim());db.projects.push(k);db.active=k.id;log(k,'Proyek dibuat');close();render()},'Buat proyek');break;
 case 'settings':dialog('Pengaturan proyek','<h3>'+esc(p.name)+'</h3>'+field('Catatan bersama untuk agen proyek ini','memory',p.memory,1800,false)+'<small>Disimpan di browser ini. Jangan masukkan data rahasia.</small>'+btn('export','Ekspor proyek ini (.json)')+'<label>Impor sebagai proyek terpisah<input type="file" id="restore" accept=".json"></label><a class="link" href="'+'../classic.html'+'">Little World Classic ↗</a>',d=>{p.memory=d.memory;log(p,'Catatan proyek diperbarui');close();render()});break;
 case 'export':download('Boris-'+p.id.slice(0,8)+'.json',JSON.stringify(p,null,2));break;
 case 'expand':expanded=!expanded;$('stage').classList.toggle('big',expanded);break;
 case 'in':case 'out':zoom=Math.max(80,Math.min(200,zoom+(op==='in'?20:-20)));$('surface').style.width=zoom+'%';$('surface').style.minWidth=innerWidth<841?510*zoom/100+'px':'0';$('zoom').textContent=zoom+'%';$('view').scrollLeft=($('view').scrollWidth-$('view').clientWidth)/2;break;
 }}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-cmd]');if(b)try{action(b.dataset.cmd)}catch(err){error(err)}});
document.addEventListener('change',e=>{if(e.target.id==='restore'&&e.target.files[0]){
 const file=e.target.files[0];if(file.size>2000000)return error(Error('Batas impor 2 MB.'));
 file.text().then(raw=>{const copy=HQ.recover(raw);copy.id=uid();copy.name=copy.name.slice(0,42)+' · '+copy.id.slice(0,5);db.projects.push(copy);db.active=copy.id;log(copy,'Salinan diimpor');close();filter='all';render()}).catch(error);
 }if(e.target.id==='project'){db.active=e.target.value;save();filter='all';render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded&&!modal.open)action('expand')});
render();setInterval(clock,15000);

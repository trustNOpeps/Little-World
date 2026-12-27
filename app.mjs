import {tr,role,placeName,subtitle,visit,period,logText} from './locale.mjs';
import {roomShell} from './architecture.mjs';
import {activity} from './work.mjs';
import { AGENTS, PLACES, TASKS, freshState, loadState, formatTime, scheduleLabel, addLog, assignTask, tick, restoreWorld, exportWorld } from './core.mjs';

const STORAGE_KEY = 'trustnopeps-little-world-v1';
let world; try { world = loadState(localStorage.getItem(STORAGE_KEY)); } catch { world = freshState(); }
const $ = (q) => document.querySelector(q);
const canvas = $('#world'); let ctx = canvas.getContext('2d');
const origin = { x: 457, y: 174 }, tileW = 70, tileH = 35;
let frame = 0;

function projectUrl(place) { return new URL(place.href,'https://trustnopeps.github.io/trustNOpeps/apps/little-world/').href; }
function persist() { try { localStorage.setItem(STORAGE_KEY, exportWorld(world)); } catch { $('#storage').textContent=tr('Autosave is unavailable. Save a copy of your office.','Penyimpanan otomatis gagal. Simpan salinan studio Anda.'); } }
function iso(x,y,z=0) { return { x: origin.x + (x-y)*tileW/2, y: origin.y + (x+y)*tileH/2-z }; }
function polygon(points, fill, stroke='#3f3358',line=2) { ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke();} }
function rect(x,y,w,h,color,stroke) { ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.strokeRect(Math.round(x),Math.round(y),w,h);} }
function textAt(text,x,y,size=14,color='#29203e',align='center') {ctx.font=`700 ${size}px monospace`;ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(text,x,y);}
function desk(x,y,color) {
  const p=iso(x,y);
  function top(dx,dy,z){return iso(x+dx,y+dy,z);}
  for(const [dx,dy] of [[-1,-.46],[1,-.46],[-1,.46],[1,.46]]){
    const leg=top(dx,dy,0);rect(leg.x-2,leg.y-22,5,22,'#7c695e');
  }
  const corners=[[-1.15,-.55],[1.15,-.55],[1.15,.55],[-1.15,.55]];
  polygon(corners.map(([dx,dy])=>top(dx,dy,23)),'#f2e8d2','#8e776a',1);
  polygon([top(1.15,-.55,23),top(1.15,.55,23),top(1.15,.55,18),top(1.15,-.55,18)],'#a9988b');
  polygon([top(-1.15,.55,23),top(1.15,.55,23),top(1.15,.55,18),top(-1.15,.55,18)],color);
  const papers=top(-.76,-.12,24);
  rect(papers.x-8,papers.y-4,14,8,'#e6d3ae','#aa9688');
  rect(papers.x-7,papers.y-6,14,7,'#fffae6');
  const screen=(u,v)=>({x:p.x+u,y:p.y-60+u*.16+v});
  polygon([screen(-17,-3),screen(14,-3),screen(18,-6),screen(-13,-6)],'#bbbab0','#645e60',1);
  polygon([screen(14,-3),screen(18,-6),screen(18,15),screen(14,19)],'#99988b','#625f60',1);
  polygon([screen(-17,-3),screen(14,-3),screen(14,19),screen(-17,19)],'#e2e1cc','#54525b',1);
  polygon([screen(-14,0),screen(11,0),screen(11,15),screen(-14,15)],'#465669',null);
  ctx.save();ctx.transform(1,.16,0,1,p.x,p.y-60);
  rect(-12,2,20,2,color);rect(-11,6,5,7,'#a5bcb3');rect(-3,7,9,1,'#b5c6ba');rect(-3,10,6,1,'#839d9c');
  ctx.restore();
  rect(p.x-3,p.y-40,5,9,'#5b5960');rect(p.x-8,p.y-32,16,3,'#777575');


}
function plant(x,y) { const p=iso(x,y);polygon([{x:p.x-10,y:p.y-6},{x:p.x+10,y:p.y-6},{x:p.x+7,y:p.y+12},{x:p.x-7,y:p.y+12}],'#ec9d83');rect(p.x-2,p.y-30,4,25,'#467e59');for(let i=0;i<4;i++){const dx=[-17,11,-12,8][i],dy=[-27,-35,-42,-48][i];rect(p.x+dx,p.y+dy,18,10,i%2?'#76bb85':'#4f9b78');}}
function vending(x,y) { const p=iso(x,y);rect(p.x-17,p.y-62,38,60,'#ee9ec9','#382848');rect(p.x-11,p.y-55,25,26,'#e2f4fb');for(let i=0;i<3;i++)rect(p.x-7+i*8,p.y-50,5,14,['#ffe495','#afebbb','#bd9afa'][i]);rect(p.x-9,p.y-19,18,7,'#694270');}
function chair(x,y){
  const p=iso(x,y),r=(a,b,w,h,c)=>rect(p.x+a,p.y+b,w,h,c);
  r(-2,-12,5,15,'#54505e');r(-13,1,25,3,'#615d68');
  r(-14,3,5,4,'#403a49');r(9,3,5,4,'#403a49');
  r(-13,-17,24,6,'#39445f');r(-12,-19,24,5,'#6d8299');
  r(-13,-38,6,22,'#36445d');r(-12,-39,18,17,'#425773');
  r(-10,-37,13,12,'#708ba6');r(-8,-36,9,2,'#8da4b2');
}
// Each cell is two screen pixels. Shared outlines keep the crew readable at small sizes.
const portrait=[
  '     hhhh     ','    hHHHHhh   ','   hHHHHHHHh  ','   hHHhssssh  ',
  '   hHsssssssk ','   hHsssosssk ','    hsssnsstk ','     tsssstk  ',
  '      tttt    ','    ooSssSoo  ','   ocCSSSCcco ','  ocCCCsCCCco ',
  '  ocCCCaCCCco ','  occCCaCCCco ','  ossCCaCCCso ','   tsCCaCCst  ',
  '    oddddddo  ','    oDddDDdo  ','    oDDooDDo  ','    oDDooDDo  ',
  '    odDo odDo ','    odDo odDo ','   obbbo obbbo','   ooooo ooooo'
];
const uniforms=[
  ['#58404a','#784e42','#e1a58a','#f6c5a4','#bd7189'],
  ['#333544','#504746','#ac745e','#d49a75','#428675'],
  ['#634034','#995a32','#d6a07a','#f3c69c','#b88740'],
  ['#35313f','#544050','#ca8e72','#e8b592','#526f9d'],
  ['#403239','#654e43','#996447','#bd835e','#ac6c51'],
  ['#473a44','#736361','#e3ac8d','#f8ceaf','#657d62']
];
function person(x,y,color,variant,selected,pose='stand',mirror=false){
  const p=iso(x,y),idx=variant%uniforms.length,[hair,light,shade,skin,seam]=uniforms[idx];
  const palette={o:'#3e3943',h:hair,H:light,s:skin,t:shade,k:shade,n:shade,C:color,c:seam,S:'#efe8d3',a:seam,d:'#40505a',D:'#536374',b:'#4a4245'};
  ctx.save();ctx.translate(Math.round(p.x),Math.round(p.y));
  ctx.fillStyle=selected?'#e4bd66':'#65595044';ctx.beginPath();ctx.ellipse(0,2,16,5,0,0,2*Math.PI);ctx.fill();
  ctx.save();if(mirror)ctx.scale(-1,1);
  const seated=pose==='desk',step=Math.floor(frame/5+variant)%2;
  portrait.forEach((row,j)=>{
    if(seated&&j>=19&&j<=21)return;
    for(let i=0;i<row.length;i++){
      const c=palette[row[i]];if(!c)continue;
      const knee=seated&&j>=17?4:0,shift=pose==='walk'&&j>18?(i<8?step:-step):0;
      rect(i*2-14+knee+shift,-48+j*2+(seated?(j<19?6:0):0),2,2,c);
    }
  });
  if(idx===1||idx===4){rect(-4,-39+(seated?6:0),11,2,'#514651');rect(3,-37+(seated?6:0),3,2,'#685b62');}
  if(idx===0||idx===3){rect(-11,-40+(seated?6:0),5,10,hair);rect(-12,-38+(seated?6:0),5,5,light);}
  if(pose==='desk'){rect(5,-19+step,12,4,seam);rect(15,-19+step,5,3,skin);}
  if(pose==='pack'){rect(-9,-22,20,14,'#ad8258','#665348');rect(-1,-22,4,14,'#e1c79c');rect(8,-17,4,4,skin);}
  if(pose==='read'){rect(-12,-21,12,10,'#7e556b');rect(0,-21,12,10,'#fae7c0');rect(2,-18,8,1,'#b3a184');}
  ctx.restore();ctx.restore();
}
const symbols={studio:'✳',lab:'∿',market:'▤',gallery:'▧',books:'B',fashion:'AW'};
const backdrop=document.createElement('canvas');
backdrop.width=canvas.width;backdrop.height=canvas.height;
function paintRoom(){
 roomShell(backdrop.getContext('2d'),iso,document.documentElement.dataset.theme==='dark');
}
paintRoom();
document.addEventListener('themechange',()=>{paintRoom();floor()});
function floor(){
  ctx.drawImage(backdrop,0,0);
  const objects=[];
  const put=(x,y,paint)=>objects.push({depth:x+y,paint});
  for(const [x,y] of [[.7,.8],[14.8,1],[1,9.6],[10.4,8.8]])put(x,y,()=>plant(x,y));
  put(.7,4.3,()=>vending(.7,4.3));
  for(const place of PLACES){
    const [x,y]=place.position;
    put(x,y,()=>{
      desk(x,y,place.color);
      const p=iso(x,y);
      rect(p.x-17,p.y-28,22,5,'#564959');
      for(let j=0;j<5;j++)rect(p.x-15+j*4,p.y-27,2,1,'#dfd6cb');
      rect(p.x+15,p.y-33,6,9,'#e9ce8c');
    });
    put(x,y+1.05,()=>chair(x,y+1.05));
  }
  // The shared packing bench separates the sales desks from the workstations.
  put(11,8.8,()=>{
    const x=11,y=8.8,at=(u,v,z)=>iso(x+u,y+v,z);
    for(const u of [-1.5,1.5])for(const v of [-.52,.52]){
      const q=at(u,v,0);rect(q.x,q.y-24,5,25,'#806957');
    }
    polygon([at(-1.6,-.65,25),at(1.6,-.65,25),at(1.6,.65,25),at(-1.6,.65,25)],'#bd9b79','#806757');
    for(let i=0;i<3;i++){
      const q=at(i*.78-.9,0,26);const c=['#6d7b8d','#b07885','#d7b489'][i];
      rect(q.x-10,q.y-13,23,13,c,'#796958');rect(q.x-2,q.y-13,6,13,'#ead4ac');
    }
  });
  // Resident staff carry out ambient publishing, showroom and fulfilment routines.
  put(2,2.5,()=>{
    const q=iso(2,2.5);const r=(x,y,w,h,c)=>rect(q.x+x,q.y+y,w,h,c);
    r(-37,-25,62,23,'#485979');r(-36,-27,60,15,'#697f9a');
    r(-34,-25,26,11,'#8396aa');r(-5,-25,26,11,'#8499ad');
    r(-34,-12,56,8,'#536a8b');r(-35,-17,7,16,'#586781');r(20,-18,7,17,'#55647e');
    r(-32,0,5,5,'#554b49');r(17,0,5,5,'#554b49');
  });
  put(14.7,8.3,()=>{
    const q=iso(14.7,8.3);const r=(x,y,w,h,c)=>rect(q.x+x,q.y+y,w,h,c);
    r(-17,-38,32,37,'#c1b8a7');r(-15,-35,27,31,'#e2dcca');
    r(-14,-38,25,6,'#696968');r(-10,-46,19,10,'#f5f0df');
    r(-10,-28,17,5,'#53555a');r(-10,-12,18,2,'#a9a596');r(8,-28,3,3,'#6c9b91');
  });
  const people=world.agents.map((a,i)=>({...a,info:AGENTS[i]})).sort((a,b)=>a.x+a.y-b.x-b.y);
  people.forEach((a,i)=>{
    const working=activity?.agent===a.id;
    const [x,y]=working?[a.info.work[0],a.info.work[1]+1]:[a.x,a.y];
    put(x,y+.15,()=>{person(x,y,a.info.color,AGENTS.indexOf(a.info),a.id===world.selected,working?'desk':a.task?'walk':'stand');
    if(working){
      const p=iso(x,y),beat=Math.floor(frame/4)%2;
      rect(p.x-10,p.y-67,20,6,'#2c2443');
      rect(p.x-8,p.y-65,beat?16:8,2,'#adf9ce');
      rect(p.x+7,p.y-34+beat*2,10,4,a.info.color);
    }
    });
  });
  objects.sort((a,b)=>a.depth-b.depth).forEach(o=>o.paint());
  const selected=people.find(a=>a.id===world.selected);
  const point=activity?.agent===selected.id?iso(selected.info.work[0],selected.info.work[1]+1):iso(selected.x,selected.y);
  const scale=Math.min(2.6,canvas.width/Math.max(1,canvas.clientWidth));
  ctx.save();
  ctx.translate(point.x,point.y-54);
  ctx.scale(scale,scale);
  rect(-27,-23,54,20,'#242239');
  polygon([{x:-5,y:-3},{x:5,y:-3},{x:0,y:2}],'#242239',null);
  textAt(selected.info.name,0,-9,13,'#ffffff');
  ctx.restore();

}
function hitAt(px,py) {
  const d=canvas.getBoundingClientRect();const x=(px-d.left)*canvas.width/d.width,y=(py-d.top)*canvas.height/d.height;
  let closest=null,best=46;
  for(const place of PLACES){const p=iso(...place.position);const distance=Math.hypot(x-p.x,(y-(p.y-35))*1.2);if(distance<best){closest={type:'place',id:place.id};best=distance;}}
  for(const a of world.agents){const pos=activity?.agent===a.id?AGENTS.find(info=>info.id===a.id).work:null;const p=pos?iso(pos[0],pos[1]+1):iso(a.x,a.y);const distance=Math.hypot(x-p.x,y-(p.y-27));if(distance<best){closest={type:'agent',id:a.id};best=distance;}}
  return closest;
}
canvas.addEventListener('click',e=>{const hit=hitAt(e.clientX,e.clientY);if(!hit)return;if(hit.type==='agent'){world.selected=hit.id;addLog(world,`Selected ${AGENTS.find(a=>a.id===hit.id).name}.`);}else{const p=PLACES.find(p=>p.id===hit.id);addLog(world,`Opened desk: ${p.name}.`);window.open(projectUrl(p),'_blank','noopener,noreferrer');}persist();renderUI();if(hit.type==='agent'&&innerWidth<900)$('#crew-directory').scrollIntoView();});
canvas.addEventListener('pointermove',e=>{const hit=hitAt(e.clientX,e.clientY);canvas.style.cursor=hit?'pointer':'crosshair';canvas.title=hit?(hit.type==='place'?placeName(PLACES.find(p=>p.id===hit.id)):AGENTS.find(a=>a.id===hit.id).name):tr('Explore the office','Jelajahi studio');});


const list=$('#agent-list'),select=$('#task');
for(const task of TASKS) select.add(new Option(visit(task),task.id));
const setText=(el,value)=>{if(el.textContent!==value)el.textContent=value};
const buttons=AGENTS.map((info,i)=>{
  const button=document.createElement('button');
  button.type='button';
  button.dataset.agent=info.id;
  button.title=role(info);
  button.innerHTML='<canvas aria-hidden="true" width="42" height="52"></canvas><strong></strong>';
  const avatar=button.firstChild;
  avatar.style.background=info.color;
  // Use the same sprite as the room.
  const original=ctx;
  ctx=avatar.getContext('2d');
  ctx.translate(21-origin.x,49-origin.y);
  person(0,0,info.color,i,false,'stand');
  ctx=original;
  button.lastChild.textContent=info.name;
  button.onclick=()=>{world.selected=info.id;persist();renderUI()};
  list.append(button);
  return button;
});
let lastLog='';
function renderUI(){
  setText($('#clock'),tr('Day ','Hari ')+String(world.day).padStart(2,'0')+' · '+formatTime(world.minute));
  setText($('#mood'),world.speed?period(scheduleLabel(world.minute)):tr('Paused','Dijeda'));
  setText($('#coin'),'◈ '+world.coins+tr(' coins',' koin'));
  world.agents.forEach((a,i)=>{
    const btn=buttons[i];
    btn.setAttribute('aria-pressed',String(a.id===world.selected));
    btn.classList.toggle('active',Boolean(a.task||activity?.agent===a.id));
    btn.setAttribute('aria-label',AGENTS[i].name+', '+role(AGENTS[i])+(a.task?tr(', visiting a desk',', sedang berkunjung'):''));
  });
  const state=world.agents.find(a=>a.id===world.selected);
  const info=AGENTS.find(a=>a.id===state.id);
  setText($('#agent-title'),info.name);
  setText($('#agent-role'),role(info));
  setText($('#energy'),state.energy+'%');
  $('#energy-fill').style.width=state.energy+'%';
  const task=TASKS.find(t=>t.id===state.task);
  if(task)select.value=task.id;
  select.disabled=!!task;
  $('#assign').disabled=!!task||state.energy<15;
  setText($('#task-status'),(world.speed?'':tr('Paused. Choose 1× or 3× to resume. ','Pilih 1× atau 3× untuk melanjutkan. '))+
    (task?visit(task)+' · '+state.progress+'%':state.energy<15?tr('Resting until energy reaches 15%.','Beristirahat hingga energi mencapai 15%.'):info.name+tr(' is ready for a visit.',' siap berkunjung.')));
  const log=JSON.stringify(world.log);
  if(log!==lastLog){
    lastLog=log;
    $('#log').replaceChildren(...world.log.slice(0,6).map(line=>{
      const li=document.createElement('li');li.textContent=logText(line,TASKS,PLACES);return li;
    }));
  }
  for(const b of document.querySelectorAll('[data-speed]'))b.setAttribute('aria-pressed',String(Number(b.dataset.speed)===world.speed));
  floor();
}
$('#assign').onclick=()=>{assignTask(world,world.selected,select.value);persist();renderUI()};
for(const b of document.querySelectorAll('[data-speed]')) b.onclick=()=>{
  world.speed=Number(b.dataset.speed);persist();renderUI();
};
$('#download').onclick=()=>{
  const url=URL.createObjectURL(new Blob([exportWorld(world)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='little-world-state.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
const backup=$('#backup');
$('#restore').onclick=()=>backup.click();
backup.onchange=async()=>{
  const file=backup.files[0];backup.value='';
  if(!file)return;
  try{
    if(file.size>65536)throw Error();
    const data=restoreWorld(await file.text());
    if(!confirm(tr('Load day '+data.day+' and replace current progress? Reports will stay unchanged.','Ganti progres saat ini dengan hari ke-'+data.day+'? Laporan tetap tersimpan.')))return;
    world=data;
    $('#storage').textContent=tr('Loaded ','Berhasil memuat ')+file.name+'.';
    persist();renderUI();
  }catch{$('#storage').textContent=tr('Cannot load this backup. Choose a Little World JSON file up to 64 KB.','Cadangan tidak dapat dimuat. Pilih berkas JSON Little World hingga 64 KB.')}
};
$('#reset').onclick=()=>{
  if(!confirm(tr('Reset your visits and coins? Reports will stay unchanged.','Hapus riwayat kunjungan dan koin? Laporan tetap tersimpan.')))return;
  world=freshState();select.selectedIndex=0;$('#storage').textContent=tr('Simulation reset.','Simulasi dimulai ulang.');persist();renderUI();
};
function drawCards(){
$('#project-grid').replaceChildren();
for(const p of PLACES){
  const card=document.createElement('a');
  card.href=projectUrl(p);card.target='_blank';card.rel='noopener noreferrer';
  card.innerHTML='<b aria-hidden="true" style="background:'+p.color+'">'+symbols[p.id]+'</b><div><h3>'+placeName(p)+' ↗</h3><p>'+subtitle(p)+'</p></div>';
  $('#project-grid').append(card);
}
}
drawCards();
document.addEventListener('languagechange',()=>{
 TASKS.forEach((t,i)=>select.options[i].textContent=visit(t));
 buttons.forEach((b,i)=>b.title=role(AGENTS[i]));
 lastLog='';
 $('#storage').textContent='';
 drawCards();
 renderUI();
});
renderUI();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const map=$('#map'),zoom=$('#zoom');
const compact=matchMedia('(max-width:700px)');
function updateZoomLabel(){
 zoom.textContent=map.classList.contains('enlarged')?tr('Show full office','Tampilkan seluruh studio'):tr('Enlarge office','Perbesar studio');
}
updateZoomLabel();
document.addEventListener('languagechange',updateZoomLabel);
function zoomOffice(enabled){
 map.classList.toggle('enlarged',enabled);
 zoom.setAttribute('aria-expanded',String(enabled));
 updateZoomLabel();
 $('#pan-note').hidden=!enabled;
 if(enabled){
  const a=world.agents.find(agent=>agent.id===world.selected);
  const point=iso(a.x,a.y);
  map.scrollLeft=point.x*canvas.clientWidth/canvas.width-map.clientWidth/2;
  map.scrollTop=point.y*canvas.clientHeight/canvas.height-map.clientHeight/2-30;
 }
 floor();
}
zoom.onclick=()=>zoomOffice(!map.classList.contains('enlarged'));
compact.addEventListener('change',()=>zoomOffice(false));
window.addEventListener('resize',floor);
let cycles=0,lastActivity=null;
setInterval(()=>{
  if(document.hidden)return;
  if(world.speed){
    tick(world,1);
    if(++cycles%5===0||world.log[0]!==$('#log li')?.textContent)persist();
  }
  if(!reduced.matches&&world.speed)frame+=5;
  if(world.speed||activity||lastActivity!==activity)renderUI();
  lastActivity=activity;
},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()});
window.addEventListener('pagehide',persist);

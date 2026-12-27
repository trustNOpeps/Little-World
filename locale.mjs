const root=document.documentElement;
const language=document.querySelector('#language');
const theme=document.querySelector('#theme');
const systemDark=matchMedia('(prefers-color-scheme: dark)');
function preference(key,fallback){
 try{return localStorage.getItem('little-world.'+key)||fallback}catch{return fallback}
}
function storeSetting(key,value){
 try{localStorage.setItem('little-world.'+key,value)}catch{/* Keep the selection in this tab. */}
}
export const tr=(en,id)=>root.lang==='id'?id:en;
const labels=[];
for(const [selector,field,attribute] of [
 ['[data-id]','id',null],['[data-label]','label','aria-label'],['[data-placeholder]','placeholder','placeholder']
]){
 for(const node of document.querySelectorAll(selector)){
  const original=attribute?node.getAttribute(attribute):node.textContent;
  labels.push(()=>{
   const value=tr(original,node.dataset[field]);
   if(attribute)node.setAttribute(attribute,value);
   else node.textContent=value;
  });
 }
}
function applyLanguage(){
 root.lang=language.value;
 document.title=tr('Little World · Interactive pixel office by haammkaki','Little World · Studio piksel interaktif karya haammkaki');
 for(const apply of labels)apply();
 theme.title=theme.getAttribute('aria-label');
}
language.value=preference('language',navigator.language.toLowerCase().startsWith('id')?'id':'en')==='id'?'id':'en';
applyLanguage();
language.onchange=()=>{
 storeSetting('language',language.value);
 applyLanguage();
 document.dispatchEvent(new Event('languagechange'));
};
function applyTheme(){
 const dark=preference('theme',systemDark.matches?'dark':'light')==='dark';
 setTheme(dark);
}
function setTheme(dark){
 root.dataset.theme=dark?'dark':'light';
 theme.setAttribute('aria-pressed',String(dark));
 document.dispatchEvent(new Event('themechange'));
 document.querySelector('meta[name=theme-color]').content=dark?'#161722':'#f1f2f7';
}
applyTheme();
systemDark.addEventListener('change',applyTheme);
theme.onclick=()=>{
 const dark=root.dataset.theme!=='dark';
 setTheme(dark);
 storeSetting('theme',root.dataset.theme);
};

const roles={
 nova:'Periset produk',byte:'Asisten teknik',miso:'Penulis kreatif',luna:'Penyunting buku',rio:'Koordinator busana',sage:'Perencana produksi',kai:'Asisten riset',cleo:'Penyunting konten',remy:'Pemeriksa mutu'
};
const desks={
 books:['Penerbitan','Berpikir di Era AI · Cuplikan buku'],
 fashion:['AFTER WANTING','Koleksi busana'],
 studio:['Studio kreatif','Pixel Pad'],lab:['Laboratorium teknik','Tensile Desk'],
 market:['Pengembangan produk','Request Desk'],gallery:['Studi kasus','Kumpulan konsep proyek']
};
const englishVisits={editorial:'Publishing',collection:'Apparel',explore:'Creative studio',measure:'Engineering lab',organize:'Product workshop',research:'Case studies'};
const visits={editorial:'Meja penerbitan',collection:'Meja busana',explore:'Studio kreatif',measure:'Laboratorium teknik',organize:'Pengembangan produk',research:'Studi kasus'};
const periods={'Resting at home':'Waktu istirahat','Morning studio shift':'Sesi pagi','Lunch break':'Istirahat siang','Afternoon projects':'Sesi siang','Free time':'Waktu luang'};
export const role=a=>tr(a.role,roles[a.id]);
export const placeName=p=>tr(p.name,desks[p.id][0]);
export const subtitle=p=>tr(p.subtitle,desks[p.id][1]);
export const visit=t=>tr(englishVisits[t.id],visits[t.id]);
export const period=value=>tr(value,periods[value]||value);
export function logText(line,tasks,places){
 if(line==='Welcome to Little World. Every agent here is a scripted simulation.')return tr('Studio opened.','Studio dibuka.');
 for(const task of tasks){
  const start=' accepted: '+task.title+'.';
  const end=' finished '+task.title+' (+'+task.points+' fictional coins).';
  if(line.endsWith(start))return line.slice(0,-start.length)+tr(' is heading to ',' menuju ')+visit(task);
  if(line.endsWith(end))return line.slice(0,-end.length)+tr(' visited ',' selesai berkunjung ke ')+visit(task)+' (+'+task.points+tr(' coins)',' koin)');
 }
 if(line.startsWith('Selected '))return tr(line,line.slice(9,-1)+' dipilih.');
 for(const p of places)if(line==='Opened desk: '+p.name+'.')return tr(line,'Membuka '+placeName(p)+'.');
 return line;
}
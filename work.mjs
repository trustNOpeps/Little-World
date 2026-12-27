import {instantReport} from './reports.mjs';
const form=document.querySelector('#job-form'),brief=form.elements.brief,mode=form.elements.mode;
const status=document.querySelector('#job-status'),output=document.querySelector('#job-output');
const run=form.querySelector('[type=submit]'),stop=document.querySelector('#stop-job'),download=document.querySelector('#save-job');
const note=document.querySelector('#engine-note'),key='little-world.work.v1';
const names={nova:'Nova',byte:'Byte',miso:'Miso'};
export let activity=null;
let worker=null,notes='',busy=false,watchdog,deadline,reportBrief='';
function showMode(){
 document.querySelector('#brief-label').textContent=mode.value==='budget'?'Budget items':'Your brief';
 const ai=mode.value==='ai',budget=mode.value==='budget';
 note.textContent=ai?'Experimental AI from jsDelivr and Hugging Face. Avoid sensitive input, first use may download about 786 MB. Requires a capable device and network access. Stops after 45 seconds without progress or 4 minutes overall. Instant modes remain available.':budget?'One item per line: name | quantity | unit price in whole rupiah, without separators.':'Editable templates run on this device. No AI download.';
 brief.placeholder=budget?'Kaos sampel | 3 | 95000\nPackaging | 3 | 12000':'Describe the project, audience, required output and constraints. Untuk hasil AI bebas, pilih Local AI.';
 run.textContent=ai?'Start local AI':budget?'Calculate budget':'Create report';
}
mode.onchange=()=>{clearError();showMode();save()};

const undo=document.querySelector('#undo'),storage=document.querySelector('#work-storage');
let previous=null;
function save(){
 try{
  localStorage.setItem(key,JSON.stringify({brief:brief.value,mode:mode.value,notes,reportBrief,previous}));
  storage.textContent='';
 }catch{storage.textContent='Could not save locally. Download your report before leaving.'}
}
function sync(){
 output.value=notes;
 output.readOnly=busy||!reportBrief;
 download.disabled=!notes.trim();
 undo.disabled=busy||!previous;
 stop.hidden=!busy;
}
function remember(){
 if(notes.trim())previous={notes,reportBrief};
}
undo.onclick=()=>{
 const old=previous;
 previous=notes.trim()?{notes,reportBrief}:null;
 notes=old.notes;reportBrief=old.reportBrief;
 sync();save();status.textContent='Previous report restored. Your input is unchanged.';
};
output.oninput=()=>{notes=output.value;download.disabled=!notes.trim();save()};
const errorText=document.querySelector('#input-error');
function clearError(){
 brief.setCustomValidity('');
 brief.removeAttribute('aria-invalid');
 errorText.textContent='';
}
function revealReport(){
 output.focus({preventScroll:true});
 output.setSelectionRange(0,0);
 if(matchMedia('(max-width:700px)').matches)output.scrollIntoView({block:'center'});
}
brief.oninput=()=>{clearError();save()};
function finish(message){clearTimeout(watchdog);clearTimeout(deadline);worker?.terminate();worker=null;busy=false;activity=null;mode.disabled=false;run.disabled=false;stop.disabled=true;brief.readOnly=false;status.textContent=message;sync();save();}
function armWatchdog(){clearTimeout(watchdog);watchdog=setTimeout(()=>finish('No progress for 45 seconds. Local AI stopped. Try an instant report or retry on a stronger device. Existing report retained.'),45000);}
try{
 const old=JSON.parse(localStorage.getItem(key));
 const valid=r=>typeof r?.notes==='string'&&typeof r.reportBrief==='string';
 if(old){
  brief.value=typeof old.brief==='string'?old.brief.slice(0,1800):'';
  notes=typeof old.notes==='string'?old.notes:'';
  reportBrief=typeof old.reportBrief==='string'?old.reportBrief:brief.value;
  if(valid(old.previous))previous=old.previous;
  mode.value=['brief','captions','budget','ai'].includes(old.mode)?old.mode:'brief';
  if(notes)status.textContent='Restored your last report.';
 }
}catch{storage.textContent='Saved work could not be read.'}
sync();
showMode();
form.addEventListener('submit',event=>{
 event.preventDefault();if(busy)return;
 if(!brief.value.trim()){
  brief.setCustomValidity('Enter a brief or budget item.');brief.reportValidity();return;
 }
 if(mode.value!=='ai'){
  try{const result=instantReport(mode.value,brief.value);remember();notes=result;reportBrief=brief.value;finish('Complete. Report ready to read and download.');revealReport();}
  catch(error){
   errorText.textContent=error.message;
   brief.setAttribute('aria-invalid','true');
   brief.focus();
   status.textContent=notes?'Previous report retained.':'Check the input.';
  }
  return;
 }
 if(!window.Worker){finish('This browser does not support local AI workers. Choose an instant report.');return;}
 busy=true;sync();mode.disabled=true;run.disabled=true;stop.disabled=false;brief.readOnly=true;
 activity={agent:'nova',stage:'loading'};status.textContent='Loading local AI. Your previous report remains available until new output arrives.';
 let newNotes='';
 try{
  worker=new Worker(new URL('./work-worker.mjs',import.meta.url),{type:'module'});
  armWatchdog();deadline=setTimeout(()=>finish('Four-minute limit reached. Local AI stopped; completed output is available below. Use an instant mode for immediate results.'),240000);
  const current=worker;
  worker.onerror=()=>current===worker&&finish('Local AI could not run. The model host, memory or browser may be unavailable. Choose an instant report; existing output is retained.');
  worker.onmessage=({data:e})=>{
   if(current!==worker)return;
   if(e.stage==='done'){finish(newNotes?'Complete. AI draft ready; review before use.':'Model returned no text. Try an instant report.');return;}
   if(e.stage==='error'){finish('Local AI stopped: the model could not complete this draft. Try an instant report.');return;}
   armWatchdog();activity={agent:e.agent,stage:e.stage};
   if(e.stage==='result'){if(!newNotes)remember();newNotes+='## '+(names[e.agent]||'Crew')+' · '+e.title+'\n\n'+e.output+'\n\n';notes=newNotes;reportBrief=brief.value;sync();save();status.textContent='Draft section received. You can download completed sections now.';}
   else status.textContent=e.stage==='loading'?'Loading local model: '+(e.detail||'connecting to model files'):(names[e.agent]||'Crew')+' is drafting. You can stop at any time.';
  };
  worker.postMessage({brief:brief.value.trim()});
 }catch(error){finish('Could not start Local AI: '+error.message);}
});
stop.onclick=()=>finish('Stopped. Existing or completed report remains available.');
download.onclick=()=>{
 if(!notes)return;
 const file=new Blob([notes],{type:'text/markdown;charset=utf-8'});
 const url=URL.createObjectURL(file),link=document.createElement('a');link.href=url;link.download='office-report.md';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 status.textContent='Report download requested. Check your browser downloads.';
};
document.querySelector('#clear-work').onclick=()=>{
 if(!confirm('Stop any draft and clear both reports and your input from this browser?'))return;
 brief.value='';clearError();notes='';reportBrief='';previous=null;mode.value='brief';
 showMode();finish('Work cleared from this view.');
 try{localStorage.removeItem(key);storage.textContent=''}catch{storage.textContent='Cannot confirm removal from browser storage.'}
};

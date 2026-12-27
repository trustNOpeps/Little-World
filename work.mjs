import {tr} from './locale.mjs';
import {instantReport} from './reports.mjs';
const form=document.querySelector('#job-form'),brief=form.elements.brief,mode=form.elements.mode;
const status=document.querySelector('#job-status'),output=document.querySelector('#job-output');
const run=form.querySelector('[type=submit]'),stop=document.querySelector('#stop-job'),download=document.querySelector('#save-job');
const note=document.querySelector('#engine-note'),key='little-world.work.v1';
const names={nova:'Nova',byte:'Byte',miso:'Miso'};
export let activity=null;
let worker=null,notes='',busy=false,watchdog,deadline,reportBrief='';
function showMode(){
 const ai=mode.value==='ai',budget=mode.value==='budget',captions=mode.value==='captions';
 document.querySelector('#brief-label').textContent=budget?tr('Budget items','Rincian biaya'):captions?tr('What are you sharing?','Apa yang ingin Anda bagikan?'):tr('Project details','Rincian proyek');
 note.textContent=ai
  ?tr('The first run downloads about 786 MB from jsDelivr and Hugging Face. Avoid confidential details. Processing stops after 45 seconds without progress or 4 minutes in total.','Saat pertama digunakan, model mengunduh sekitar 786 MB dari jsDelivr dan Hugging Face. Hindari data rahasia. Proses berhenti setelah 45 detik tanpa kemajuan atau maksimal 4 menit.')
  :budget?tr('Enter one item per line. Separate the name, quantity and unit price with |. Use whole rupiah without punctuation.','Tulis satu barang per baris. Pisahkan nama, jumlah, dan harga satuan dengan tanda |. Tulis nilai rupiah tanpa titik atau koma.')
  :captions?tr('Use the first line for your topic or product name. You’ll get three caption ideas.','Tulis topik atau nama produk di baris pertama untuk mendapatkan tiga ide teks unggahan.')
  :tr('Describe the goal, audience and due date. We’ll add a checklist you can edit.','Tuliskan tujuan, sasaran, dan tenggat proyek. Anda bisa menyesuaikan daftar tugas yang dihasilkan.');
 brief.placeholder=budget?tr('Samples | 3 | 95000\nPackaging | 3 | 12000','Sampel | 3 | 95000\nKemasan | 3 | 12000')
  :captions?tr('Summer collection','Koleksi musim panas'):tr('Example: Prepare a book preview for students by Friday.','Contoh: Siapkan cuplikan buku untuk mahasiswa sebelum Jumat.');
 run.textContent=ai?tr('Start local AI','Jalankan AI lokal'):budget?tr('Calculate budget','Hitung anggaran'):tr('Create report','Buat laporan');
}
document.addEventListener('languagechange',()=>{
 showMode();
 if(busy)status.textContent=tr('Preparing the draft…','Menyiapkan draf…');
 if(brief.hasAttribute('aria-invalid'))validateAgain();
 if(!busy)status.textContent=notes?tr('Report available.','Laporan tersedia.'):'';
});
function validateAgain(){
 if(!brief.value.trim()){showEmpty();return}
 try{instantReport(mode.value,brief.value,document.documentElement.lang)}catch(error){errorText.textContent=error.message}
}
function showEmpty(){
 const message=mode.value==='budget'?tr('Enter at least one item.','Masukkan setidaknya satu barang.'):tr('Add a few details first.','Isi rincian terlebih dahulu.');
 brief.setCustomValidity(message);
 brief.setAttribute('aria-invalid','true');
 errorText.textContent=message;
}
mode.onchange=()=>{clearError();showMode();save()};

const undo=document.querySelector('#undo'),storage=document.querySelector('#work-storage');
let previous=null;
function save(){
 try{
  localStorage.setItem(key,JSON.stringify({brief:brief.value,mode:mode.value,notes,reportBrief,previous}));
  storage.textContent='';
 }catch{storage.textContent=tr('Could not save locally. Download your report before leaving.','Penyimpanan gagal. Unduh laporan sebelum menutup halaman.')}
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
 sync();save();status.textContent=tr('Previous report restored. Your input is unchanged.','Laporan sebelumnya dipulihkan. Isian Anda tetap sama.');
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
function armWatchdog(){clearTimeout(watchdog);watchdog=setTimeout(()=>finish(tr('No progress for 45 seconds. Local AI stopped. Try an instant report or retry on a stronger device. Existing report retained.','AI lokal berhenti setelah 45 detik tanpa kemajuan. Laporan tetap tersedia. Coba gunakan templat.')),45000);}
try{
 const old=JSON.parse(localStorage.getItem(key));
 const valid=r=>typeof r?.notes==='string'&&typeof r.reportBrief==='string';
 if(old){
  brief.value=typeof old.brief==='string'?old.brief.slice(0,1800):'';
  notes=typeof old.notes==='string'?old.notes:'';
  reportBrief=typeof old.reportBrief==='string'?old.reportBrief:brief.value;
  if(valid(old.previous))previous=old.previous;
  mode.value=['brief','captions','budget','ai'].includes(old.mode)?old.mode:'brief';
  if(notes)status.textContent=tr('Restored your last report.','Laporan terakhir dipulihkan.');
 }
}catch{storage.textContent=tr('Saved work could not be read.','Draf tersimpan tidak dapat dibaca.')}
sync();
showMode();
form.addEventListener('submit',event=>{
 event.preventDefault();if(busy)return;
 if(!brief.value.trim()){
  showEmpty();brief.focus();return;
 }
 if(mode.value!=='ai'){
  try{const result=instantReport(mode.value,brief.value,document.documentElement.lang);remember();notes=result;reportBrief=brief.value;finish(tr('Your report is ready to edit or download.','Laporan siap disunting atau diunduh.'));revealReport();}
  catch(error){
   errorText.textContent=error.message;
   brief.setAttribute('aria-invalid','true');
   brief.focus();
   status.textContent=notes?tr('Previous report retained.','Laporan sebelumnya tetap tersedia.'):tr('Check the input.','Periksa kembali isian Anda.');
  }
  return;
 }
 if(!window.Worker){finish(tr('This browser does not support local AI workers. Choose an instant report.','Peramban ini tidak mendukung AI lokal. Pilih jenis laporan lain.'));return;}
 busy=true;sync();mode.disabled=true;run.disabled=true;stop.disabled=false;brief.readOnly=true;
 activity={agent:'nova',stage:'loading'};status.textContent=tr('Loading local AI. Your previous report remains available until new output arrives.','Menyiapkan AI lokal. Laporan sebelumnya masih tersedia.');
 let newNotes='';
 try{
  worker=new Worker(new URL('./work-worker.mjs',import.meta.url),{type:'module'});
  armWatchdog();deadline=setTimeout(()=>finish(tr('The four-minute limit was reached. You can still download completed sections.','Batas empat menit tercapai. Bagian yang sudah selesai tetap tersedia.')),240000);
  const current=worker;
  worker.onerror=()=>current===worker&&finish(tr('Local AI could not run. Check your connection or choose a template. Your report is still available.','AI lokal gagal dimuat. Periksa koneksi dan memori perangkat atau gunakan templat. Laporan tetap tersedia.'));
  worker.onmessage=({data:e})=>{
   if(current!==worker)return;
   if(e.stage==='done'){finish(newNotes?tr('Review the draft before using it.','Draf AI sudah siap. Periksa isinya sebelum digunakan.'):tr('Model returned no text. Try an instant report.','Model tidak menghasilkan teks. Coba gunakan templat.'));return;}
   if(e.stage==='error'){finish(tr('Local AI stopped: the model could not complete this draft. Try an instant report.','AI lokal berhenti sebelum draf selesai. Coba gunakan templat.'));return;}
   armWatchdog();activity={agent:e.agent,stage:e.stage};
   if(e.stage==='result'){if(!newNotes)remember();newNotes+='## '+(names[e.agent]||'Crew')+' · '+tr(e.title,({nova:'Lingkup',byte:'Rencana kerja',miso:'Draf'})[e.agent])+'\n\n'+e.output+'\n\n';notes=newNotes;reportBrief=brief.value;sync();save();status.textContent=tr('Draft section received. You can download completed sections now.','Bagian yang sudah selesai bisa diunduh sekarang.');}
   else status.textContent=e.stage==='loading'?tr('Loading the model…','Memuat model…')+(e.detail?' '+e.detail:''):(names[e.agent]||'Crew')+tr(' is writing. You can stop at any time.',' sedang menulis. Anda bisa menghentikan proses kapan saja.');
  };
  worker.postMessage({brief:brief.value.trim()});
 }catch(error){finish(tr('Local AI could not run. Choose a template.','AI lokal tidak dapat dijalankan. Gunakan templat.'));}
});
stop.onclick=()=>finish(tr('Stopped. Existing or completed report remains available.','Proses dihentikan. Laporan tetap tersedia.'));
download.onclick=()=>{
 if(!notes)return;
 const file=new Blob([notes],{type:'text/markdown;charset=utf-8'});
 const url=URL.createObjectURL(file),link=document.createElement('a');link.href=url;link.download='office-report.md';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 status.textContent=tr('Check your downloads for office-report.md.','Periksa laporan di daftar unduhan peramban.');
};
document.querySelector('#clear-work').onclick=()=>{
 if(!confirm(tr('Stop any draft and clear both reports and your input from this browser?','Hentikan proses dan hapus draf serta kedua laporan dari peramban ini?')))return;
 brief.value='';clearError();notes='';reportBrief='';previous=null;mode.value='brief';
 showMode();finish(tr('Work cleared from this view.','Draf dan laporan dihapus.'));
 try{localStorage.removeItem(key);storage.textContent=''}catch{storage.textContent=tr('Cannot confirm removal from browser storage.','Penghapusan dari penyimpanan peramban belum dapat dipastikan.')}
};

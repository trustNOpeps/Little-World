'use strict';
const HQ = (() => {
  let language='id';
  const setLanguage=lang=>{language=lang==='en'?'en':'id'};
  const tr=(id,en)=>language==='en'?en:id;
  const locale=()=>tr('id-ID','en-US');
  const fmt=n=>n.toLocaleString(locale());
  const profiles = [
    ['Nova','#b6a2ff',
      ['Koordinator','Pecah tujuan menjadi tugas, tentukan pemilik dan urutan kerja.','Rencana kerja','Tetapkan hasil dan batas lingkup|Urutkan dependensi|Tetapkan kriteria penerimaan'],
      ['Coordinator','Break a goal into tasks, assign owners and put the work in order.','Work plan','Define the outcome and scope|List dependencies in order|Set acceptance criteria']],
    ['Atlas','#6ddedb',
      ['Peneliti','Pisahkan fakta, hipotesis, dan pertanyaan yang belum terjawab.','Matriks riset','Rumuskan klaim yang bisa diuji|Catat sumber primer, tanggal dan kutipan|Cari bukti pembanding dan batasnya'],
      ['Researcher','Separate facts, hypotheses and unanswered questions.','Research matrix','State a testable claim|Record primary sources, dates and quotes|Compare the evidence and note its limits']],
    ['Forge','#f5a874',
      ['Pengembang','Rancang perubahan kode kecil yang dapat diuji dan dibatalkan.','Rencana implementasi','Reproduksi masalah dan catat kondisi awal|Identifikasi modul dan perubahan minimal|Uji regresi dan dokumentasikan cara mengembalikan perubahan'],
      ['Developer','Plan small, testable code changes that you can reverse.','Implementation plan','Reproduce the issue and record the baseline|Identify affected modules and the smallest change|Run regression tests and document the rollback']],
    ['Newton','#89b6ff',
      ['Insinyur','Periksa model fisik, satuan SI dan kondisi batas.','Validasi teknik','Catat input, satuan dan toleransi|Turunkan persamaan dan cek dimensi|Uji kasus batas dan faktor keamanan'],
      ['Engineer','Check physical models, SI units and boundary conditions.','Engineering validation','Record inputs, units and tolerances|Derive the equations and check dimensions|Test boundary cases and safety factors']],
    ['Muse','#f39bc4',
      ['Desainer','Susun hierarki visual dan interaksi yang mudah digunakan.','Audit antarmuka','Tentukan aksi utama|Periksa kontras, fokus dan ukuran sentuh|Uji layar kecil, kosong dan gagal'],
      ['Designer','Organize the visual hierarchy and simplify interactions.','Interface audit','Identify the primary action|Check contrast, focus and touch target sizes|Test small screens, empty states and errors']],
    ['Mercury','#ffe08b',
      ['Pemasaran','Ubah manfaat produk menjadi eksperimen pemasaran terukur.','Eksperimen pasar','Pilih segmen dan masalah spesifik|Susun penawaran serta ajakan bertindak|Tentukan kanal, metrik dan batas biaya'],
      ['Marketer','Turn product benefits into measurable marketing experiments.','Market experiment','Choose a specific audience and problem|Write the offer and call to action|Pick a channel, metrics and spending limit']],
    ['Ledger','#83e2b8',
      ['Analis keuangan','Hitung anggaran dalam rupiah dan periksa asumsi biaya.','Anggaran','Masukkan setiap biaya sebagai nama / jumlah / harga satuan|Periksa pembulatan dan pajak|Uji skenario biaya naik 10%'],
      ['Financial analyst','Calculate a budget in Indonesian rupiah and check cost assumptions.','Budget','List each item, quantity and unit price|Check rounding and taxes|Test a 10% cost increase']],
    ['Scholar','#bca5f7',
      ['Mentor belajar','Susun latihan bertahap untuk target belajar yang jelas.','Rencana belajar','Ukur kemampuan awal|Pilih latihan dan durasi|Jadwalkan evaluasi dengan kriteria terukur'],
      ['Study coach','Plan progressive exercises for a specific learning goal.','Study plan','Assess current skills|Choose exercises and practice time|Schedule a review with measurable criteria']],
    ['Sentinel','#ff969a',
      ['Peninjau','Uji hasil secara independen dan catat risiko yang tersisa.','Tinjauan hasil','Bandingkan hasil dengan tujuan|Cari bukti yang hilang dan risiko|Beri keputusan dengan alasan dan perbaikan'],
      ['Reviewer','Check the result independently and record remaining risks.','Results review','Compare the result with the goal|Identify missing evidence and risks|Explain the decision and recommend fixes']]
  ];
  const people=profiles.map(([name,color,id,en])=>({
    id:name.toLowerCase(),name,color,
    get role(){return tr(id,en)[0]},get desc(){return tr(id,en)[1]},
    get skill(){return tr(id,en)[2]},get steps(){return tr(id,en)[3].split('|')}
  }));
  const person=id=>people.find(a=>a.id===id);
  function route(s){
    if(/\|\s*\d+\s*\|/.test(s))return person('ledger');
    const patterns=[/riset|research|sumber|bandingkan|sources?|compare|evidence/i,/kode|\bcode\b|bug|implement|\bapi\b|software|github|develop|programming/i,/mesin|tegangan|beban|mekanik|engineering|mechanic|machine|stress|\bloads?\b/i,/desain|design|layout|\bui\b|\bux\b/i,/marketing|promosi|promotion|kampanye|campaign/i,/anggaran|biaya|budget|cost|expenses?|finance/i,/ielts|belajar|\bgre\b|jerman|german|learn|study/i,/audit|review|tinjau/i];
    return people[patterns.findIndex(p=>p.test(s))+1];
  }
  const money=n=>'Rp'+fmt(n);
  function budget(text){
    let total=0;
    const rows=text.trim().split(/\r?\n/).map((line,i)=>{
      const [label,q,v,...rest]=line.split('|').map(x=>x.trim());
      const sum=Number(q)*Number(v);
      if(!label||rest.length||!/^\d+$/.test(q)||!/^\d+$/.test(v)||+q<1||!Number.isSafeInteger(+q)||!Number.isSafeInteger(total+sum))
        throw Error(tr('Baris '+(i+1)+' harus berupa nama | jumlah | harga rupiah tanpa pemisah ribuan.','Row '+(i+1)+' must use item | quantity | price in whole rupiah without thousands separators.'));
      total+=sum;return label+' · '+fmt(+q)+' × '+money(+v)+' = '+money(sum);
    });
    const increased=BigInt(total)+(BigInt(total)+5n)/10n;
    return rows.join('\n')+'\n\nTotal '+money(total)+'\n'+tr('Jika biaya naik 10%','With a 10% cost increase')+' · '+money(increased);
  }
  function context(p,t){
    if(!t.dep)return '';
    const d=p.tasks.find(k=>k.id===t.dep);
    if(!d||d.state!=='done')throw Error(tr('Setujui hasil tugas sebelumnya terlebih dahulu.','Approve the previous task first.'));
    return d.output;
  }
  function prompt(p,t){
    const a=person(t.agent),prev=context(p,t);
    return [a.name+' · '+a.role,p.name,t.brief,p.memory,prev,t.format,t.check].filter(Boolean).join('\n\n');
  }
  function local(p,t){
    const a=person(t.agent),prev=context(p,t);
    if(a.id==='ledger'&&t.brief.includes('|'))return budget(t.brief);
    const items=a.id==='nova'?t.brief.split(/\n|;/).filter(x=>x.trim()).map((x,i)=>(i+1)+'. '+route(x).name+' - '+x.trim()).join('\n'):'';
    return [a.skill+' · '+tr('Draf lokal','Local draft'),t.brief,
      items&&tr('Pembagian kerja yang disarankan','Suggested assignments')+'\n'+items,
      p.memory&&tr('Catatan proyek','Project notes')+'\n'+p.memory,
      prev&&tr('Hasil sebelumnya','Previous result')+'\n'+prev,
      a.steps.map(x=>'- [ ] '+x).join('\n'),
      tr('Kriteria penerimaan','Acceptance criteria')+'\n'+(t.check||tr('Hasil dapat diulang dan bukti dilampirkan.','The result is reproducible and includes supporting evidence.')),
      t.format&&tr('Format yang diminta','Requested format')+'\n'+t.format].filter(Boolean).join('\n\n');
  }
  function status(p,id){
    return ['running','review','queued','done'].find(s=>p.tasks.some(t=>t.agent===id&&t.state===s))||'idle';
  }
  const validId=id=>typeof id==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id);
  function recover(raw){
    const str=(v,max)=>typeof v==='string'&&v.length<=max;
    const date=v=>str(v,64)&&Number.isFinite(Date.parse(v));
    const invalid=()=>{throw Error(tr('Berkas proyek tidak valid atau terlalu besar.','Invalid or oversized project file.'))};
    let p;
    try{p=JSON.parse(raw)}catch{invalid()}
    if(!p||!str(p.name,60)||!p.name.trim()||!str(p.memory,1800)||!Array.isArray(p.tasks)||!Array.isArray(p.logs))invalid();
    const tasks=new Map();
    for(const t of p.tasks){
      if(!t||!validId(t.id)||tasks.has(t.id)||!person(t.agent)||!str(t.title,90)||!t.title.trim()||!str(t.brief,3000)||!t.brief.trim()||!['queued','running','review','done'].includes(t.state)||!date(t.at))invalid();
      for(const k of ['format','check','output','source','previous','prompt','dep'])if(t[k]!=null&&!str(t[k],200000))invalid();
      if(t.state==='running')t.state='queued';
      if(t.state!=='queued'&&!t.output?.trim())invalid();
      tasks.set(t.id,t);
    }
    for(const t of p.tasks)if(t.dep&&(t.dep===t.id||tasks.get(t.dep)?.state!=='done'))invalid();
    for(const l of p.logs)if(!l||!str(l.text,2000)||!date(l.at)||(l.usage&&![l.usage.input_tokens,l.usage.output_tokens].every(n=>Number.isSafeInteger(n)&&n>=0)))invalid();
    return p;
  }
  function plan(text){
    const lines=text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    if(!lines.length||lines.length>12)throw Error(tr('Masukkan 1–12 pekerjaan, satu per baris.','Enter 1–12 tasks, one per line.'));
    return lines.map(brief=>({agent:route(brief).id,brief,title:brief.slice(0,80),format:'',check:'',dep:''}));
  }
  return {recover,validId,plan,people,person,route,budget,prompt,local,context,status,setLanguage,get language(){return language},tr,locale,fmt};
})();
if(typeof module!=='undefined')module.exports=HQ;

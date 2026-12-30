'use strict';
const HQ = (() => {
  const people = [
    ['Nova','Koordinator','Pecah tujuan menjadi tugas, tentukan pemilik dan urutan kerja.','Rencana kerja','Tetapkan hasil dan batas lingkup|Urutkan dependensi|Tetapkan kriteria penerimaan','#b6a2ff'],
    ['Atlas','Peneliti','Pisahkan fakta, hipotesis, dan pertanyaan yang belum terjawab.','Matriks riset','Rumuskan klaim yang bisa diuji|Catat sumber primer, tanggal dan kutipan|Cari bukti pembanding dan batasnya','#6ddedb'],
    ['Forge','Pengembang','Rancang perubahan kode kecil yang dapat diuji dan dibatalkan.','Rencana implementasi','Reproduksi masalah dan catat baseline|Identifikasi modul dan perubahan minimal|Uji regresi dan dokumentasikan rollback','#f5a874'],
    ['Newton','Insinyur','Periksa model fisik, satuan SI dan kondisi batas.','Validasi teknik','Catat input, satuan dan toleransi|Turunkan persamaan dan cek dimensi|Uji kasus batas dan faktor keamanan','#89b6ff'],
    ['Muse','Desainer','Susun hierarki visual dan interaksi yang mudah digunakan.','Audit antarmuka','Tentukan aksi utama|Periksa kontras, fokus dan ukuran sentuh|Uji layar kecil, kosong dan gagal','#f39bc4'],
    ['Mercury','Pemasaran','Ubah manfaat produk menjadi eksperimen pemasaran terukur.','Eksperimen pasar','Pilih segmen dan masalah spesifik|Susun penawaran serta ajakan bertindak|Tentukan kanal, metrik dan batas biaya','#ffe08b'],
    ['Ledger','Analis keuangan','Hitung anggaran dalam rupiah dan periksa asumsi biaya.','Anggaran','Masukkan setiap biaya sebagai nama | jumlah | harga satuan|Periksa pembulatan dan pajak|Uji skenario biaya naik 10%','#83e2b8'],
    ['Scholar','Mentor belajar','Susun latihan bertahap untuk target belajar yang jelas.','Rencana belajar','Ukur kemampuan awal|Pilih latihan dan durasi|Jadwalkan evaluasi dengan kriteria terukur','#bca5f7'],
    ['Sentinel','Peninjau','Uji hasil secara independen dan catat risiko yang tersisa.','Tinjauan hasil','Bandingkan hasil dengan tujuan|Cari bukti yang hilang dan risiko|Beri keputusan dengan alasan dan perbaikan','#ff969a']
  ].map(([name,role,desc,skill,steps,color])=>({id:name.toLowerCase(),name,role,desc,skill,steps:steps.replace('nama | jumlah | harga satuan','nama / jumlah / harga satuan').split('|'),color}));
  const person=id=>people.find(a=>a.id===id);
  function route(s){
    if(/\|\s*\d+\s*\|/.test(s))return person('ledger');
    const patterns=[/riset|research|sumber|bandingkan/i,/kode|bug|implement|\bapi\b|software|github/i,/mesin|tegangan|beban|mekanik/i,/desain|design|layout|\bui\b|\bux\b/i,/marketing|promosi|kampanye|campaign/i,/anggaran|biaya|budget|\|\s*\d+\s*\|/i,/ielts|belajar|gre\b|jerman/i,/audit|review|tinjau/i];
    return people[patterns.findIndex(p=>p.test(s))+1];
  }
  const money=n=>'Rp'+n.toLocaleString('id-ID');
  function budget(text){
    let total=0;
    let rows=text.trim().split(/\r?\n/).map((line,i)=>{
      const [label,q,v,...rest]=line.split('|').map(x=>x.trim());
      const sum=Number(q)*Number(v);
      if(!label||rest.length||!/^\d+$/.test(q)||!/^\d+$/.test(v)||+q<1||!Number.isSafeInteger(+q)||!Number.isSafeInteger(total+sum))throw Error('Baris '+(i+1)+' harus berupa nama | jumlah | harga rupiah tanpa pemisah ribuan.');
      total+=sum;return label+' · '+q+' × '+money(+v)+' = '+money(sum);
    });
    return rows.join('\n')+'\n\nTotal '+money(total)+'\nJika biaya naik 10% ≈ '+money(Math.round(total*1.1));
  }
  function context(p,t){
    if(!t.dep)return '';
    const d=p.tasks.find(k=>k.id===t.dep);
    if(!d||d.state!=='done')throw Error('Setujui hasil tugas sebelumnya terlebih dahulu.');
    return d.output;
  }
  function prompt(p,t){
    const a=person(t.agent),prev=context(p,t);
    return [a.name+' · '+a.role,p.name,t.brief,p.memory,prev,t.format,t.check].filter(Boolean).join('\n\n');
  }
  function local(p,t){
    const a=person(t.agent),prev=context(p,t);
    if(a.id==='ledger'&&t.brief.includes('|'))return budget(t.brief);
    const items=a.id==='nova'?t.brief.split(/\n|;/).filter(x=>x.trim()).map((x,i)=>(i+1)+'. '+route(x).name+' — '+x.trim()).join('\n'):'';
    return [a.skill+' · Draf lokal',t.brief,items&&'Pembagian kerja yang disarankan\n'+items,p.memory&&'Catatan proyek\n'+p.memory,prev&&'Hasil sebelumnya\n'+prev,
      a.steps.map(x=>'- [ ] '+x).join('\n'), 'Kriteria penerimaan\n'+(t.check||'Hasil dapat diulang dan bukti dilampirkan.'),t.format&&'Format yang diminta\n'+t.format].filter(Boolean).join('\n\n');
  }
  function status(p,id){
    return ['running','review','queued','done'].find(s=>p.tasks.some(t=>t.agent===id&&t.state===s))||'idle';
  }
  function recover(raw){
    const p=JSON.parse(raw);
    const str=(v,max)=>typeof v==='string'&&v.length<=max;
    const invalid=()=>{throw Error('Berkas proyek tidak valid atau terlalu besar.')};
    if(!p||!str(p.name,60)||!p.name.trim()||!str(p.memory,1800)||!Array.isArray(p.tasks)||!Array.isArray(p.logs))invalid();
    const ids=new Set();
    for(const t of p.tasks){
      if(!t||!str(t.id,50)||!/^[a-f0-9-]{36}$/.test(t.id)||ids.has(t.id)||!person(t.agent)||!str(t.title,90)||!str(t.brief,3000)||!['queued','running','review','done'].includes(t.state)||!Number.isFinite(Date.parse(t.at)))invalid();
      for(const k of ['format','check','output','source','previous','prompt','dep'])if(t[k]!=null&&!str(t[k],200000))invalid();
      if(t.state==='running')t.state='queued';
      if(t.state!=='queued'&&!t.output)invalid();
      ids.add(t.id);
    }
    for(const t of p.tasks)if(t.dep&&!p.tasks.some(x=>x.id===t.dep&&x.state==='done'&&x!==t))invalid();
    for(const l of p.logs)if(!l||!str(l.text,2000)||!Number.isFinite(Date.parse(l.at))||(l.usage&&![l.usage.input_tokens,l.usage.output_tokens].every(n=>Number.isSafeInteger(n)&&n>=0)))invalid();
    return p;
  }
  function plan(text){
    const lines=text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    if(!lines.length||lines.length>12)throw Error('Masukkan 1–12 pekerjaan, satu per baris.');
    return lines.map(brief=>({agent:route(brief).id,brief,title:brief.slice(0,80),format:'',check:'',dep:''}));
  }
  return {recover,plan,people,person,route,budget,prompt,local,context,status};
})();
if(typeof module!=='undefined')module.exports=HQ;

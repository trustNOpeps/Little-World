import {budgetReport} from './budget.mjs';

export function instantReport(mode, brief, language='en'){
 const id=language==='id';
 const input=String(brief??'').trim();
 if(!input)throw Error(id?'Isi rincian terlebih dahulu.':'Enter a brief first.');
 if(input.length>1800)throw Error(id?'Gunakan maksimal 1.800 karakter.':'Keep the brief within 1,800 characters.');
 if(mode==='budget')return budgetReport(input,language);
 if(!['brief','captions'].includes(mode))throw Error(id?'Pilih jenis laporan.':'Choose a report type.');
 const topic=input.split(/\r?\n/)[0].replace(/[.!?]+$/,'')||input;
 const source=id?'Templat yang dapat disunting, tanpa AI.':'Editable template, not AI generation.';
 if(mode==='captions'){
  return id?`# Miso · Tiga ide teks unggahan

1. Cerita
Ada cerita di balik ${topic}. Bagian mana yang ingin Anda dengar lebih dulu?

2. Detail
Mari lihat ${topic} lebih dekat. Detail apa yang pertama kali menarik perhatian Anda?

3. Percakapan
Kalau Anda bisa bertanya satu hal tentang ${topic}, apa yang ingin Anda ketahui?

${source}`:`# Miso · Three caption ideas

1. Story
There’s a story behind ${topic}. Which part would you like to hear first?

2. Detail
Take a closer look at ${topic}. What caught your eye first?

3. Conversation
If you could ask one question about ${topic}, what would it be?

${source}`;
 }
 return id?`# Rencana proyek

${input}

## Sebelum mulai
- [ ] Tentukan siapa yang akan menggunakan hasilnya.
- [ ] Sepakati format, tenggat, dan penanggung jawab.
- [ ] Tentukan cara menilai hasil akhir.

## Pelaksanaan
- [ ] Kumpulkan bahan dan periksa sumbernya.
- [ ] Susun draf pertama untuk ditinjau.
- [ ] Periksa isi, tautan, dan tampilan di perangkat tujuan.
- [ ] Simpan versi akhir dan catat hal yang belum selesai.

${source}`:`# Project plan

${input}

## Before you start
- [ ] Identify who will use the finished work.
- [ ] Agree on a format, a deadline and an owner.
- [ ] Define what a successful result looks like.

## Delivery
- [ ] Gather materials and check sources.
- [ ] Prepare the first draft for review.
- [ ] Check the content, links and layout on the intended device.
- [ ] Save the final version and record any open questions.

${source}`;
}
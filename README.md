# Pixel World

[Explore in English](https://trustnopeps.github.io/trustNOpeps/apps/little-world/?lang=en) · [Buka dalam Bahasa Indonesia](https://trustnopeps.github.io/trustNOpeps/apps/little-world/?lang=id)

An interactive project planner for solo makers. Navigate a small archipelago, assign work, review a budget and hand the result to another role. The map is optional. Tasks and the team directory provide direct access to the same work.

![Pixel World in English](docs/islands.jpg)

## English guide

1. Choose a project or use **+** next to its name to create one. Project settings hold notes, JSON export and import.
2. Select an island or use the arrow keys and Enter. The travelling companion follows your selection. Use the pause button for a still map. Use **Team** to find an island by role.
3. Try **Guide → Try a sample budget → Add to queue → Run → Run locally**. The desk and chair entries total **Rp540,000**. For your own budget, give Ledger one line per item in the format `Item | quantity | unit price`. Use whole rupiah without thousands separators.
4. Edit the draft before approval. Revise its brief if needed. Download Markdown or pass the approved output to a reviewer. **Split tasks** takes up to twelve lines. Check the suggested roles before submitting.
5. Switch language in the header or the open dialog. Your own text and approved outputs stay intact. An explicit language in the link takes priority over your saved choice, then your browser language.

## Panduan Bahasa Indonesia

1. Pilih proyek atau gunakan **+** di samping namanya untuk membuat proyek. Buka pengaturan proyek untuk menulis catatan, mengekspor JSON, atau mengimpor cadangan sebagai salinan.
2. Pilih pulau atau gunakan tombol panah dan Enter. Karakter kecil mengikuti pilihan Anda. Tombol jeda menghentikan animasi. Buka **Tim** untuk memilih peran langsung.
3. Coba **Panduan → Coba contoh anggaran → Masukkan ke antrean → Jalankan → Jalankan lokal**. Total biaya meja dan kursi adalah **Rp540.000**. Untuk data sendiri, pilih Ledger. Tulis satu baris per barang dalam format `Nama | jumlah | harga satuan`. Gunakan rupiah bulat tanpa pemisah ribuan.
4. Sunting hasil, revisi brief jika perlu, lalu setujui. Unduh Markdown atau teruskan hasilnya ke peninjau. **Bagi tugas** menerima hingga 12 baris. Periksa saran peran sebelum membuat antrean.
5. Ganti bahasa di bilah atas atau di dialog yang sedang terbuka. Teks Anda dan hasil yang telah disetujui tetap dipertahankan. Bahasa di URL diprioritaskan, lalu pilihan tersimpan, lalu bahasa browser.

<img src="docs/mobile.jpg" alt="Peta kepulauan pada layar ponsel" width="300">

## Privacy and limitations / Privasi dan batasan

Local templates, keyword assignment and calculations run in your browser. No model, account, server API or analytics is required. Use one tab at a time. Browser storage is unencrypted and specific to this origin and profile. Export a backup before clearing data or switching devices. An offline copy has separate storage. No online sync or external task execution.

Aplikasi memakai templat, kata kunci, dan perhitungan lokal. Gunakan satu tab aktif. Data tersimpan tanpa enkripsi dan terikat pada alamat situs serta profil browser. Jangan masukkan rahasia. Ekspor cadangan sebelum pindah perangkat atau menghapus data. Versi luring memiliki penyimpanan tersendiri. Tidak ada sinkronisasi daring maupun eksekusi tugas eksternal.

## Development

Open index.html directly or serve this directory locally. Use Node 24 to regenerate the standalone page with `node build.mjs`. No runtime packages are needed. The browser tests require Playwright with Chromium. Set PW_EXE for a separate Chromium executable and PW_QUICK=1 for the desktop and phone subset. The layout test writes images and a report to QA_DIR or qa/.

```sh
node --test tests/core.mjs
node tests/e2e.cjs
node tests/audit.cjs
node tests/motion.cjs
node tests/layout.cjs
```

The engine owns local rules and validation. The UI handles project state, dialogs and localization. The scene projects 3D vertices into an orthographic Canvas view, caches the static geometry and redraws moving elements while the page is visible. The previous public URL and local data key are retained. See [release checks and rollback](docs/release.md).

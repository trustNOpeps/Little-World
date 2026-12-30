# Pixel World

[Open the studio](https://trustnopeps.github.io/trustNOpeps/apps/little-world/)

Select one of nine workstations to create a task. Nova routes work by keyword. Ledger calculates budgets with whole-rupiah prices. Review, revise, approve and pass a result on to a teammate. The interface is in Indonesian.

**Try it:** Panduan → Coba contoh anggaran → Masukkan ke antrean → Jalankan → Jalankan lokal. The two example entries total Rp540,000.

The standalone index.html needs no account, server or network access. All outputs come from local templates and calculations. Data stays in this browser and origin. Use project settings to export JSON before clearing site data. Import creates a separate copy. Do not include secrets. This version uses its own storage and leaves earlier office data untouched.

## Development

Use Node.js 24. Edit src/ and rebuild the standalone page with `node build.mjs`. Run `node --test tests/core.mjs`. With Playwright and Chromium available, run `node tests/e2e.cjs`. Set PW_EXE if Chromium is installed separately. Tests use isolated browser contexts and an ephemeral loopback server.

The portfolio path is retained for existing bookmarks.

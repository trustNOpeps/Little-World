# Little World · Boris HQ

A local-first pixel office with nine selectable teammates. Organize tasks, review drafts and pass approved work to another role. The interface is in Indonesian.

## Run

Serve the repository with a static HTTP server, for example `python -m http.server 8000 --bind 127.0.0.1`, and open http://127.0.0.1:8000/. The original office remains available at [Little World Classic](classic.html).

## Try it

- Choose a desk or use the team directory. Open **Tugas → Bagi tugas dengan Boris** to assign up to 12 lines by keyword. You can edit the assignments before running them.
- Select Ledger and enter `Meja | 2 | 150000` and `Kursi | 3 | 80000` on separate lines. The expected total is Rp540,000.
- Review the draft, approve it, then select **Teruskan** to pass it to another role.

HQ uses deterministic templates and calculations. It makes no model calls. Classic retains its separate optional model download. Project data stays in browser storage. Export a JSON backup before clearing site data. Keep private information out of demos and backups.

## Tests

Run `node --test core.test.mjs hq/engine.test.mjs` with Node.js 24. Interaction tests use simulated DOM and canvas objects.

# Little World

An interactive pixel office by haammkaki. Explore a portfolio through six desks, send nine simulated coworkers on visits, or produce an editable work report. Visits earn fictional coins. They never place orders or contact real people.

[Published office](https://trustnopeps.github.io/trustNOpeps/apps/little-world/) · [Portfolio source](https://github.com/trustNOpeps/trustNOpeps/tree/main/apps/little-world)

The published office is a separate copy. Changes to this repository do not update that site automatically.

## Language and display

The interface follows the browser language for Indonesian and otherwise starts in English. Choose either language in the header. The moon button switches between light and dark themes. Both preferences persist locally when storage is available. Language changes leave existing reports untouched. On phones, enlarge the office and swipe to explore it. All characters and projects are also accessible by keyboard outside the canvas.

## Try it

1. Select a crew member on the canvas or in Crew. Pick a visit and send them to a desk. Pause freezes the clock. Use 1× or 3× to resume.
2. Open a desk or follow its link under Projects. Both routes open the same destination in a new tab.
3. Open Reports for a structured project brief, caption starters or a budget. Instant modes use templates and arithmetic. Review the wording before sharing.
4. For a budget, put each item on its own line. Use a positive integer quantity and a nonnegative integer unit price in rupiah, with no thousands separators.

```text
Kaos | 3 | 95000
Packaging | 3 | 12000
```

The total is Rp321.000. Edit the Markdown, then download it. Previous report swaps the two most recent nonempty reports without changing the input. A new report can displace an older one, so export work worth keeping.

## Data and privacy

No account, API key, server database or environment file is required. Browser storage is origin-specific and unencrypted. Other scripts on the same origin may access it. Avoid confidential inputs. Use one tab at a time.

- `trustnopeps-little-world-v1` stores the simulation. Legacy three-person saves migrate on load. Save world exports JSON. Load world checks a maximum of 64 KiB, known characters and state fields before asking to replace progress. Reset simulation leaves reports alone.
- `little-world.work.v1` stores the draft, current report and previous report. Clear local reports and draft removes that entry. Browser cleanup can remove both keys. Exports remain outside the app.
- Optional Local AI loads Transformers.js from jsDelivr and Qwen model files from Hugging Face. Expect a large initial download and significant CPU and memory use. The worker runs inference on device. Third-party code and file hosts remain trust dependencies. Stop terminates the worker. It also stops after 45 seconds of inactivity or four minutes total. Review generated text. Successful inference depends on the device and network.
- The old Sales Desk is inactive. Legacy sales data is untouched.

## Development

Serve the repository root over HTTP. Node 24 runs tests. Python 3 is only a convenient static server.

```sh
python -m http.server 8070 --bind 127.0.0.1
```

Open http://127.0.0.1:8070/ in a modern browser. The app uses native ES modules and Canvas 2D. No production dependency install is required. Run `node build.mjs` to generate the optional portable copy in `dist/Little-World-Studio.html`. Use HTTP for consistent browser storage and worker support.

```sh
node --test core.test.mjs
node --check app.mjs
node --check work.mjs
```

For the optional browser suite, keep the server running and use a second shell with Google Chrome installed.

```sh
npm install --ignore-scripts --no-save --no-package-lock playwright-core@1.56.1 axe-core@4.10.3
node verify-browser.mjs
```

The suite uses isolated browser contexts at 375×812, 390×844, 768×1024, 1366×768 and 1920×1080. It checks controls, assignments, JSON recovery, validation, editing, persistence, downloads and clearing work. It also checks both themes in English and Indonesian with axe-core, checks keyboard activation and logs lab timing and layout data. Review screenshots in `test-results/` for alignment and clipping. The suite does not download the model, certify accessibility or measure field performance.

## Architecture and release

- `locale.mjs` applies language and palette preferences and formats simulation activity.
- `core.mjs` handles simulation state, migration, movement, energy, rewards and backup validation.
- `architecture.mjs` paints the static room. `app.mjs` draws characters, handles desk selection and updates the existing controls. Hidden tabs pause simulation updates.
- `work.mjs` manages drafts, downloads and worker lifetime. `reports.mjs` and `budget.mjs` produce instant reports. `work-worker.mjs` isolates optional inference.

After approval, synchronize index.html, styles.css and the eight runtime modules listed above into the portfolio's `apps/little-world/` directory. Compare both copies first. Preserve independent portfolio edits, serve modules with JavaScript MIME types, and verify the canonical URL and six links before release. Keep tests and downloaded reports out of the public runtime. Roll back by reverting the portfolio change. Do not clear user storage as part of deployment.

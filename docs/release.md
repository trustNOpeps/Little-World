# Pixel World Islands • release checks

31 December 2026 WITA. Target artifact Git blob `89c6577399513f97a10709e282e9de0d939f4b13`. Source baseline `bdc79aefb8103c4ce360c4ccd432b73e8b70f53d`. Portfolio baseline `374f59a7536e360b2bd87fcbf220b59b86ea96e4`. The source branch is pixel-world and the public portfolio is served from gh-pages.

## What changed

The previous desk view is now a coastal map. The nine roles retain their task state. Arrow keys move focus, Enter opens the selected island and motion can be paused. Browser language, the saved preference and explicit EN/ID links are supported. A revision can be cancelled. Oversized results are rejected before they enter persistent storage. No database migration is needed.

## Reproducible acceptance checks

Use the README commands from the root with a fresh browser context. The test harness starts a loopback server. No customer information is used.

| ID | Priority | Reproduction and expected result | Observed |
| --- | --- | --- | --- |
| CORE-01 | P0 | core.mjs checks role routing, integer limits, project separation, workflow state and invalid backups | PASS 5/5 |
| FLOW-01 | P0 | e2e.cjs opens all nine roles, runs a budget, revises a bad line, approves, reloads, downloads, hands off and imports a separate project | PASS 10 Chromium runs, 4 Chrome runs |
| DATA-01 | P0 | audit.cjs rejects bad imports and oversized output. motion.cjs restores an existing approved result | PASS. The baseline could lock on a result above 200,000 characters |
| I18N-01 | P1 | Switch ID to EN inside a form, retain input, reload and switch back | PASS. Earlier app had ID only |
| VIEW-01 | P1 | layout.cjs measures 21 sizes × 2 languages × map, tasks and activity. Check overflow, target sizes, visible centers and label collisions | PASS 126 layouts with zero reported issues. Earlier ID-only snapshot flagged 320×568 and 812×375 |
| MOTION-01 | P1 | Compare Canvas output over time and after pause and reduced motion. Check arrow selection, Enter, resize and zoom | PASS after synchronizing hit regions with zoom |
| A11Y-01 | P1 | Keyboard navigation, controls, modal focus and labels checked in audit.cjs and motion.cjs | PASS for tested paths. No axe-core, physical keyboard or screen reader certification |
| SEC-01 | P1 | Check escaped task titles, malformed imports, duplicate IDs, forbidden cross-project handoff and local requests | PASS for tested inputs. No server endpoints, tracking or model credentials. Not a penetration test |
| PERF-01 | P2 | Compare standalone and gzip byte counts, same local Node runtime | 43,253 → 62,616 bytes, gzip 16,477 → 24,348. A larger single file avoids asset requests. Six headless local navigation measurements spanned 80–641 ms, not field Web Vitals |

Windows headless Chromium 156.0.8078.4 full flow at 320×640, 390×844, 768×1024, 1366×830, 1920×1080 in each language. Google Chrome 159.0.8154.113 at 390×844 and 1366×830 in each language. The separate layout matrix is listed in tests/layout.cjs. The reference viewport images are original app captures, not generated artwork. Narrow layouts emulate touch. Edge did not start in this environment. Safari, Firefox, WebKit, physical phones, actual virtual keyboards, browser UI zoom and real-user outcomes are unverified.

## Product and maintenance

Independent makers can test if the illustrated map makes repeat work easier to locate than a conventional task list. Local use is free. The useful comparison is a free task board such as [Trello](https://trello.com/pricing), so paid demand remains a hypothesis. Test a one-time US$9 optional art pack with five prospective users before building billing. Measure independent first-task completion, retrieval after a week and actual willingness to buy. Example only: at US$90 fixed art cost and US$1 variable cost per sale, twelve purchases cover the art cost before tax and support. No revenue, demand or budget has been verified.

Work is stored on one origin in localStorage. A single project import is limited to 2 MB. Avoid concurrent tabs, confidential content and very large projects. An export is plaintext. Avoid importing files from untrusted authors. More robust storage and multi-device access require separate design and validation.

## Release and rollback

Build, test, review the public diff, then update the source branch. Publish the identical HTML to apps/little-world/index.html, refresh the matching portfolio image and card, and wait for Pages. Check the direct link and both language parameters. If a regression occurs, restore only the old application HTML and its matching portfolio card from the portfolio baseline in a new commit. Preserve any later unrelated edits. No force push or local data reset is needed.

## References

[Terraria](https://store.steampowered.com/app/105600/Terraria/) for exploration, [Growtopia](https://www.ubisoft.com/en-us/company/about-us/our-brands/growtopia) for playful world-building. All island geometry and animation code are original. [Motion preferences](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion), [animation frames](https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame), [W3C pause guidance](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html).

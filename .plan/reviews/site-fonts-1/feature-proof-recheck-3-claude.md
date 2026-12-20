# #857, the site's own fonts and the wait for them: third recheck of the feature proof

**Files read at `52f4203f7`**, the head of `repo/site-fonts-1` and of #857, in slot f. Written by the reviewer on 2026-12-20, on the coordinator's task, after the [second recheck](feature-proof-recheck-2-claude.md) at `a8174107f`.

**Governing records:** #804 r9, #767 r4 and #860 r1, with [`repo:RD-183`](../../decisions/RD-183.md) and [`repo:RD-185`](../../decisions/RD-185.md) read at `8edff62dd`, where `.plan/decisions/` doesn't differ from the head. Also read: the [plan](../../site-fonts-1/site-fonts-plan.md) with [the ruling on the remediation of the recheck](../../site-fonts-1/site-fonts-plan.md#the-ruling-on-the-remediation-of-the-recheck) and [the ruling on the end scroll](../../site-fonts-1/site-fonts-plan.md#the-ruling-on-the-end-scroll); the implementer's [report](../../site-fonts-1/site-fonts-report.md), its part [the remediation of the second recheck](../../site-fonts-1/site-fonts-report.md#the-remediation-of-the-second-recheck); and its records [recheck-2-remediation.txt](../../site-fonts-1/checks/recheck-2-remediation.txt) and [loader-layers.ts.txt](../../site-fonts-1/probes/loader-layers.ts.txt).

**Verdict: accepted at `52f4203f7`.** `verify` run [50615509732](https://github.com/ausginer/material-x/actions/runs/50615509732) passes on the head in its `chromium`, `firefox` and `webkit` jobs. This recheck found nothing new.

- The second recheck's four findings are closed.
- The repair of `/roadmap/` holds the ruling's four properties on its new form, `visibility: hidden`, in the three engines.
- What the second recheck found to hold is unchanged, apart from the two comments and the one line of `icons.ts` read below.

| Finding | Tier | Whose |
| ------- | ---- | ----- |
| none    | —    | —     |

## The second recheck's findings

- **`recheck2-1`, closed.** With scripts disabled, `svg.page-loader` is `display: block` and `visibility: hidden`, and `pointer-events: none` is gone (`chrome.styles.css`). The evidence:
  - **CI.** Run 50615509732 passes `home.node.test.ts` (64 rows) and `components.node.test.ts` (136 rows) in its `chromium` job. These are the files of the five rows that failed in run 50609332715 (SR2, PL-3 and CG1). The `firefox` and `webkit` jobs pass them too.
  - **Chromium's layers.** The implementer's [probe](../../site-fonts-1/probes/loader-layers.ts.txt), run again unchanged, reads the same layers as the implementer's [record](../../site-fonts-1/checks/recheck-2-remediation.txt), in a window as high as the page ([output](checks/recheck-3-probes.txt)):
    - as built, the layers equal those of the page without the SVG, on `/` at 1280px, 800px and 599px and on `/components/` at 599px;
    - the form of `a8174107f` adds 2 or 3 layers for overlap, `a.host` among them, under the cards that CI's five rows named.
  - **The images in a tall window.** The review's [probe](probes/recheck-3-tall.ts.txt) loads each of those four pages twice as built and twice without the SVG, in a window as high as the page, in each engine. The two forms differ only where two loads of the same form also differ: a square of about 34px, away from the SVG. The SVG adds no difference of its own.
  - **What CI shows.** The tall-window probe shows no local difference that the SVG causes, and the second recheck couldn't reproduce the failure locally either. So the evidence that the failure is gone is CI's `chromium` job, from one run.
- **`recheck2-2`, closed.** `readRuleContents` compares the `font-family` or `font` value in lower case with `material symbols`, and it already lowercased the property's name. FN6's fixture names `surfing` in a rule whose family is `'material symbols outlined'`.
  - With the comparison in its case alone again (CASE), FN6's message names `kayaking, rowing, sailing` without `surfing`, and the row fails ([output](checks/recheck-3-mutations.txt)), as the implementer's record reads.
  - FN6 passes on the head in the Chromium suite and in CI's three jobs.
- **`recheck2-3`, closed.** The comment of #860's reload reading in `fonts.node.test.ts` says that WebKit scrolls to the heading on such a reload, so it restores no place that the reading could compare. The comment no longer names the wait's scroll.
- **`recheck2-4`, closed.** The comment of `readIconNames` names the three cases of step 2's last item, a sheet whose text a script writes itself included, and says why the check doesn't read them.

## `/roadmap/` with scripts disabled: the ruling's four properties on the new form

The review's [probe](probes/recheck-3-loader.ts.txt) reads the six pages with scripts disabled, every font held and a window 1280x900, in four forms of the SVG, in each engine ([output](checks/recheck-3-probes.txt)). The forms are: as built; not displayed, the repair taken out; visible, `visibility: hidden` removed; and the form of `a8174107f`.

1. **Each of the six pages draws a frame within 1 s.** FN3 passes in Chromium locally and in CI's three jobs.
   - WebKit draws `/roadmap/` as built with its first contentful paint at 69 ms and at 122 ms in two runs, and draws no frame without the repair. So WebKit counts the SVG while it is hidden, as the implementer's record reads at 77 ms.
   - With the rule removed (NOSCRIPT), FN3 fails in WebKit on `/roadmap/`, _"expected Infinity to be less than 1000"_, and its other 11 rows pass. Its 12 rows pass in Chromium and Firefox, which draw the page without the rule.
2. **The repair is in the layout that every page shares.** The rule is in `chrome.styles.css`, which `Page.astro` imports, and the remediation didn't move it. The comment in `Page.astro` still says that the empty SVG stays displayed with scripts disabled, and why. Holds.
3. **With scripts disabled, it draws nothing that a visitor sees, adds nothing to the accessibility tree and takes no pointer event.** In each engine, on each of the six pages:
   - **Image and tree.** As built, the image at 1.5 s has the same bytes as without the SVG, and the accessibility tree is the same. In WebKit, `/roadmap/` draws no frame without the repair, so the comparison there is of two screenshots that the page hasn't drawn yet.
   - **Pointer.** A point at the middle of the window and at the SVG's two corners hits the content under it, never the SVG. With `visibility: hidden` removed, a point there hits the SVG on `/`, `/get-started/`, `/spec/` and `/spec/components/navigation-rail/`, and at one corner on `/components/`. So the hiding is what keeps the pointer away from the SVG. No row reads the pointer, and the ruling asks for a committed reading here, which the implementer's record and this probe both are.
   - **Window as high as the page.** The tall-window probe above reads that case.
4. **With scripts enabled, nothing changes.** The rule is inside `@media (scripting: none)`. FN4 and FN9, the rows of property 7, pass in Chromium locally and in CI's three jobs.

## Scope

- **Read:** the diff from `1fe403726` to `52f4203f7`, which is `icons.ts`, `chrome.styles.css`, `icon-page.astro`, `fonts.node.test.ts` and the implementer's record. Also read: the comment at the SVG in `Page.astro`.
- **CI:** `verify` run [50615509732](https://github.com/ausginer/material-x/actions/runs/50615509732), on `52f4203f7`, passed.
  - `chromium`: 390 files passed, among them each of the site's 17 files of rows.
  - `firefox`: each of the site's files passed. `fonts.node.test.ts` passed 40 rows, and `back-forward-cache.node.test.ts` is skipped in that engine.
  - `webkit`: each passed too. `fonts.node.test.ts` passed 39 rows with 1 skipped, #860's reload reading. `back-forward-cache.node.test.ts` is skipped.
- **Ran in slot f,** one engine at a time apart from the overlap that the probe's output names, with other slots' runs on the same machine, at a load average of 1.7 to 9 on 12 cores:
  - the site's whole suite in Chromium, unmutated, after a fresh build of material-x and the site: 693 rows in 20 files pass;
  - NOSCRIPT in the three engines, and CASE once;
  - the review's two probes in the three engines, and the implementer's probe of the layers in Chromium.
- **Baselines.** No proposal exists and none is owed. The unit changes no row of `material-x`'s visual layer, the site has no visual rows, and #857 has no `record-baselines` label. No `baselines` pass ran.
- **Not covered:**
  - Safari and a phone;
  - Firefox's and WebKit's whole suites locally, which CI ran;
  - a reload or a return with the text fonts late;
  - the 23 widths of #804's evidence, which the proof read at `415609e70`;
  - the changes of `tests/support` beyond what the second recheck read.

## Mutations

**Repeated in the three engines,** for what the remediation changed ([output](checks/recheck-3-mutations.txt), [probe output](checks/recheck-3-probes.txt)):

| Edit | What it removes | What fails |
| --- | --- | --- |
| NOSCRIPT | the repair of `/roadmap/` with scripts disabled | FN3's `/roadmap/` in WebKit; Chromium and Firefox draw the page without it |
| visible, own probe | `visibility: hidden`, the mechanism of property 3's pointer | a pointer at the SVG hits it on five of the six pages, in each engine; no row reads it |
| the form of `a8174107f`, own probe | `visibility: hidden`, with `pointer-events: none` back | nothing locally; in Chromium, 2 or 3 more layers for overlap in a window as high as the page (Chromium only) |

**Built once,** because the build doesn't depend on the engine: CASE (`recheck2-2`).

**Read from the records and not repeated:** the implementer's reading of the six pages on the final form in a window 900px high and of FN6 with CASE ([record](../../site-fonts-1/checks/recheck-2-remediation.txt)); and the second recheck's batches at `a8174107f` for the mechanisms that this remediation didn't change: SCROLL, RED, the icon font of `d2c33ac38`, and O1a to O6 with the recipe.

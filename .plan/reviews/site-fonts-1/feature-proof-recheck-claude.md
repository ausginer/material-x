# #857, the site's own fonts and the wait for them: recheck of the feature proof

**Files read at `d2c33ac38`**, the head of `repo/site-fonts-1` and of #857, which contains `main` at `7b7887074`, in slot f. Written by the reviewer on 2026-12-19, on the coordinator's task, after the [feature proof](feature-proof-claude.md) at `415609e70`.

**Governing records:** #804 r8, #767 r4 and #860 r0, with [`repo:RD-183`](../../decisions/RD-183.md) and [`repo:RD-185`](../../decisions/RD-185.md) read at `c533acb53`, where neither differs from `415609e70`; the [plan](../../site-fonts-1/site-fonts-plan.md) with [the ruling on the feature proof](../../site-fonts-1/site-fonts-plan.md#the-ruling-on-the-feature-proof) and [the ruling on what the check reads](../../site-fonts-1/site-fonts-plan.md#the-ruling-on-what-the-check-reads); the implementer's [report](../../site-fonts-1/site-fonts-report.md), its [runs of the remediation](../../site-fonts-1/checks/remediation-witnesses.txt) and its [faults](../../site-fonts-1/probes/faults.txt).

**Verdict: not accepted at `d2c33ac38`.** The proof's six findings are closed, `reviewer-5` as the amended step 2 asks, and #860's row reads what its property names. Each fault of FN6's row fails it, the font-shorthand one included, and `verify` passes on the head. Four findings are new:

- `recheck-3`: in Firefox, the wait's new scroll undoes the place that the browser restores on a reload.
- `recheck-1`: the check of the icons misses a rule in the icon font that holds a nested rule, and reads `place-content` as `content`.
- `recheck-2`: the check doesn't read a style sheet that a script adopts. This one is a question for the architect.
- `recheck-4`: a comparison row with a real difference in an image times out in Firefox and WebKit, and names no element.

**Owed, and not a finding against this head:** #866 (#858) merged at 15:45 UTC, after `d2c33ac38` (15:31 UTC). #857 is now the second of the two pull requests to merge, so #804 r8's witness of properties 4 and 8 asks it to make FN3 read the six pages in WebKit with scripts disabled. The branch doesn't contain #866, and FN3 still leaves that reading out.

| Finding | Tier | Whose |
| --- | --- | --- |
| `recheck-3`: in Firefox, the end of the wait scrolls back to the fragment's target after a reload, and undoes the place that Firefox restores | A | the implementer; the architect if #860's second sentence doesn't cover a place that the browser restores |
| `recheck-1`: the check of the icons misses a rule in the icon font that holds a nested rule, and reads `place-content` as `content` | B | the implementer |
| `recheck-2`: a rule in the icon font in a style sheet that a script adopts passes the build | B | the architect, as a question about step 2 |
| `recheck-4`: in Firefox and WebKit, a comparison row with a difference in its images fails at the 30 s limit and names no element | C | the implementer |

## The proof's findings

- **`reviewer-1`, closed.** With scripts disabled, FN3 now polls for up to 1 s for the drawn heading after the first contentful paint is under 1 s. The faulty instrument from the proof's runs didn't come back. Of three unmutated runs of `fonts.node.test.ts` in Firefox, two passed all 39 rows. In the third run, the load average was up to 64 on 12 cores while other slots ran four Vitest runs. In that run, two of FN3's rows failed on the first contentful paint itself, at 1,425 ms and never, and not on the heading ([output](checks/recheck-soundness.txt)). `font-display: block` fails FN3's six rows with scripts disabled in Chromium and Firefox (batch R3). WebKit leaves those rows out.
- **`reviewer-2`, closed.** The site's whole suite passed in Chromium, 667 rows in 19 files ([output](checks/recheck-unmutated-chromium.txt)), on a machine that other slots loaded too. Each comparison row passed in CI's three jobs. A real difference still fails the rows in each engine:
  - Leaving out the first sheet of each root fails PL-3's 12 rows and SR2's 8 on their boxes (batch R4).
  - Red icons before their upgrade fail SR2's 8 rows on their images, in the way that `recheck-4` describes (batch R5).
- **`reviewer-3`, closed.** FN4's second page counts the text fonts that the server sends. Without the cache header (X1), the rows fail in Chromium and Firefox on the count of fonts served, 8 in place of 5 and 6 in place of 3. In WebKit they pass, because WebKit asked for no font file again without the header: the files came from its cache, which is what the row reads. The row's comment, _"unless the browser has kept them"_, says so.
- **`reviewer-4`, closed.** FN4 now reads the tree only while the wait lasts, and loads the page again, at most three times, when the wait ended first:
  - The role removed (edit 14) fails both rows on the tree in each engine.
  - A forced style read in core's `useShadowDOM` (edit 8) fails both rows on the rotation in Chromium and Firefox, and `/get-started/` in WebKit.
  - WebKit's `/` ended with the row's own message, _"the wait ended before the row had read it"_. The same happened once on unchanged code, in the heavily loaded run above, so in WebKit edit 8 is shown by `/get-started/`. The row now says when it can't read the wait, and doesn't misread it. Runs 2 and 3 passed in WebKit.
- **`reviewer-5`, closed by the amended step 2,** except for `recheck-1` and `recheck-2`. Step 2 is read against `src/fonts/icons.ts` and `src/fonts/icon-check.ts` below.
- **`reviewer-6`, closed.** The record's fault of HM1 is the room's size, its output is that fault's, and the report's table says so. The proof read that fault in the three engines (batch L1d), and `home.styles.css` hasn't changed since.

## Findings

### In Firefox, the end of the wait undoes the place that the browser restores: `recheck-3`, tier A

- **Current behavior.** The probe opens `/spec/#group-foundations` at 1280px, scrolls up 500px with the wheel, then reloads, or opens `/roadmap/` and goes back. Playwright's Chromium runs without the back-forward cache, and the return gave the reload's readings in each engine. Three times each ([probe](probes/recheck-fragment.ts.txt), [output](checks/recheck-fragment.txt)):
  - **Firefox at the head:** `scrollY` goes from 422 to 922 and the heading is back at the top of the window.
  - **Firefox without the wait's scroll** (S860 alone, in a build of its own): `scrollY` stays at 422.
  - **Chromium:** keeps 457 with the scroll and without it.
  - **WebKit:** moves to the heading with the scroll and without it, so that move is WebKit's own.
- **Why it is a problem.** A visitor who has scrolled away from a heading whose address he opened, and reloads the page, is taken back to the heading in Firefox, where `main` keeps his place. #860 r0's property says _"A scroll that the visitor makes before then isn't undone."_ The repair listens for the visitor's input during the wait only. A place that the browser restores from an earlier scroll isn't such input, so the repair undoes it.
- **What holds.** A scroll during the wait, with the wheel or with Home, isn't undone in any engine. The heading is at its place when the wait ends without input, as #860's row reads.
- **Required property.** When the wait ends, a page that the browser has restored to a place keeps that place in each engine. A page opened at an address with a fragment, without an earlier place, shows the fragment's target as #860 r0 says. If #860's second sentence doesn't cover a place that the browser restores, the architect states which one holds.

### The check of the icons misses a rule in the icon font that holds a nested rule, and reads other properties as `content`: `recheck-1`, tier B

- **Current behavior.** `readIconNames` reads a rule's declarations as the text between two braces that hold no other brace. It reads a `content` as any text that matches `content:`. The build emits nested CSS: `dist/_astro/spec.*.css` has `.spec-article{overflow-wrap:break-word;& .copy-head{…}}`. Edits O1a to O2 were each added to `spec.styles.css` and built alone ([edits](probes/recheck-mutations.txt), [output](checks/recheck-mutations.txt)):
  - **O1a:** a rule `.review-nested::before` with `content: 'sailing'`, `font-family: 'Material Symbols Outlined'` and a nested `@media (forced-colors: active)`. The build passes, and its CSS holds `.review-nested:before{content:"sailing";font-family:Material Symbols Outlined;@media (forced-colors:active){color:canvastext}}`.
  - **O1b:** the same with `kayaking` and a nested `&:hover`. The build passes.
  - **O2:** `place-content: center` added to `[data-icon]::before`. The build fails with _"A rule in the icon font has the content center"_.
- **Why it is a problem.** Step 2: _"A rule in the icon font is a rule whose own declarations name the icon font's family"_, and the check reads _"each string that is the `content` of a rule in the icon font"_. A rule that holds a nested rule still has those declarations, and the site's styles nest rules throughout. Such a rule names an icon that the font lacks, and the build passes, which `RD-183` property 3 rules out. `place-content`, `align-content`, `justify-content` and a custom property whose name ends in `content` aren't `content`. The comment at the reader says the opposite of O1: _"A rule's own declarations are between braces that hold no other braces, also when the bundler nests the rule in another."_ FN6's fixture has no nested rule, so no row sees either case.
- **Required property.** The check reads the `content` declarations of each rule in the icon font, whether or not the rule holds a nested rule, as the build emits them, and reads no other property as `content`.

### A rule in the icon font in a style sheet that a script adopts passes the build: `recheck-2`, tier B

- **Current behavior.** `src/picker/picker.ts` imports `picker.styles.css` and `controls.styles.css` with `?inline`, so their text is in the picker's script and not in an emitted style sheet. With a rule `.review-inline::before` that has `content: 'sailing'` and `font-family: 'Material Symbols Outlined'`, added to `picker.styles.css` (O3), the build passes. The rule is in `_astro/picker.*.js`. The check reads the pages before the snapshot, which writes a root's adopted sheets into the page.
- **Why it is a problem.** Step 2 lists what the check reads: _"the HTML of each page, the `<style>` elements in it, and the style sheets that the build emits"_. A sheet that a script adopts is in none of them. The ruling's exceptions don't name it: _"a new way in the HTML, and a rule that takes the family from a custom property or from an ancestor"_. The owner's choice, as the ruling records it, is that a new way to name an icon in a style sheet fails the build instead of passing silently. The reader's comment says the same: _"a new way in a style sheet fails the check until this reads it"_. No sheet of the picker has a rule in the icon font today.
- **Why it is the architect's.** The implementation reads what step 2 lists. Whether a sheet in a script is read, or is named as an exception, is a call about step 2.
- **Required property.** For the architect: what the check reads of a style sheet that the build writes into a script.

### A comparison row with a difference in its images times out in Firefox and WebKit: `recheck-4`, tier C

- **Current behavior.** `compareWithUpgraded` counts a differing image when it differs in three images of a pair, and again in a second pair. With the icons red before their upgrade (batch R5), SR2's 8 rows fail:
  - **Chromium:** all 8 on their images, naming the icons.
  - **Firefox:** 2 on their images, and 6 at the 30 s limit.
  - **WebKit:** 1 on its images, and 7 at the 30 s limit.

  In batch R4, whose fault changes the boxes, the same rows took 3 s to 14 s each.

- **Why it is a problem.** The rows still fail for the fault, so nothing passes that shouldn't. A timeout names no element, though, and reads like the slow loads that #767 removed, so it hides what the row found.
- **Required property.** A comparison row that finds a difference in an image fails with the elements that differ, within its time limit, in each engine.

## Step 2 as amended, read against `icons.ts` and `icon-check.ts`

- **What the check reads.** The build's `astro:build:done` hook reads each `.html` and `.css` file that the build wrote, before the snapshot: each `mx-icon`'s text, each `data-icon` value, the `<style>` elements, and `<template>` contents. Holds, except `recheck-2`.
- **A rule in the icon font.** Its own declarations name the family in `font-family` or in `font`. Holds for a rule that holds no nested rule; `recheck-1` covers the rest.
- **A content that the check can't read** fails the build. The message names the content and `src/fonts/icons.ts`. Holds, and O2 shows that the check also fails on a property that isn't `content` (`recheck-1`).
- **The recipe takes the names with the same code.** It reads the same build after `MX_SNAPSHOT=off astro build`, whose failure it ignores, and refuses to write while a content is unread. Holds:
  - at the head, `just fonts` wrote 22 files and 85 icons, and the tree had no change;
  - with `sailing` in place of `check` in `ThemeControls.astro`, the build failed naming `sailing`, the recipe wrote a font with `sailing`, and the build then passed ([output](checks/recheck-recipe.txt)).
- **The one list kept by hand** is `ELEMENT_ICONS`, with its comment, and the check reads it with the pages' names. Holds. The twelve icons that left `fonts.json` are each named by no built page: eleven are in `src/components/icons.ts`, and in a page's text at most, such as _notifications_, and `arrow_back` is in no source.
- **The comment at the reader** says that a new way in the HTML, and a rule that takes the family from a custom property or from an ancestor, are read by the change that adds them. Holds.
- **FN6** builds `tests/fixture/icon-page.astro`, which names `sailing`, `kayaking` and `surfing` in the three ways, and has a rule with `content: var(--icon)` that names the family in `font`. Each of the row's seven faults fails it: the build passes, or its message lacks a name or the content ([output](checks/recheck-mutations.txt)). The faults are the check removed; the check reading the font's own list; each of the three ways not read; the content not reported; and the `font` shorthand not read. The build doesn't depend on the engine, so FN6 ran once.

## #860 r0 and #767 property 3

- **#860's property and witness.** The row opens `/spec/` at 1280px at the second-to-last heading of its main, below the first screen, with the text fonts after 1.5 s. It reads the heading's place in the first frame after the wait, and 500 ms later, against a load whose fonts come at once. It passes in the three engines on unchanged code. Without the wait's scroll (S860) it fails in WebKit, 98px too low, and passes in Chromium and Firefox, which keep the heading in place, as #860 says (batch R1). The second sentence holds for the visitor's input during the wait, and `recheck-3` covers a restored place.
- **#767 property 3 (#838, Amendment 1, item 2).** #838's rows open their pages with `openSpec`, which refuses other origins and waits for the fonts, and the row's own `openWithFonts` is gone. With `spec.styles.css` of `c71a1d9f7` (C838), the row's 9 readings fail in each engine: both pages and `/spec/` with its notice open, each at 320px, 600px and 840px. The report names the row with its fault.

## Scope

- **Read:** the diff from `415609e70` to `d2c33ac38` in `packages/site` and `.plan/`, apart from what the merges of `7850fc2e6` and `7b7887074` brought, and the merges' changes to the unit's files.
- **CI:** `verify` run [50505361000](https://github.com/ausginer/material-x/actions/runs/50505361000), on `d2c33ac38`, passed. Its `firefox` job passed each of the site's files of rows, `fonts.node.test.ts` with 39 rows. Its `webkit` job passed each, `fonts.node.test.ts` with 39 rows and 6 skipped, which are FN3's readings with scripts disabled.
- **Ran in slot f,** one engine at a time. Other slots ran Vitest on the same machine throughout, with a load average from 23 to 64 on 12 cores:
  - the site's whole suite, unmutated, in Chromium;
  - `fonts.node.test.ts` unmutated in Firefox and WebKit, three times;
  - the batches below, each with one build and its rows in the three engines ([edits](probes/recheck-mutations.txt), [output](checks/recheck-mutations.txt));
  - FN6's faults and the review's own edits of the check, each with a build of its own;
  - the recipe;
  - the review's probe of a fragment.
- **Baselines.** No proposal exists, and none is owed: the remediation changes nothing that a visual row draws, and #857 has no `record-baselines` label. No `baselines` pass ran.
- **Not covered:** a second full suite run in Chromium, Safari, a phone, a real scrollbar (Playwright hides it), and the back-forward cache, which Playwright's Chromium disables.

## Mutations

**Repeated in the three engines,** for what the remediation changed. Each fails the rows named in each engine, unless the line says otherwise:

| Edit | What it removes | Rows that fail |
| --- | --- | --- |
| X1 | the cache header of FN4's server | FN4's 2 rows of a second page, in Chromium and Firefox; WebKit keeps the files without it (`reviewer-3` above) |
| 14 | `role="progressbar"` | FN4's 2 rows of a second page, on the tree |
| 8 | the motion across the upgrade, with a forced style read in core | FN4's 2 rows of a second page, on the rotation; in WebKit, `/get-started/` (`reviewer-4` above) |
| font-display: block | the text before its font, with scripts disabled | FN3's 6 rows with scripts disabled, in Chromium and Firefox; WebKit leaves them out |
| S860 | the wait's scroll to the fragment's target | #860's row in WebKit; Chromium and Firefox keep the heading in place without it |
| C838 | #838's repair, with `spec.styles.css` of `c71a1d9f7` | #838's 9 readings |
| the first sheet of each root | what the comparison with the upgraded page reads | PL-3's 12 and SR2's 8, on their boxes |
| red icons before the upgrade, own | an image that differs with equal boxes | SR2's 8; in Firefox and WebKit most at the time limit (`recheck-4`) |

**Built once,** because the build doesn't depend on the engine: FN6's seven faults, each failing FN6, and the review's own O1a, O1b, O2 and O3 (`recheck-1`, `recheck-2`).

**Read from the records and not repeated:** the proof's batches at `415609e70` for the mechanisms that the remediation didn't change: edits 1 to 7, 9 to 13, 15 and 16, HM1's room, and #767 property 2's rows. The implementer's Chromium record for FN10's two faults, which the snapshot builds in Chromium whichever engine reads it.

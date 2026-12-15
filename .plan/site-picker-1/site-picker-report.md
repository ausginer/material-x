# The site's unit S6, the seed picker: the implementer's report

The implementer's report for #174, on `repo/site-picker-1` from the plan's commit `78d24f39e`, against [`repo:RD-170`](../decisions/RD-170.md) and its [plan](site-picker-plan.md). It implements `RD-170` properties 1 to 8 and 10. Property 9, Home's recolour bar, isn't placed: S4 hasn't merged, so S4 places it (`RD-170` property 9, plan step 4).

## Property 3's witness: Tonal spot, colour specification 2021

**Green under _Tonal spot_, generated with the colour library's specification version `2021`, gives the export's light and dark schemes exactly:** each of the 49 roles, in light and in dark, is the export's colour. That is `RD-49` property 4's witness, and there is no difference for the owner to accept. No other variant or version is close. Each gives between 80 and 97 of the 98 values differently ([probe](probes/variant-witness.ts), [output](checks/variant-witness.txt)):

| Variant    | Spec `2021` | Spec `2025` |
| ---------- | ----------- | ----------- |
| Tonal spot | **0**       | 89          |
| Vibrant    | 80          | 89          |
| Expressive | 82          | 92          |
| Content    | 80          | 80          |
| Fidelity   | 80          | 80          |
| Neutral    | 82          | 93          |

The probe runs @material/material-color-utilities 0.4.0 in plain Node with a resolution hook that adds the `.js` extension that one of its imports lacks ([`s6-readings.txt`](checks/s6-readings.txt) §4). The starting selection is therefore Green with _Tonal spot_, and every scheme uses the `2021` specification (`packages/site/src/theme/seeds.ts`, `schemes.ts`). PK1 holds the result.

## What was built

- **The generation** (`RD-170` properties 1 and 2). `@material/material-color-utilities` is a development dependency of `packages/site` at `0.4.0`. `src/theme/schemes.ts` generates the twelve schemes, each role of the export in light and dark, and derives the version from them: the first 12 hex digits of the SHA-256 of the roles and the schemes. The endpoint `src/pages/schemes.json.ts` writes them to `schemes.json`. The library is bundled into the prerender (`astro.config.ts`, `noExternal`), because Node can't import it (C3). No root override, `allowBuilds` entry or second bundler was needed.
- **The stored theme and the head script** (property 5). `src/theme/apply-stored-theme.ts` is inlined in the head after S1's scheme script, with the key `mx-site-theme`, the version and the roles joined by commas. It applies an entry whose version is the build's, whose roles are the build's in order, and whose every value is a pair of `#rrggbb` colours, as `light-dark()` values. It removes any other entry whole. Requiring the build's exact role list is also what limits each name to `--md-sys-color-` and lowercase words, and PK1 checks the list. **Each role is an inline style of the root.** That outranks `theme.css` whatever the order of the head (C6), and puts no CSS text into the page.
- **The palette icon** (property 6) in `Page.astro`'s top bar, before the dark-mode switch, with `palette` and `check` added to the icon font's names. `src/picker/palette.ts`, which `chrome.ts` imports, handles its presses and its `aria-expanded`.
- **The popover and the controls** (properties 4, 7 and 8). Every page has a `<div popover role="dialog">` named _Recolour this page_, which holds `src/picker/ThemeControls.astro` in a `<template>` (C7). The first press loads `src/picker/picker.ts` and `schemes.json` together. The picker clones the controls, sets them to the selection in effect, and the popover is then shown, with focus on the selected swatch. The _Dark_ switch is one more control of S1's scheme choice: `scheme-switch.ts` now exports `bindSchemeControl`, which the top bar's switch and the picker's both use.
- **The rows,** `packages/site/tests/rows/picker.node.test.ts`, which the site's three engine projects run, as they run S1's.

### Choices that the plan left to the implementer

- **The picker's CSS is adopted by its module,** imported with `?inline`. Astro puts the CSS that a client script imports, a dynamic import included, into every page's HTML, which property 4 rules out.
- **A press of the palette icon reads the state that the popover had when the pointer went down.** A press outside an `auto` popover closes it as the pointer goes up, before the icon's `click`, so a second press of the icon closes the picker and doesn't reopen it. Escape returns focus to the icon when focus was in the popover. The site doesn't use `popovertarget` (CONTRIBUTING.md, _Component encapsulation_) or `showPopover({ source })`.
- **The selected swatch shows the board's white `check` icon** as well as its 40° turn, so the selection isn't shown by the turn alone. The turn runs only under `prefers-reduced-motion: no-preference`.
- The variant group is named _Scheme_, as the board's radiogroup is.

## Rows

All in Chromium. Firefox and WebKit run them in CI's site jobs. [Transcript](checks/rows-chromium.txt).

| Row | Result |
| --- | --- |
| PK1 to PK11 | 33 rows, all pass |
| PK12 | not owed: the bar isn't placed |
| The site's other rows, the snapshot and the gates | pass, unchanged |

## Witnesses

Each mutation was written into the source, the site built, the row run in Chromium, and the file restored ([script](checks/witnesses.ts), [output](checks/witnesses.txt)).

| Witness | Row that fails |
| --- | --- |
| A fourth variant, Content, generated as the starting one | PK1: the starting selection's schemes |
| The picker's module imported at the top of `chrome.ts` | PK2: nothing requested and no picker element defined before a press, and the first press's requests |
| The library imported into the picker's script | PK2: no client file contains the library |
| The focus not moved on opening | PK3: focus on opening and its return on Escape |
| The stored entry written but not applied to the root | PK5 |
| The starting selection stored like any other | PK6 |
| The entry applied by a script that runs after parsing | PK7 |
| The entry's style placed before `theme.css` in a `<style>` | PK7 |
| The head script writes the stored values without checking them | PK8: each refused entry |
| The popover's _Dark_ switch with a state of its own | PK9 |
| The focus ring drawn on the clipped element | PK10: the ring |

## Measurement

Gzipped at level 9, from the base build `78d24f39e` and this branch's build ([script](checks/measure.ts), [output](checks/measure.txt)).

| What | Raw | Gzipped |
| --- | --- | --- |
| The first press loads: `picker.js` | 16,648 B | 5,642 B |
| `switch-button.js`, a shared chunk that the page hadn't loaded | 6,145 B | 2,041 B |
| `schemes.json` | 14,113 B | 3,693 B |
| **The first press, in total** | 36,906 B | **11,376 B** |
| The head's inline script, before / after | 218 B / 1,860 B | 173 B / 746 B |
| `/components/`'s HTML, before / after | 189,239 B / 212,896 B | 13,348 B / 14,553 B |
| `/`'s HTML, before / after | 189,194 B / 212,851 B | 13,319 B / 14,519 B |

Of each page's 23.7 kB of raw growth, 20.6 kB is the palette icon's shadow root as the snapshot serializes it, styles included (`repo:RD-143`). The search icon button already carries the same styles, so gzip shares most of it, and the page grows by 1.2 kB gzipped. The popover and its template are 1.3 kB raw. Most of the head script's growth is the role list.

## Verification

- `aube exec just fmt`, `lint-fix`, `fmt` and `lint` on each changed file in `packages/site`: clean. ESLint ignores the `.astro` and `.css` files, as configured. `aube exec just typecheck` in `packages/site`, `tsrs` and `astro check`: clean.
- `aube exec just test` in `packages/site`, in Chromium: every file passes.
- The dependency was added with `aube add -D`, pinned exactly by hand as the exact-version rule requires, and reinstalled with `aube install --frozen-lockfile --force`. `node_modules/@ydinjs` holds the workspace packages.

## Limits

- The rows ran in Chromium only. The plan asks for a feature proof in the three engines, because the rows involve the top layer, light dismiss, focus, storage and `light-dark()`.
- The probes and the measurement read one build, at one viewport, from a local server.
- Home's bar, PK12 and `RD-170` property 9 are left to S4.

## Remediation of the feature proof

On the [feature proof](../reviews/site-picker-1/feature-proof-claude.md) at `aaecb81b7`, from `1eb8db7b4`, on 2026-12-13. Evidence: [`checks/remediation-732.txt`](checks/remediation-732.txt).

- **reviewer-1, PK10's ring in WebKit.** The seeds stay a native radio group. WebKit doesn't match `:focus-visible` on a radio that an arrow key focuses, so an arrow key's `keydown` in the group adds `.keyed` to it, and a `pointerdown` removes the class. `.keyed .swatch:has(:focus)` draws the same ring and state layer as `.swatch:has(:focus-visible)`. PK10's ring row reads that the radio has focus and that the label draws the ring, in place of the engine's `:focus-visible`. A new PK10 row reads that a swatch chosen with the pointer after an arrow key has no ring. PK10 passes in the three engines. Without `.keyed` it fails in WebKit alone, and the row says why. Without the removal on `pointerdown`, the new row fails.
- **reviewer-2, a name that hides two roles.** `applyStoredTheme` compares the entry's names with the build's roles one by one, and their counts. PK8 has an entry whose first two roles share one name, joined by a comma. The comma-joined comparison fails that row in Chromium, Firefox and WebKit. The head script grows by that comparison, and its size isn't measured again here.
- **reviewer-3, PK3's Escape row.** Corrected by the recheck's `recheck-3` below: the row's earlier claim, that removing `palette.focus()` fails it in Chromium alone, doesn't hold.
- **PK3's Escape row polls `aria-expanded`.** With the change, it failed in 3 of 8 Chromium runs, because it read the attribute once, before the popover's `toggle` task had run. It now polls, and R3, the attribute not updated on `toggle`, still fails PK3 in the three engines.

## Remediation of the recheck

On the [recheck](../reviews/site-picker-1/feature-proof-recheck-claude.md) at `100a421e6`, from `9884fb069`, on 2026-12-14. Evidence: [`checks/recheck-remediation-mutations-chromium.txt`](checks/recheck-remediation-mutations-chromium.txt), from [`probes/recheck-remediation-mutations.ts.txt`](probes/recheck-remediation-mutations.ts.txt). Every run is Chromium's. Firefox and WebKit are CI's `verify`.

- **recheck-1, `.keyed` outlives the popover.** The popover's `toggle` removes `.keyed`, as a `pointerdown` in the group does. A press outside or of the palette icon closes the popover, so the swatch that the next opening focuses draws a ring only where the engine matches `:focus-visible`. A new PK10 row follows the recheck's P11: a press opens the popover, an arrow key moves to blue, a press outside closes it, and a press of the icon opens it again. It reads that blue has focus and that its label's outline is `solid` when blue matches `:focus-visible` and `none` otherwise. M-close, the `toggle` listener removed, fails it. M-pointer still fails the pointer row.
- **recheck-2, the count of names.** PK8 has an entry missing its last role, whose remaining names are the build's roles in order, so only the count refuses it. R5, the count not compared, fails that row.
- **recheck-3, the return of focus.** The Escape row's comment now says that the icon has focus when the popover opens, so each engine's popover returns focus to it on Escape without `palette.focus()`. That is what the recheck's R1 reads in the three engines. A new PK3 row opens the popover with an activation that doesn't focus the icon, `click()` from a script, as a press doesn't focus a button in Safari. The popover then has no element to return focus to. After Escape the row polls for focus on the icon, because the picker returns it in `toggle`, a task after the close. R1 fails that row and leaves the Escape row passing.
- **Runs.** `picker.node.test.ts` passed with 38 rows in two runs in a row, and once more after lint changed the file's layout. Between those, under the load below, one run of the file ran no row and one timed out the Escape row at 30 s. Lint, format and the site's typecheck pass on the two changed files. The site's whole suite ran while builds and tests of three other slots held the machine's load average near 25. It had 6 timeouts of 334 rows in 5 files, and a second run of those 5 files had 2 other failures of 160 rows. All of them are rows of the search, snapshot and spec pages, which don't press the palette icon, so they don't load `picker.ts`. `verify` reads the whole suite on the head.

## Remediation of the second recheck, and the merge of `main`

On the [second recheck](../reviews/site-picker-1/feature-proof-recheck-2-claude.md) at `72c0e5909`, from `57df06565`, on 2026-12-15. Evidence: [`checks/recheck-2-remediation.txt`](checks/recheck-2-remediation.txt), from [`probes/recheck-2-remediation-mutations.ts.txt`](probes/recheck-2-remediation-mutations.ts.txt).

### The merge

`87e084d70` merges `origin/main` at `cbb7c627d`, which has #735, the Roadmap page (`RD-169`). Two files conflicted, and in both the two units only touch the same lines. Neither contradicts the other.

- **`RD-139.md`:** both dated notes stay, `RD-170`'s on S6's row and `RD-169`'s on S5's.
- **`Page.astro`:** the head's inline script is the picker's, which applies the stored scheme and then the stored theme. The icon font's request is the roadmap's, built from a list, and the list now names the picker's `check` and `palette`.

### `recheck-4`, the opening's `toggle`

- **The repair.** `.keyed` is removed on the popover's `beforetoggle` in place of its `toggle`. `beforetoggle` is dispatched inside the call that shows or hides the popover. At the opening it comes before the swatch has focus, so no arrow key can come before it. At the closing it removes the class as `toggle` did.
- **Its witness.** A new PK10 row dispatches an arrow key's `keydown` as the opening focuses the swatch, which is always before the `toggle` task, and reads the ring after that task. M-open, the listener back on `toggle`, fails it in Chromium, Firefox and WebKit. In WebKit, M-open also failed the ring row in that run, which is the defect as the recheck found it.
- **The other mutations.** M-pointer fails the pointer row alone, and M-close the reopening row alone, in each of the three engines.
- **The same result on every run.** Each row of PK3 and PK10 ran 20 times in each engine, unmutated, and all passed.
- **PK3's opening row had the same dependence on order.** It read `aria-expanded` once, and the opening's `toggle` sets that attribute. It failed so in WebKit in this remediation's first run of the file. It now polls, as the Escape row does.

### Runs

- `picker.node.test.ts` has 39 rows. That first run in WebKit passed the other 38. After the change to PK3's row, PK3 and PK10 ran in WebKit as above, and the file's other rows weren't run there again.
- The site's whole suite passes on the merged tree with the repair, in Chromium: 369 rows in 13 files. It holds the chrome's, the roadmap's and the picker's rows, which read the header that both units change.
- Format, lint and the site's typecheck pass on the changed files.- Firefox and WebKit for the rest of the suite are CI's `verify`. The sizes under _Measurement_ aren't measured again.

## Remediation of the third recheck

On the [third recheck](../reviews/site-picker-1/feature-proof-recheck-3-claude.md) at `8dd7f0be2`, from `cb38942ee`, on 2026-12-15. Evidence: [`checks/recheck-3-remediation.txt`](checks/recheck-3-remediation.txt), from [`probes/recheck-3-remediation-mutations.ts.txt`](probes/recheck-3-remediation-mutations.ts.txt) and [`probes/recheck-3-remediation-widths.ts.txt`](probes/recheck-3-remediation-widths.ts.txt). The change is one comparison in PK3's placement row at 1280px.

### `recheck-5`, the fractional edge

- **The cause is rounding in Firefox.** For a box 16px from the inline end, `getBoundingClientRect()` gives a right edge of 1264 ± 0.00003 at 64 of 241 widths between 327px and 331px, and exactly 1264 at the others. Chromium and WebKit give 1264 at all of them. At 328.9px Firefox gives 1263.9999694824219, the finding's value. Why the popover's width differs between loads isn't established.
- **The repair.** The row expects the right edge within 0.05px of `box.width - 16`.
- **The failure, reproduced.** With the popover pinned to 328.9px, the exact comparison fails in Firefox with the finding's value. The new one passes there in the three engines.
- **Repeated in Firefox.** The row passed 100 of 100 alone, and 80 of 80 in four runs of PK3's and PK10's rows. The exact comparison also passed 100 of 100 alone, so the repeats don't show the repair by themselves. The pinned width does.
- **Repeated in Chromium and WebKit.** The row passed 100 of 100 in each.
- **The popover moved.** At 17px and at 15px from the inline end, and at the inline start, the row fails on the right edge in each of the three engines.

### Runs

- In the four long runs in Firefox, two repeats of PK10's rows timed out at 30 s, one in each of two runs. The third recheck saw the same timeouts and traced those it logged to page loads that wait for Google Fonts. These runs have no call log, so the cause here is presumed to be the same.
- `picker.node.test.ts` passes in Chromium with its 39 rows. Format, lint and the site's typecheck pass on the changed files. The site's whole suite wasn't run again: `verify` runs it on the head.

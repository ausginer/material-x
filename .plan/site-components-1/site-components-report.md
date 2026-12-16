# The site's unit S3, the Components page and the component pages: the implementer's report

Written by the implementer on 2026-12-13, on `repo/site-components-1` from `c732bc91f`, with `origin/repo/site-roadmap-1` (#735) merged into it, for #736, [`repo:RD-172`](../decisions/RD-172.md) and [`repo:RD-175`](../decisions/RD-175.md), against the [plan](site-components-plan.md).

## Done

- **The entries, the icons and the build's checks** (CC11). Each of the 27 components with a page has a module in `packages/site/src/components/content/`, whose default export is its entry. `src/components/icons.ts` gives each of the 36 components an icon. `src/components/content.ts`'s `checkContent` refuses each of property 12's six causes and names the component and the file. `SITE_COMPONENT_CONTENT` and `SITE_COMPONENT_ICONS` name the directory and the icons' module, so the rows can build a fixture's entries and icons: the spec copy's fixture builds with `tests/fixture/content-none/` and `tests/fixture/spec-copy-icons.ts`, and `tests/fixture/content-fail/` is the failing build that CC11 reads.
- **The sizes** (CC3). `src/components/sizes.ts` runs material-x's `size-limit --json` once per build, which adds 1172 ms. The sizes are in kB of 1,000 bytes, to one decimal, after Brotli.
- **The component pages** (CC1 to CC10, CC12): `src/pages/components/[name].astro`, with the tree, the header card, the section bar, the playground and its controls from the manifest (`src/components/declarations.ts`), the variants, the token tables (`src/components/tokens.ts`) and the notes. A subject that only a script opens, a dialog or a snackbar, has a _Show_ button: the playground calls its `showModal` or `show`, whichever the manifest declares.
- **The tile and `/components/`** (CP1 to CP5): `src/components/ComponentTile.astro` and `src/pages/components/index.astro`, with the status filter.
- **The status fact** (CS1) on each component's spec page, with S2's SP12 changed to match.
- **The entry's script** (`src/components/components-entry.ts`) and Pagefind's section _Components_ (CG2). The header card's links are outside the index, as the code is.
- **RD-175's rest check** in `src/snapshot/page.ts`'s `checkRest`: a CSS animation with an infinite iteration count doesn't hold off rest. The rows' own helpers in `tests/support/snapshot.ts` read rest the same way, and `compareWithUpgraded` compares a host that holds such an animation by its box alone.
- **CG3** reads every page that the build writes, at 1280px, from its first frame, with the definitions held back (scripts off) and with scripts on.
- **Other rows that read `/components/` as a stub.** `/components/` now draws a navigation bar, a navigation rail and a top app bar among its previews, so the chrome's rows (G1, G3, G4) and the snapshot's PL-1 name the chrome's own: `body > mx-top-app-bar`, `.frame > mx-navigation-rail` and `body > mx-navigation-bar`. `src/styles/chrome.styles.css` scopes its rules the same way. G2's list leaves out the component pages' routes, as it leaves out the spec pages', and a component page loads its entry. G12 read `<mx-button>` from the stub's text. `/components/`'s introduction now holds it, and G12 picks the result whose excerpt holds it.
- **The rows**: `tests/rows/components.node.test.ts` (CP1 to CP5, CC1 to CC12, CS1, CG1 to CG3) and `tests/rows/snapshot-rest.node.test.ts` (CR1, CR2, CR4). CR3 is `tests/snapshot.node.test.ts`'s two rows of the same bytes.
- **RD-139's link** to the theme's export points at `packages/site/material-theme.json`.

## Verification, in Chromium

`MX_TEST_ENGINES=chromium aube exec just test` in `packages/site`, at the last run of each file: 397 of 406 passed in the full suite before the last fixes. After them, `search`, `snapshot-rest` and `components` ran again: 80 of 88 passed. Every row that still fails reads one of three causes:

- **Finding A (#741), the checkbox's reveal.** CG3 fails on `/components/` and `/components/checkbox/` and nowhere else, in both states: `mx-checkbox > mx-icon: check-reveal` and `indeterminate-reveal`. CG1 on `/components/` and PL-3 on `/components/` read the same animations and the checkbox tile's image. The checked boxes stay, as the owner ruled, and nothing works around them.
- **CR4 on the progress indicators: a stop for the architect** (below).
- **RM10's 1280px `mx-card #0` image** failed once in _held_. S5's report records the same flake under load.

typecheck (`tsrs`, `astro check`), `fmt`, `lint-fix`, `fmt` and `lint` on every changed file: no error. ESLint warns that it ignores the `.astro` files and the stylesheets.

Firefox and WebKit: CI's `verify`.

### Witnesses

- **CR2:** with every running animation exempted, both rows fail. With the exemption by iteration count alone, the row of the script's `animate()` fails, and the transition's row passes.
- **CR1:** without the exemption, the build fails on `/components/loading-indicator/` (`mx-loading-indicator: CSSAnimation still runs`), read before RD-175 was implemented.
- **CP3, CP4 and CG1** each failed against a defect that the implementation had at first: a preview's names in the tile's accessible name, which Chromium takes from an inert element whose role comes from its ElementInternals, so the preview is `aria-hidden` as well; the filter's `hidden` outweighed by a tile's `display`; and the text field's measured notch.
- **CG3:** finding A's fix reverted is owed once the fix is on `main` (the plan's order of work against finding A).
- **The other witnesses of RD-172's rows aren't run yet,** one mutation at a time. They are owed before the unit is proposed for merging, with CG3's.

## Stop for the architect: CR4 on the progress indicators

**CR4 fails unmutated in Chromium for `mx-circular-progress-indicator` and `mx-linear-progress-indicator`,** and passes for `mx-loading-indicator`. Read on `/components/progress-indicators/`, with the definitions held back:

- Before the upgrade, the linear indicator's root runs `head1`, `tail1`, `head2` and `tail2` at 600 ms, and the circular one's `rotation`, `arc-head` and `spins` at 583 ms, on their `.indicator` and SVG nodes.
- At the upgrade, those nodes leave the root, and each animation's target is detached. The element's template writes new nodes, whose animations start from 0: 67 ms five frames later.

So the upgrade restarts each one, which is the jump that `RD-175` property 3 excludes. The loading indicator's animations run on `:host::before`, which the upgrade doesn't replace. That is why it keeps them.

The rest check reads `document.getAnimations()`, which lists no animation of a shadow root's nodes. So it never read the progress indicators' animations. The exemption matters only for animations whose target is a host, as the loading indicator's are.

## Other findings

- **The outlined text field writes a measured width into its root:** `style="--mx-abj: 42.515625px"` on its notched outline, `42.5px` in the build with the network available. So PL-7's _same bytes with the network available_ failed with an outlined field on `/components/`. The preview is a filled field, which has no notch. This is beside finding B (#742): no entry gives `mx-text-field` a value or `outlined`, and the playground's `outlined` control turns it on only after load.
- **material-x's manifest has an attribute without a name:** `inputmode` of `mx-text-field` and `mx-multiline-text-field`. `readDeclarations` skips it.
- **RD-48's link** to `../site-1/checks/material-theme.json` (line 17) is broken since S1 moved the file. It is outside this unit.
- **Choice labels are the literals capitalized,** such as _Xsmall_ and _Xlarge_. An entry names only an absence.
- **The components are 29 available and 27 pages:** Segmented buttons and the Navigation drawer are available and left out of the copy. Their tiles lead to Button groups and Navigation rail.
- **Playwright's ARIA snapshot reads neither `inert` nor a role from ElementInternals,** so CP3 reads the engine's own tree through CDP, and CC6 finds the controls by their attributes.

## Measurements

Each component route's HTML in bytes, as Astro writes it and after the snapshot, raw and after gzip -9. None is over the plan's 150 kB after gzip.

| Page                                  | Astro  | gzip  | Snapshot  | gzip   |
| ------------------------------------- | ------ | ----- | --------- | ------ |
| `/components/`                        | 31,291 | 5,472 | 1,187,438 | 72,589 |
| `/components/app-bars/`               | 19,110 | 5,087 | 333,006   | 25,159 |
| `/components/badges/`                 | 20,244 | 5,082 | 292,251   | 22,205 |
| `/components/button-groups/`          | 26,273 | 5,656 | 1,224,621 | 38,762 |
| `/components/buttons/`                | 48,138 | 6,977 | 812,506   | 34,697 |
| `/components/cards/`                  | 29,706 | 5,818 | 436,751   | 27,251 |
| `/components/checkbox/`               | 48,117 | 6,539 | 368,738   | 27,500 |
| `/components/chips/`                  | 37,174 | 6,281 | 342,419   | 26,117 |
| `/components/dialogs/`                | 34,985 | 6,399 | 492,807   | 34,812 |
| `/components/divider/`                | 18,076 | 4,975 | 435,731   | 29,759 |
| `/components/extended-fab/`           | 22,195 | 5,437 | 636,375   | 32,360 |
| `/components/floating-action-button/` | 19,875 | 5,178 | 533,493   | 30,668 |
| `/components/icon-buttons/`           | 42,141 | 6,602 | 987,867   | 36,246 |
| `/components/lists/`                  | 85,604 | 8,573 | 376,779   | 28,625 |
| `/components/loading-indicator/`      | 19,504 | 4,983 | 315,878   | 27,966 |
| `/components/menus/`                  | 60,175 | 6,885 | 533,351   | 44,492 |
| `/components/navigation-bar/`         | 39,669 | 6,413 | 405,196   | 29,403 |
| `/components/navigation-rail/`        | 19,414 | 5,136 | 317,837   | 25,032 |
| `/components/progress-indicators/`    | 20,600 | 5,114 | 330,128   | 27,742 |
| `/components/radio-button/`           | 27,453 | 5,387 | 335,434   | 25,122 |
| `/components/search/`                 | 34,034 | 6,044 | 309,171   | 23,744 |
| `/components/sliders/`                | 53,658 | 7,387 | 500,313   | 33,347 |
| `/components/snackbar/`               | 33,241 | 6,038 | 424,746   | 28,437 |
| `/components/split-button/`           | 25,226 | 5,545 | 1,166,274 | 58,569 |
| `/components/switch/`                 | 46,178 | 6,538 | 358,113   | 26,274 |
| `/components/tabs/`                   | 41,849 | 6,547 | 498,625   | 30,777 |
| `/components/text-fields/`            | 54,933 | 6,941 | 381,151   | 29,094 |
| `/components/tooltips/`               | 21,915 | 5,341 | 330,748   | 25,425 |

- **Script:** each page loads the site's entry, `Page.astro`'s, 35,625 B (9,456 B after gzip), and a components page also loads `components-entry.js`, 179,350 B (39,292 B after gzip), with the chunks that it shares with the site's entry.
- **Build:** 48.2 s for 112 pages, 44.4 s of it the snapshot's. Measuring the sizes adds 1172 ms.
- **CG3** adds 28 s to the site's rows in Chromium: 12.8 s scripts off and 15.3 s scripts on, for 112 pages each.

## The rest check over every shadow root, and the amended CR2 and CR4

_Added 2026-12-14 by the implementer,_ on `repo/site-components-1` from `b771a692a`, with `origin/repo/site-roadmap-1` (#735) at `bc1f83301` merged into it. It implements what the plan's records add after the implementation at `fd4a0e18e`: `2d6071bf4` (`repo:RD-175`), `883f161a3` (CG3, and the text field's value) and `b771a692a` (the ruling on the progress indicators). The transcripts are in [`checks/rest-roots-2026-12-14.txt`](checks/rest-roots-2026-12-14.txt).

### Done

- **The rest check reads the animations of the document and of every shadow root,** nested ones included (`src/snapshot/page.ts`'s `checkRest`). The rows' `settle` in `tests/support/snapshot.ts` waits on `readAnimations`, which reads the same set with the same exemption.
- **The build still passes.** With the new rest check, every page of the build reaches rest before the bound, so no page has a finite animation or a script's animation running at rest inside an element, and the ruling's stop doesn't fire.
- **CR2's shadow root cases** are two rows in `tests/rows/snapshot-rest.node.test.ts`: a finite transition and a finite CSS animation on a shadow root's nodes hold off rest until they end, and an infinite CSS animation on a shadow root's node doesn't hold it off.
- **CR4 reads the amended row.** Each infinite CSS animation on an indicator's host, on a pseudo-element of the host or on a node of its root must have, after the upgrade, an animation of the same name on the same part, still running, whose current time hasn't gone back. A node's part is its place in the root, counted among the elements that aren't the declarative root's `<style>`s, as `@ydinjs/core`'s `useShadowDOM` counts the focused element's place.
- **CG3** already read the document and every shadow root at `fd4a0e18e`, and is unchanged.
- **The text field's value.** No entry gives an `mx-text-field` a `value`: `src/components/content/text-fields.ts` has none.

### Verification, in Chromium

The site's full suite: 403 of 408 passed. The five failures:

- **CG3, scripts off and scripts on, through the checkbox alone** (#741): `mx-checkbox > mx-icon`'s `check-reveal` and `indeterminate-reveal` on `/components/`, and `check-reveal` on `/components/checkbox/`. No other page or element fails.
- **CR4 for `mx-circular-progress-indicator` and `mx-linear-progress-indicator`** (#744). Each animation has its counterpart after the upgrade, with the same part and name, and its current time has gone back: from 83.3 ms to 16.7 ms on the circular indicator's `rotation`, `arc-head` and `spins`, and from 100 ms to 16.6 ms on the linear indicator's `head1`, `tail1`, `head2` and `tail2`. `mx-loading-indicator`'s four animations on `::before` kept their time.
- **PL-7, the snapshot's row of the same bytes with the network available,** which is CR3: a stop for the architect, below.

typecheck (`tsrs`, `astro check`), `fmt`, `lint-fix`, `fmt` and `lint` on the changed files: no error.

Firefox and WebKit: CI's `verify`.

### Witnesses

- **CR2's shadow root cases:** with the rest check reading `document.getAnimations()` alone, the row of the finite transition and the finite animation on a shadow root's nodes fails, and CR2's other rows pass.
- **CR4:** with a read of the host's computed `animation-name` in `useShadowDOM` between `attachShadow` and the adoption of the sheets, and core and material-x rebuilt, CR4 fails for `mx-loading-indicator` too.

### Stop for the architect: PL-7 fails through the filled text field's notch

**PL-7 fails unmutated in Chromium,** and so CR3 fails with the indicators' pages in the build, which is one of the plan's stops. A filled `mx-text-field` writes its notched outline's measured width into its root as an outlined one does. Without the network and with it, the build writes `--mx-abj: 44.6875px` and `44px` on `/components/`, and `42.515625px` and `42.5px` on `/components/text-fields/`. Both fields are filled: their markers are `has-label` alone.

- **This pass didn't cause it.** PL-7 fails the same way with the rest check reading `document.getAnimations()` alone.
- **The plan's ruling on the outlined field's notch reads otherwise.** It accepts a filled preview as the stopgap, on this report's statement that a filled field has no notch. That statement wasn't read by a run of PL-7: after the change at `fd4a0e18e`, only `search`, `snapshot-rest` and `components` ran again.
- **`mx-select` writes the width too:** `0px` on `/components/` and `34.5px` on `/components/menus/`, the same in both builds.

Nothing works around it: no field is left out or changed, and the snapshot doesn't change.

### Pending

- **After #741 and #744 are on `main`,** and #735 has merged, S3 merges `main`. Then CG3 is read unmutated, and with #741's fix reverted on `/components/` and `/components/checkbox/`, in both states. CR4 is read for the three indicators.
- **The witnesses of `RD-172`'s rows,** one mutation at a time, are still owed before the unit is proposed for merging.
- **PL-7** waits for the architect's ruling above.

### Measurements

- **CG3** took 24.3 s with scripts off and 17.1 s with scripts on, 41.4 s in all for 112 pages in each state, in this run of the full suite. Both runs failed, so the figure includes the failure's report.

## The outlined preview again, on the ruling of 2026-12-14

_Added 2026-12-14 by the implementer,_ on `repo/site-components-1` at `904a04a5a`, which holds the plan's ruling on the text fields' notch. The transcripts are in [`checks/outlined-preview-2026-12-14.txt`](checks/outlined-preview-2026-12-14.txt).

- **The Text fields entry's preview is outlined again,** `<mx-text-field outlined>` with its label, as the ruling withdraws the filled stopgap. The playground's markup and the token sets don't change. No material-x file changes, and nothing works around the width.
- **PL-7 and CR3 wait for #748.** PL-7's row of the same bytes with the network available fails, so CR3 fails. The build writes `44.6875px` for the outlined preview on `/components/` and `42.515625px` for the filled field on `/components/text-fields/`.

### Verification, in Chromium

The site's full suite: 399 of 408 passed. CG3 in both states (#741), CR4 for the two progress indicators (#744 is on `main` and not merged in this task) and PL-7 fail as before. Four rows fail that passed with the filled preview.

### Stop for the architect: PL-4 fails through the outlined preview's notch at the upgrade

**PL-4's four rows of `/components/`'s layout fail,** at 800px and 1280px, with the containers or the items defined first: `mx-text-field #0`, the Text fields tile's outlined preview, changes its box at the microtask checkpoint after the definitions and in the next frame. Read with the definitions held back at 800px: the host is 58.515625px wide before the upgrade, 33px after the microtasks, and 58.515625px again two frames later. The upgrade replaces the root's notched outline with the template's, which has no `style` until the `ResizeObserver` writes the width. The tile's field takes its width from its content, so the empty notch narrows the host. That is `RD-143` property 4.

- **It is the hook that #748 names,** `useNotchedOutline`'s write of the measured width. #748's witnesses read the width from one build to the next (property 2), and the notch before the definitions load against the notch after they have loaded (property 3). Neither reads the frames of the upgrade itself, so a repair could pass them and still fail PL-4. The ruling of 2026-12-14 names PL-7 and CR3 as waiting for #748, and not PL-4.
- **It is the tile's field, not the page's.** Vitest reports the four failures with one difference, in which only `mx-text-field #0` on `/components/` changes, and the probe read the same field at 800px and 1280px. PL-4 reads no other component page.

Nothing works around it: the preview stays outlined as the ruling directs.

### Pending

- **#748:** PL-7 and CR3, and PL-4 on `/components/` if the architect puts it under #748.
- **#741 and #744:** as in the previous section. #744 is on `main` at `6459073c5`, and this task doesn't merge `main`.
- **The witnesses of `RD-172`'s rows** are still owed before the unit is proposed for merging.

## `main` merged with #741, #744 and #748's repairs, and the witnesses

_Added 2026-12-15 by the implementer,_ on `repo/site-components-1`. `main` is merged twice: at `98a52abcc`, with #741's repair (#750), #744's (#752), #735 and #732, and at `afc31904d`, with #748's (#777). This section closes the _Pending_ lists of the two sections before it. The transcripts are in [`checks/suite-2026-12-15.txt`](checks/suite-2026-12-15.txt) and [`checks/witnesses-2026-12-15.txt`](checks/witnesses-2026-12-15.txt).

### The merge

Six files conflicted, and none needed a meaning that the records don't settle. `RD-139.md`, `Page.astro` and `build-site.node.ts` keep both sides' additions: `RD-139`'s dated notes are in date order, and the page's icon request has the picker's icons and the components'. `spec/copy.ts`, `CoverageMap.astro` and `roadmap.styles.css` keep S3's side, which is `main`'s text with S3's changes. The status glyph's rules are in `glyph.styles.css`, unchanged from `main`'s.

### The rows that waited, in Chromium

| Row | Reading at `ca60c6857` |
| --- | --- |
| CG3, unmutated | passes, scripts off and scripts on |
| CG3, with #741's repair reverted | fails in both states, on `/components/` and `/components/checkbox/` alone, through `mx-checkbox > mx-icon`'s `check-reveal` and `indeterminate-reveal` alone |
| CR4 | passes for `mx-loading-indicator`, `mx-circular-progress-indicator` and `mx-linear-progress-indicator` |
| PL-7 and CR3 | pass: the site serializes to the same bytes a second time, and with the network available |
| PL-4 on `/components/` | passes at 800px and 1280px, with the containers and with the items defined first |

**The full suite passes,** 460 of 460, and 461 of 461 after the change in [_The rows had never run in CI_](#the-rows-had-never-run-in-ci). Before #777, at `e40031d5c`, PL-7 and PL-4's four rows failed as the two sections before this one say, and PL-4 read no animation, which is #741's part of it.

### A row of S6 that changed: PK2

`RD-170`'s row PK2 reads `/components/`, which was a stub on `main`. It read that the picker's script and the schemes aren't requested before a press, and that `mx-connected-button-group`, `mx-switch` and `mx-switch-button` aren't defined. `/components/` now defines the three for its filter and its playgrounds (`RD-172` property 15), so the second reading failed. PK2's property, _"requests neither the picker's script nor the schemes"_, holds there and is unchanged. The requests are now read on `/components/` and on `/roadmap/`, and the elements on `/roadmap/`, which draws none of them. PK2's witness, the picker's module imported at the top of `chrome.ts`, still fails it, through the elements and the first press's requests. The rows of the requests before a press pass with that witness, because the bundler then puts the module in the chrome's own file, so the reading of the elements is the one that finds it.

### Witnesses

[`checks/witnesses.ts`](checks/witnesses.ts) applies one mutation at a time, builds material-x and the site with it, and runs its row. It ran in scratch worktrees of `ca60c6857`. Each of the 31 mutations fails its row:

- **`RD-172`'s rows, 28:** each witness that the plan lists for CP1 to CP5, CC1 to CC12, CS1 and CG1 to CG3, with CC11's six checks made a no-op one at a time.
- **CR1:** without the exemption the build fails, and names the three pages that CR1 names. No row reads anything then, because the build is the reading.
- **CR4:** with #744's repair reverted, the circular and the linear indicator fail, and the loading indicator passes. Its own witness is in [_The rest check over every shadow root_](#the-rest-check-over-every-shadow-root-and-the-amended-cr2-and-cr4), with CR2's.
- **PK2,** above.

Three mutations are the plan's in another form. CC1's page without elements is a copy of Cards' page at `/components/carousel/`, because a component without an entry fails the build before the row reads anything. CC5's listed controls are `color`'s values written in `declarations.ts`. CG3 reverts the change of #750 in material-x's source and leaves its tests.

### The rows had never run in CI

`verify` on `d3ceb22f9` failed in Chromium and in WebKit, through `components.node.test.ts` and SP12's row of the _Material X_ fact: both read the spec copy by a path from the current directory. `verify` runs Vitest from the repository's root, and this report's earlier runs were from `packages/site`, so the file had read nothing in CI in any engine. The rows now give each reader its path, as S5's do, and `src/spec/copy.ts` exports `readCopy`, which takes the copy's directory. The build reads the copy as before.

CP3's row of the tab stops and the tiles' names is now two rows, because the names came from Chromium's own accessibility tree, through CDP, which the other engines don't have. In Firefox and WebKit the row reads the names that Playwright computes, so **the engine's own name of a tile is read in Chromium alone**. CP3's witness fails the row of the tab stops and the row of the HTML, as before.

Run from the repository's root: 461 of 461 rows in Chromium, and `components.node.test.ts`, 69 rows, in Firefox and in WebKit.

### Measurements

The largest page after the snapshot is `/components/`, at 1,214,391 B and 74,258 B after gzip, which is under the plan's 150 kB. The table in [_Measurements_](#measurements) is of 2026-12-13 and wasn't read again.

### Open

- **Firefox and WebKit** are CI's: `verify` on this branch's head. The plan asks for PL-4, PL-7 and CR3 on `/components/` in the three engines after #748's repair, and for a feature proof.
- **Home's eight tiles, with HM8,** go to whichever of S3 and S4 merges second.

## The feature proof's findings, repaired

_Added 2026-12-16 by the implementer,_ on `repo/site-components-1`, on the plan's [_Rulings on the feature proof_](site-components-plan.md#rulings-on-the-feature-proof). `main` is merged up to `a1a4504b2`, which is #800. The transcripts are in [`checks/suite-2026-12-16.txt`](checks/suite-2026-12-16.txt) and [`checks/witnesses-2026-12-16.txt`](checks/witnesses-2026-12-16.txt).

| Finding | Repair | Row |
| --- | --- | --- |
| reviewer-1 | `section-bar.ts` computes the section from the scroll position at each scroll event, in place of the `IntersectionObserver`. A press or the address chooses the section until the page leaves the place where that link put it | CC4 |
| reviewer-2 | `Page.astro`'s request names the five icons that elements draw in their own roots: the checkbox's two, the radio button's two and the split button's arrow | CG4 |
| reviewer-3 | Neither the preview nor the tag adds to the tile's width (`contain: inline-size`), and the tag ends in an ellipsis. The preview's area is 136px high, where it was 112px. A navigation rail is drawn at 0.65 of its size, tabs take the area's width, and Button groups' preview has two buttons of its three | CP6 |
| reviewer-4 | The site's styles give a slider and a linear progress indicator the area's width on a tile, and 240px in a playground and a variant row, or the area's width where that is less | CC16 |
| reviewer-5 | `findChanges` in `src/snapshot/page.ts` accepts an added empty ARIA attribute while the property that reflects it holds an element. The entry's `aria-describedby=""` is gone | CC15, PL-7 |
| reviewer-6 | A dialog and a snackbar have no _Variants_ | CC7 |
| reviewer-7 | Each `mx-button` and `mx-icon-button` of the opened subject closes it. _Show_ is drawn for those two subjects alone: the manifest's methods don't tell them from a tooltip, so `pages.ts` names them | CC13 |
| reviewer-8 | The filter, each control's choices, the playground's instance and each variant instance scroll in their own area. The Components page's title takes the `display-medium` size under 600px, because its one word is wider than a 360px window at `display-large` | CC12 |
| reviewer-9 | CC8 computes each token's value, resolved value and role from tproc's store, for every table of every component page | CC8 |
| The question | `instance-state.ts` answers each element's documented event, in the playground and in each variant instance on its own. The code holds a marked start tag for each element of the markup, so a change on any element shows in it. The Radio button page's instance has two radio buttons | CC14 |

### Verification

- **From the repository's root, the changed rows' file passes in the three engines,** 104 of 104 in Firefox, in WebKit and in Chromium. PL-7's rows run in Chromium alone, where the build runs.
- **The site's suite in Chromium:** 495 of 498 in one run, on a machine that other sessions loaded. The other three reached a time limit, and pass in a second run of those rows alone. One was CC7's new row, which opens 27 pages under the default 30 s. It now has 180 s.
- **The component rows send no request to another origin.** A page's load event waits for the fonts' host, and one navigation timed out on it. So these rows read the fallback fonts. The tiles were also read with the fonts loaded, by a script outside the suite, at 360px, 599px, 840px and 1280px, and no preview was cut.

### Witnesses

[`checks/witnesses.ts`](checks/witnesses.ts) has 26 new mutations, and each fails its row: every one that the plan lists for these rows, and five more. The five are CC12's tiles under 200px, a row of choices that clips, a variant instance as wide as its content, and CC14's variants without an answer and PL-7's exemption removed with the entry's attribute back. The last is there because the exemption's removal alone fails the site's build at `/components/tooltips/` before the fixture builds, so the first row of PL-7 needs a mutation of its own. Each of the two fails a build, which names the page and the attribute, before any row runs. The 12 earlier mutations whose code or row changed ran again and fail too. All ran in Chromium.

### What differs from the plan

- **CC4's second page is Divider.** At 1280 × 900, its _Tokens_ stops 39px short of its place and _Accessibility_ 347px short.
- **CG4 presses the controls by a script in the page,** because it reads names. CC12 and CC14 press with a real pointer.

### Measurements

The largest page after the snapshot is still `/components/`, at 1,176,783 B and 73,850 B after gzip. It was 1,214,391 B and 74,258 B. `components-entry.js` is 171,655 B, 38,080 B after gzip.

### Open

- **The radio page's _Checked_ control can leave two radio buttons checked.** Property 7 says that a control sets or removes the subject's attribute, and no more. After a press on _Large_, turning _Checked_ on for _Small_ leaves _Large_ checked. Whether a control should answer as a press does is the architect's. _Ruled on 2026-12-16 by the architect:_ it does. `RD-172` property 7 and CC14 changed ([ruling](site-components-plan.md#rulings-on-the-feature-proof)), and the code and the row are owed before the recheck. _Done_ at `955bc25a1`: [_The Radio button page's Checked control_](#the-radio-button-pages-checked-control).
- **The recheck** of what changed, with CC4's, CC13's, CC14's, CP6's and CC12's witnesses in the three engines, as the plan asks.
- **Home's eight tiles, with HM8,** go to whichever of S3 and S4 merges second.

## The Radio button page's Checked control

_Added 2026-12-16 by the implementer,_ at `955bc25a1`, for `RD-172`'s second amendment of that day and the plan's [ruling](site-components-plan.md#rulings-on-the-feature-proof).

- **The control.** Turning _Checked_ on selects the subject through `instance-state.ts`'s `selectRadio`, which also answers a press on a radio button. Turning it off removes the subject's attribute, as before. No other control changed.
- **CC14** on `/components/radio-button/` has three more steps after its first two: a press on the second radio button, _Checked_ on, which leaves the first alone selected, and _Checked_ off, which leaves none. Each step reads the instance, the code and the control.
- **In Chromium,** the component rows' file passes, 104 of 104 ([run](checks/suite-2026-12-16.txt)). `verify` on the pull request runs the file in the other two engines.
- **The witness:** with the control setting the subject's attribute alone, CC14 fails at the step that turns _Checked_ on. The two earlier mutations whose code or row changed, the radio button's answer left out and the control left unchanged, ran again and fail too ([transcript](checks/witnesses-2026-12-16.txt)).
- **`components-entry.js`** is 171,746 B, 38,085 B after gzip. It was 171,655 B and 38,080 B.

Nothing differs from the plan. The recheck and Home's eight tiles stay open.

## The recheck's three findings

_Added 2026-12-16 by the implementer,_ at `80e5da78e`, on the plan's [_Ruling on the recheck_](site-components-plan.md#ruling-on-the-recheck) and `RD-172`'s third amendment of that day. `main` is merged up to `df988287b` (#798 and #779), before the readings.

| Finding | Repair | Row |
| --- | --- | --- |
| recheck-1 | CC12 scrolls to each choice itself, through the window and the areas whose `overflow` is `auto` or `scroll` alone. It then reads that the choice is whole in the window and in every area that clips it, and presses it | CC12 |
| recheck-2 | CP6 no longer leaves out a `display: contents` host, so it reads what each one holds | CP6 |
| recheck-3 | The group of a row of choices is as wide as its content (`inline-size: max-content`), for the filter and for every playground's controls | CC12 |

- **CC12 has five new rows.** At 360px, 412px and 599px, each choice's label is on one line on the 28 pages. At 360px, on `/components/` and `/components/buttons/`, the last choice of each row is focused by the keyboard, and its focus indicator is inside the row's area once the row is scrolled to its end.
- **One declaration holds both sentences of property 14.** With the group as wide as its content, no label breaks. `white-space: nowrap` beside it changed no reading in Chromium, at 360px, 599px and 840px with the fonts and at those widths and 1280px without them, on `/components/`, `/components/sliders/` and `/components/buttons/`. So it isn't there.

### Verification, in Chromium

- **The site's suite:** 498 of 503 in one run. The other five are a time limit, two crashed pages and two screenshots that the browser refused, and no assertion on a page's content failed. Each passes in a later run, CC7's and one of SP16's only in the second ([runs](checks/suite-2026-12-16.txt)). Other sessions filled the machine's memory during the runs, which can cause all five, but nothing read shows that it did.
- **Viewed with the fonts:** the filter at 360px, and the Sliders page's _Size_ at 360px and 840px, each scrolled to its end with the last choice focused. The labels and the indicator are whole.
- typecheck (`tsrs`, `astro check`), `fmt`, `lint-fix`, `fmt` and `lint` on the changed files: no error.

Firefox and WebKit: CI's `verify`.

### Witnesses

[`checks/witnesses.ts`](checks/witnesses.ts) has five new mutations. They and the six earlier ones of CC12 and CP6 ran one at a time, and each fails its row ([transcript](checks/witnesses-2026-12-16.txt)):

| Mutation | What fails |
| --- | --- |
| `overflow-x: hidden` on the rows of choices | the reach of a choice, at 360px and 412px |
| the playground's rows of choices as at `94b52b6ef` | the same, at `/components/button-groups/` |
| the labels allowed to wrap: the new declaration removed | the labels at 360px and 412px, on `/components/` and `/components/sliders/`, and the focus indicator |
| the group no wider than its row: `white-space: nowrap` in place of the new declaration | the focus indicator alone, on both pages |
| the rule for the width of `mx-tabs` removed | CP6 at its four widths: the tab's label is cut |

At 599px every row of choices fits with the fallback fonts, so none of these mutations fails there.

### Open

- **The recheck** limited to the three findings, with the witnesses of CC12 and CP6 in the three engines, as the plan asks.
- **Home's eight tiles, with HM8,** go to whichever of S3 and S4 merges second.

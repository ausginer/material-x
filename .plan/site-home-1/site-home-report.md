# The site's unit S4, Home and Get started: the implementer's report

The implementer's report for #737, on `repo/site-home-1`, against [`repo:RD-173`](../decisions/RD-173.md) and its [plan](site-home-plan.md). The branch merged `origin/main` at `325b52aae`, which has #735 and #732, and again on 2026-12-16 for the repairs after `verify`'s [first run](#the-repairs-after-verifys-first-run). It implements `RD-173` properties 1 to 11, and `repo:RD-170` property 9, Home's recolour bar. **The eight tiles and HM8 are this unit's,** because S3 (#743) merged first. [_The merge with S3, the Dark switch and the eight tiles_](#the-merge-with-s3-the-dark-switch-and-the-eight-tiles) reports them. The sections before it describe the branch as it was without them.

**No stop for the architect was reached.** Size-limit runs from the site's build with no new entry in the lockfile, the repository's commands leave material-x installed, the snapshot serializes both pages, #735 and #732 merged as the plan read them, and no row needed an integration, an island or a script beyond signals.

## What was built

- **The code card,** `src/code/CodeCard.astro` with `snippets.ts` and `code-card.ts`. A snippet's markup is one string, which the card shows after the snippet's code and renders in its well.
- **The readings,** `src/home/sizes.ts`, `tiles.ts`, `dependencies.ts` and `excerpt.ts`, and `src/packages/packages.ts`. `SITE_PACKAGES` names another directory for the packages' files, as `SITE_SPEC_COPY` does for the copy.
- **The pre-release copy,** `src/packages/pre-release.ts`. It holds the four texts together, and throws with the name of each when material-x isn't pre-release.
- **The recolour bar.** The picker's controls moved from `picker.ts` to `picker/controls.ts`, whose one `selection` signal the popover and the bar share. `picker/load-picker.ts` loads the picker and the schemes once, for the palette icon's first press or the bar's first pick of a seed or a variant.
- **The pages,** `src/pages/index.astro` and `src/pages/get-started/index.astro`. `/roadmap/`'s map is now `CoverageGlyphs.astro`, which Home draws too.
- **Rows:** `code-card.node.test.ts`, `home.node.test.ts`, PK12 and HM9 in `picker.node.test.ts`, and SR3 in `search.node.test.ts`.

### Choices that the plan left to the implementer

- **Home has one inline script more,** after its bar. It shows a stored seed and variant, and the dark scheme's switch, in the bar's first frame, which `RD-170` property 9 and PK12 ask for. The head's script can't do it, because the bar isn't parsed yet. `home.styles.css` displays the bar's controls only once the parser has passed that script. G2's row now expects that script on Home, and an entry each on Home and Get started.
- **An icon's name isn't searched.** `pagefind.yml` leaves out `mx-icon`, whose text is its glyph's name.
- **Get started's step 3 shows `mx-switch-button`,** where its board shows `mx-switch`. The snapshot requires a `tabindex="0"` in the page's HTML of an `mx-switch`, which the snippet would then have to show. Step 5 shows `mx-switch`, which it doesn't render.
- **Step 1 builds material-x alone,** with `aube exec nx build @ydinjs/material-x`. See _Readings that differ_.

## Readings that differ from the plan's

- **The size is 54.8 kB,** where the plan read 54.5 on 2026-12-13. The figure follows material-x's sources.
- **The root's `build` doesn't work in a fresh clone (R6).** It builds the site too, whose snapshot needs Playwright's browser. Tarballs of `aube pack` don't install either, because material-x depends on `@ydinjs/core`, which isn't on npm. Step 1 links the two packages' directories.

## A defect found and fixed on the way

**The dark scheme's switch didn't show dark.** `theme/scheme-switch.ts` set `checked` on the top bar's switch and imported only its type. With the bar's controls in a shared chunk, the bundler ran that module before the module that defines the element, and the value stayed on the element that wasn't upgraded. The module now imports the element. G7's row fails without it.

## The repairs after `verify`'s first run

`verify` run 49555838769 failed on `4bc217113`. Repaired on 2026-12-16:

- **PK12 in Firefox: the page was wrong, and the row read it rightly.** An engine can style and draw the bar before it parses the script after it. The bar then showed the default theme, Green and _Tonal spot_, and reached the stored one through the controls' own transitions: the swatches' `rotate`, the switch's handle and the buttons' colours. In Firefox, 12 of 12 loads ran those transitions, and in 6 of them a frame with Green was seen ([readings](checks/pk12-first-frame.txt)). In CI, the images differed while the transitions ran.
  - **The fault was in every engine.** When the page arrives in parts, the old page shows the default theme first in Chromium and WebKit too.
  - **The repair:** `home.styles.css` doesn't display the bar's controls until the parser has passed the script. Nothing after the bar is parsed until then, so nothing moves, and with scripts off the controls are displayed in the same way. A script at the start of the bar that gives each control its state from a `MutationObserver` held in Chromium and Firefox, but WebKit still drew a frame with Green.
  - **The row:** PK12 has a row more, which sends the page in parts and reads each frame. The comparison of images no longer allows a second pair of pages, which hid this fault. After the repair, 40 pairs an engine had no difference.
- **CC4** gives `readDeclaredElements` the manifest's path, so it runs from the repository's root.
- **`static`:** the fixture's two modules export what they import and call nothing. ESLint, which runs after oxlint and so hadn't run in CI, refused the fixture's modules too, because no tsconfig has them. The site's configuration now ignores `tests/fixture/packages/` and the rows' builds, as `vite-traits-plugin`'s does its fixtures.
- **Step 1 says what a TypeScript project with React needs** until the release: `paths` that map `react` to its own types. See _Checked by hand_.

**A contradiction in the records** between `RD-143` property 6 and `RD-170` property 9, on the bar's script, is settled by [`repo:RD-182`](../decisions/RD-182.md). The code doesn't change for it.

## The hero's jump under 600px

Repaired on 2026-12-16. When Home arrived in parts in a window under 600px, the hero, the code card and the bar moved down by 136px once the shape row's room arrived ([the architect's reading](checks/pk12-ruling.txt)). The room follows the bar in the HTML, and `order: -1` placed it above the hero.

- **The repair:** under 600px, `home.styles.css` gives the grid's third row the room's size, with its margin, and gives the room, the hero, the code card and the bar their rows. The row keeps its size while it is empty, so nothing moves when the room arrives. The HTML is unchanged, and so is the loaded page: at 320px, 360px and 599px in Chromium, each element of `<main>` and the footer has the box that it had ([readings](checks/first-screen.txt)).
- **The row:** HM1 has a row more, at 320px and at 599px. It sends the page in parts and reads the place of the heading, the hero, the code card and the bar in each frame. A part is sent once a frame has drawn the one before it. With the old form put back, it fails at both widths in Chromium, Firefox and WebKit ([output](checks/first-screen.txt)).
- **Not this unit's: the heading's font can still move the hero.** The [rulings](site-home-plan.md#rulings-on-the-reports-open-points-2026-12-16) make it a finding of the whole site, #804, which this unit doesn't wait for. Google's fonts load with `display=swap`, which S1 set for every page. At 412px, the heading's line count changes when Roboto Flex replaces the fallback font, and the hero then moves by 41px. At 320px, 360px, 599px and 1280px it doesn't move. The old form has the same movement ([readings](checks/first-screen.txt)). The rows refuse other origins, so they don't read it.

## PK12 against its amended text

The [picker's plan](../site-picker-1/site-picker-plan.md#rows) amended PK12 on 2026-12-16. Three gaps are closed here, in the rows and the witnesses:

- a change of the popover's _Dark_ switch wasn't read in the bar;
- the row on a page that arrives in parts collected the values of all frames together, so a frame that drew no selection passed. Each frame must now have the whole selection;
- the plan's third witness, the script without its write of the marker attribute, wasn't in the record. It fails the comparison of images.

**The architect [ruled](site-home-plan.md#rulings-on-the-reports-open-points-2026-12-16) on the two gaps that were left,** on 2026-12-16, and neither is open:

- **The frames around the upgrade: PK12 has a row more.** The row on a page that arrives in parts holds the modules, so it doesn't read a transition that the upgrade would run. The new row holds the modules until a frame has drawn the controls, and then lets them run. It reads each frame until 500 ms after the chrome's elements are defined, at 1280px. Every frame must have the stored selection and no animation in the bar, and there must be frames from before the definitions and from after them.
  - **The page passes as it is:** 10 of 10 runs in each of Chromium, Firefox and WebKit ([output](checks/pk12-upgrade-row.txt)).
  - **The witness fails it in the three engines.** The module that binds the controls shows the starting selection for two frames, and then the stored one.
  - **The two rows share their reader of frames,** so the row on a page that arrives in parts now reads the animations in the bar, where it read the whole page's. It also requires, in each of its frames, that the bar's elements aren't all defined. Its own witness still fails it.
- **G5's measure on the bar's elements: no row is owed.** G5's measure is the chrome's, and PK12's sentence is corrected. SR2 reads the boxes of the bar's material-x elements at 599px and 1280px, and the comparison of images reads the swatches, the label and the text.

## The feature proof's findings

Repaired on 2026-12-16. The [feature proof](../reviews/site-home-1/feature-proof-claude.md) didn't accept `a12a53dbc`, and [`repo:RD-184`](../decisions/RD-184.md) and the [rulings](site-home-plan.md#rulings-on-the-feature-proofs-findings-2026-12-16) say what is owed. The readings are in [`early-pick.txt`](checks/early-pick.txt).

- **`reviewer-2`, a seed pressed before the upgrade, is a pick.** Home's entry reads the pressed seed, makes it the selection with the variant in effect, and loads the picker, as a press after the upgrade does.
- **`reviewer-1`, the state that the browser restores, is kept out.** The radios of the controls have `autocomplete="off"`, which `RD-184` leaves to the implementer. HTML doesn't allow it on a radio, and a comment says why it is there.
- **How the entry tells a press from the stored seed.** The bar's inline script now writes the stored seed as the radios' `checked` attribute, where it set the property of one. A radio that is checked without the attribute is the visitor's. The prototype compared the checked seed with the stored one instead. In that form, a theme that another tab stores while Home loads would count as a press. No row reads that case. _(Dated 2026-12-16: [the repair below](#the-rechecks-findings) replaces this form, and PK12 now reads the case.)_
- **PK12 has five rows more:** the press before the upgrade, and the step back and the reload, each after Coral and after the starting seed was picked elsewhere. Each reads the seeds of every frame, in order.
- **`reviewer-3`: CC5 selects each tab of each card** and reads the snippet that the card then shows. A script selects the tab, because at 320px the window's fixed navigation bar can cover it, and Playwright doesn't scroll to an element that is in the window. CC1 presses the tabs.
- **The architect's probe** gives the right state in its 13 cases in each of Chromium, Firefox and WebKit on this build, with the arrow key, and with an early press on a variant and on the _Dark_ switch, which does nothing.

**The witnesses** of PK12's three new cases and CC5's second one, the review's R5, fail their rows in the three engines. One reading differs from the rulings. With the restored state let through, more cases fail than those that they name: Firefox also fails after Coral, after a step back and after a reload, and WebKit after Coral and a step back. The stored seed is now an attribute, which doesn't take the mark from a restored radio.

## The recheck's findings

Repaired on 2026-12-16. The [recheck](../reviews/site-home-1/recheck-claude.md) read `3aed48553`, and [`repo:RD-186`](../decisions/RD-186.md) and the [rulings](site-home-plan.md#rulings-on-the-rechecks-findings-2026-12-16) say what is owed. The branch merged `origin/main` at `df988287b`, which has #779. The readings are in [`other-tab-repair.txt`](checks/other-tab-repair.txt).

- **`reviewer-5`: the bar shows the page's theme.** The head's script writes the seed and the variant of the theme that it applies to the root, as `data-seed` and `data-variant`. The bar's inline script and `controls.ts` read them there, and neither reads storage. `picker.ts` alone still reads the stored theme, when it loads, which `RD-186` property 4 asks of the palette icon.
- **A press is a seed other than the page's.** Home's entry compares the marked seed with the page's selection, so the `checked` attribute no longer tells them apart, and the bar's script sets the radio's property.
- **The bar's script has a new name,** `showPageSelection` in `picker/show-page-selection.ts`. It was `showStoredSelection`.
- **PK12 has two rows more,** with Violet _Vibrant_ stored and with nothing stored. Home's HTML stops before the bar until the other tab has stored Coral and the dark choice. That tab is a page of the same origin whose script writes the entry that the picker writes, so it makes no request that the row counts.
- **`reviewer-6`: HM9 has a row more,** Home with a stored theme and no change.
- **The architect's probe** gives the state that `RD-186` asks for in each of its cases in Chromium, Firefox and WebKit.

**The witnesses** of PK12, HM9 and SR1, whose files the repair changes, fail their rows in the three engines, with five new ones. Two readings differ from the rulings:

- **The modules reading the stored theme, with nothing stored:** the row fails on the stored entry, not on the frames. Green is marked and the modules have Coral, so the entry takes Green for a press. The case with Violet fails on the frames.
- **R6 has another form,** because the bar's script now sets the property itself. The witness has the entry take each marked seed without the attribute for a press.

**Open, for the architect: the first press on the bar's _Dark_ switch gives the page the other tab's theme.** Home is green, and another tab has stored Coral while it loaded. The first press on _Dark_ turns the page dark, and then Coral, with the bar, in the three engines ([output](checks/other-tab-repair.txt), section 6). Any first change in the bar loads the picker, which then reads the stored theme unless a seed or a variant was picked. A press on a variant keeps Green. `RD-186` names the palette icon alone for this, in property 4, and its property 1 holds only until the visitor changes the scheme, so it doesn't say which is right. The code is as it was, and no row reads the case. _(Ruled 2026-12-16 by the architect: the press changes the scheme alone. [`repo:RD-187`](../decisions/RD-187.md) and the [plan](site-home-plan.md#ruling-on-the-bars-dark-switch-2026-12-16) say what is owed.)_

## The merge with S3, the Dark switch and the eight tiles

Done on 2026-12-16, from `91625f5e3`. The plan's [ruling](site-home-plan.md#ruling-on-the-bars-dark-switch-2026-12-16) and [_The eight tiles, after #743's merge_](site-home-plan.md#the-eight-tiles-after-743s-merge) say what is owed. The readings are in [`tiles-and-dark-switch.txt`](checks/tiles-and-dark-switch.txt).

**The merge** of `origin/main` at `86a880f47` conflicted in ten files. Both units' changes stay in each:

- **`repo:RD-139`** keeps the three dated paragraphs, in the order of their dates.
- **`Page.astro`** asks for both units' icons. Only the comment conflicted.
- **The spec's pages** keep S3's status fact, and S4's `releaseDay` in place of a second copy of it.
- **`CoverageMap.astro` and `roadmap.styles.css`** keep S4's form, where `CoverageGlyphs.astro` and `coverage.styles.css` hold the map. The glyph is S3's `glyph.styles.css` alone, and the copy in `coverage.styles.css` is gone.
- **`theme-css.ts`** has both units' type styles.
- **The rows** G2 and G12, `build-site.node.ts` and `snapshot.ts` have both units' cases. G12 keeps S4's form, because `<mx-button>` is now in the text of `/components/` and of the code cards. `readAnimations` has S4's scope and leaves out S3's infinite animations.

**One module runs the size check.** It is `components/sizes.ts`, and `home/sizes.ts` picks Home's rows from its result. A whole build runs size-limit once. S3's form ran it synchronously, and the module now awaits it.

**The bar's _Dark_ switch changes the scheme alone (`repo:RD-187`).** Home's entry loads the picker when the selection isn't the page's any more. A seed or a variant gives it a new value, before the upgrade too, and the switch doesn't. PK12's two rows on another tab have the press on _Dark_ before the press on Coral, and HM9 has a case for each first pick.

**The eight tiles.**

- `home/tiles.ts` reads the list, finds each tile in `readComponentPages()` and fails the build, naming the component, when one isn't available. `SITE_HOME_COMPONENTS` names another list. The builds from a fixture copy of the spec name an empty one, and HM8's failing build names one with `components/carousel`.
- Home draws them with `ComponentTile.astro` in four, two or one columns, by a container query on the section's width. Its entry defines the elements that the previews draw.
- `spec-copy-bare`'s build names the fixture's entries and icons, and still fails at HM7's check.
- HM8 has seven rows. The reader of whole previews is CP6's, in `tests/support/tiles.ts`, which both rows call.

**Readings that differ from the plan's:**

- **The tile's styles were the Components page's.** The plan names the glyph and the map. The tile's rules were in `components.styles.css`, which Home doesn't load. They are now `tile.styles.css`, which `ComponentTile.astro` imports with the glyph's, and they are otherwise unchanged.
- **SR2's style hid a preview.** It hid the chrome by tag, `mx-navigation-bar` included, and so the preview of the same element. It now names the chrome's elements by their place. No other locator of S4's rows matched a preview.
- **PL-7's two serializations of the site needed a longer limit.** The site has 111 pages, where it had 85 when the limit was set. One takes 50 s alone, and one ran past 120 s beside the other rows, on the merge without the tiles. The limit is now 240 s.
- **One witness has another form.** The early seed that is shown without its colours is now a mutation of the condition that loads the picker, because the entry has one such condition.

**For S3's tile, and not changed here:** a tile is 8px taller than its card, so the rows of tiles look 20px apart and the columns 12px. `.tile` has three grid rows with gaps of 4px, and the card's box fills the first alone. `/components/` draws the same.

## The recolour bar at 320px

Done on 2026-12-17, as the plan's [ruling](site-home-plan.md#ruling-on-the-recolour-bar-at-320px-2026-12-17) says, after a merge of `origin/main` at `634b369b1` with no conflict. Below 360px, `picker/controls.styles.css` gives the variants' buttons 8px of space on each side of their label, in the bar and in the popover. No script, markup or row changed.

- **HM10 passed in the three engines with the rule,** 24 rows of 24. With the rule removed, it failed in each engine at 320px on Home, and the other 21 rows passed.
- **In Chromium,** `home`, `picker`, `code-card` and `components.node.test.ts` passed whole, 242 rows. At 320px the buttons are 233px together and end 15px inside the bar's padding. At 360px they have their default spaces.

The readings are in [`bar-320-rule.txt`](checks/bar-320-rule.txt).

## Rows

On 2026-12-16, with the tiles, Chromium's suite passed whole in its first run: 596 rows in 17 files ([output](checks/tiles-and-dark-switch.txt)). `verify` [run 49880963522](https://github.com/ausginer/material-x/actions/runs/49880963522) on `226df8810`, the last commit that changes code, passed in the three engines. On the merge without them, 587 of 588 passed, and the other was PL-7's serialization at its limit.

On 2026-12-16, after the repair of the recheck's findings, `picker.node.test.ts` passed whole in the three engines, with 55 rows in each, and its three new rows passed 10 runs of 10 in each. Chromium's suite passed whole in its first run: 465 rows in 15 files ([output](checks/other-tab-repair.txt)).

On 2026-12-16, after the repair of the feature proof's findings, `picker.node.test.ts` and `code-card.node.test.ts` passed whole in the three engines, 66 rows, and PK12's five new rows passed 50 runs of 50 in each ([output](checks/early-pick.txt)). Chromium's suite passed whole in its second run: 462 rows in 15 files. In its first, three rows ran into their limit of 30 s: G4 on `404.html`, RM11's search, and PL-7's serialization with the network available. The repair changes nothing that they read, and the cause wasn't found.

Earlier that day, with PK12's row on the frames of the upgrade, Chromium's suite passed whole: 457 rows in 15 files. `picker.node.test.ts`, the file of that row, passed whole in the three engines, with 47 rows ([output](checks/pk12-upgrade-row.txt)).

Earlier that day, after the hero's repair, Chromium's suite passed whole: 456 rows in 15 files. HM1 and PK12 passed in Firefox and WebKit too. `verify` [run 49750836734](https://github.com/ausginer/material-x/actions/runs/49750836734) on `a9bc758ed` passed in each job but `webkit`, where HM1's new row failed alone: it paused for 100 ms after each part, and on a slow machine WebKit draws two parts in one frame. The row now waits for the frame, and it passed in WebKit at a load average of 81 on 12 cores. Before it, from the repository's root, each engine's suite passed whole: 454 rows in 15 files in Chromium, and 419 in 13 in Firefox and in WebKit. `verify` passed on `b3f4dcb34`, the head before the repair.

In Chromium, on 2026-12-15, the suite had 444 rows in 15 files:

- **One run passed whole,** before the last changes to the rows and the fixtures.
- **No later run passed whole, and each row passed in at least one of them.** Other work held the machine's load average between 23 and 62, and the runs failed in different rows:

  | Run | Failures |
  | --- | --- |
  | The suite, at a load of 62 | 3 timeouts in `snapshot.node.test.ts` |
  | The suite, at 23 | 2 timeouts, in `snapshot.node.test.ts` and `spec-page.node.test.ts`; a search on `/roadmap/` without a result in time; PK12's comparison of two images |
  | The four files of those rows, at 55 | 1 timeout, the serialization with the network available |

- **The serialization** of the 85 pages has a limit of 120 s in its rows. Alone, it took 39 s without the network and 37 s with it.
- **PK12's images didn't differ again** in 40 loads in Chromium. The cause found in Firefox on 2026-12-16 can explain that difference, but it wasn't reproduced in Chromium on a page that arrives whole.

SR2 leaves the chrome out of its comparison, as S2's SP16 does. On Get started at 1280px the edge of the top app bar's _GitHub_ button differs from the upgraded page's in 72 pixels, by at most 2 of 255 levels. `/spec/`, whose content this unit doesn't change, has the same difference in this branch's build. It comes from Playwright's full-page capture in Chromium, as [S2's feature proof](../reviews/site-spec-1/feature-proof-claude.md#the-github-button-the-implementers-proposed-finding) read. G5 and PL-3 are the chrome's rows.

## Witnesses

Each mutation was written into the source, the site built, the row run in Chromium, and the file restored ([script](checks/witnesses.ts), [output](checks/witnesses.txt)). Each failed its row. They are the plan's and these:

| Witness | Row that fails |
| --- | --- |
| The imports of core's built files not read | HM2 |
| The stored selection shown by the entry, not at the first frame | PK12 |
| The bar's controls displayed before the script after them has run | PK12 |
| The bar's script without its write of the marker attribute | PK12 |
| The bar's switch not bound to the scheme choice | PK12 |
| The module that binds the bar's controls showing the starting selection for two frames | PK12 |
| The shape row's room placed by its order, with no row kept for it | HM1 |
| The hero's paragraph on one line | HM10 |
| `scheme-switch.ts` without its import of the element | G7 |

HM1's, PK12's five and HM2's three ran on 2026-12-16, after the repairs, and the others on 2026-12-15. HM1's and PK12's last ran in the three engines.

After the repair of the feature proof's findings, the witnesses of PK12, CC5, HM9 and SR1, whose files it changes, ran again in the three engines, with four new ones. Each failed its row ([output](checks/early-pick.txt), section 4). `witnesses.txt` keeps the earlier runs of these rows. After the repair of the recheck's findings, those of PK12, HM9 and SR1 ran once more in the three engines, with five new ones, and each failed its row ([output](checks/other-tab-repair.txt), section 4).

With the tiles, those of PK12, HM2, HM8, HM9, SR1 and SR2, whose files the task changes, ran once more in Chromium, 26 in all. They include three on the _Dark_ switch and the first pick, the plan's three for HM8 and one for the previews' reader, which CP6 shares. Each failed its row ([output](checks/tiles-and-dark-switch.txt)).

Two of the plan's witnesses differ in form. SR1's script draws the links on the first move of the pointer, because the snapshot refuses a page that a script changes as it loads. HM11's surface is the page's `background`.

## Checked by hand

- **Step 1's commands,** run as written in an empty directory from GitHub's `main`, leave both packages installed, and the imports of steps 2 and 5 resolve ([transcript](checks/step-1.txt)). The npm, pnpm and yarn commands weren't run: nothing is on npm to install, and `AGENTS.md` asks for aube.
- **The snippets of steps 2 to 5 and of the hero's card** were built with Vite in that project and opened in Chromium ([transcript](checks/frameworks.txt)). In React, Vue and Angular the switch is off at rest, on after one press and off after the next.
- **Step 1's text for TypeScript with React.** In a project made by step 1, `tsc --strict` refuses step 5's React snippet without the `paths` entry, with TS2339 on `mx-switch`, and accepts it with the entry ([transcript](checks/frameworks.txt)). The linked material-x declares its elements on the React types of its own repository. The published package isn't linked, so the text goes away with the release.
- **The frameworks' documentation:**
  - React, [_React DOM components_, _Custom HTML elements_](https://react.dev/reference/react-dom/components#custom-html-elements): a custom element takes a property that its class has, and an event through `on` and its name, with no setting. By that page the name keeps its case, which gives `onchange`. The snippet has `onChange`, which material-x's JSX types declare and which worked in React 19.3.1;
  - Vue, [_Vue and Web Components_](https://vuejs.org/guide/extras/web-components.html): `compilerOptions.isCustomElement`;
  - Angular, [_Advanced component configuration_, _Custom element schemas_](https://angular.dev/guide/components/advanced-configuration): `CUSTOM_ELEMENTS_SCHEMA`.
- **The drawing,** at 599px and 1280px, light and dark: [Home](screenshots/home-1280-light.png) ([dark](screenshots/home-1280-dark.png), [599px](screenshots/home-599-light.png), [599px dark](screenshots/home-599-dark.png)) and [Get started](screenshots/get-started-1280-light.png) ([dark](screenshots/get-started-1280-dark.png), [599px](screenshots/get-started-599-light.png), [599px dark](screenshots/get-started-599-dark.png)).

## Measurement

Raw and gzipped bytes ([output](checks/measure.txt)). The JavaScript is what the page loads before any interaction.

| Page | HTML before | HTML after | JavaScript before | JavaScript after |
| --- | --- | --- | --- | --- |
| `/` | 213,726 / 14,944 | 506,565 / 34,143 | 92,920 / 25,903 | 129,509 / 39,564 |
| `/get-started/` | 213,604 / 14,921 | 481,097 / 32,803 | 92,920 / 25,903 | 115,655 / 34,817 |

After the repair of the feature proof's findings, on `main` at `6cda2cc2c`, Home's HTML is 506,762 / 34,197 and its JavaScript 129,634 / 39,639. Get started's are 481,353 / 32,937 and 115,655 / 34,833.

After the repair of the recheck's findings, on `main` at `df988287b`, Home's HTML is 507,161 / 34,277 and its JavaScript 130,656 / 39,925. Get started's are 481,889 / 33,078 and 116,733 / 35,166. Most of the growth is #779's search view, which every page loads.

With the tiles, on `main` at `86a880f47`, Home's HTML is 718,205 / 54,824 and its JavaScript 187,107 / 57,166. That is well under the 150 kB after gzip at which the plan stops for the architect. Get started's are 482,561 / 33,417 and 116,974 / 35,481. `/components/`, with its 36 tiles, has 1,179,152 / 76,195 of HTML.

Home also loads its own CSS file, of 16,775 / 4,955. The other styles are in the page's HTML, where Astro writes a stylesheet under 4 kB, so Get started loads no file of its own.

## Limits

- **HM10, CC1, CC2, CC5, SR1 and SR2 depend on the engine,** so the plan asks for a feature proof. HM1's row on a page that arrives in parts depends on it too.
- **The excerpt shows the copy's machine-readable comment,** which is one of the file's lines.

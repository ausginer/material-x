# Reduced motion in material-x — plan

**Status: planned 2026-12-07 by the architect, on `material-x/reduced-motion-1` from `ac309bf46`, on the coordinator's task for #183. The contract is to be #183's body at revision 1, which names [`repo:RD-148`](../decisions/RD-148.md) and `repo:RD-84` property 4. That revision is [drafted](issue-183-r1-draft.md) and not posted: writing to #183 was refused by this session's permission settings. Until it is posted, #183 is at revision 0, whose property 1 contradicts `RD-84` property 4, so the implementation waits for it. No owner question is open. Next: revision 1 posted by an architect, then an implementer, on this branch.**

The plan holds the readings, the design and the work list. It restates no property and no witness: those are `RD-148`'s and #183's.

## Inputs

- **Records:** #183 and `repo:RF-107` on `main` at `ac309bf46`, with its readings in [`observations-6/`](../observations-6/); `repo:RF-108` (#184, closed); `repo:RD-84`, `RD-91`, `RD-93`, `RD-99`, `RD-105`, `RD-106` and `RD-107`, which rule on reduced motion for single components or layers; `repo:RD-12` property 5 and `RD-20`; `repo:RD-139` property 4.
- **`repo:RD-143`** isn't on `main`. It was read on `material-x/prerender-links-1` at `e67207a78`, #612's head. Its rule that sets `transition: none` on every undefined element is the site's, in the page's `<head>`, and acts before an element upgrades. This unit's multiplier is in the element's own sheets and acts after, so the two don't meet, and the unit changes nothing of the site.
- **Code at `ac309bf46`:** every sheet under `packages/material-x/src`; `core/utils/useCore.ts` and `core/styles/host/`; `core/animations/ripple/ripple.ts`; `packages/vite-custom-element-assets/src/css/{css,transform,utils}.ts` and `src/index.ts`; `.scripts/css/collect-props.ts`; `packages/material-x/tests/support/`, and the reduced-motion rows of the switch, select, navigation, loading indicator and progress indicators.

## Readings

- **The inventory** of every transition and animation, with each segment's class: [`checks/motion-inventory.txt`](checks/motion-inventory.txt). 22 files hold one: 21 `.styles.css` sheets and one `.ctr.css` file. Since `RF-107`'s reading at `bc37ef008`, seven sheets have gained a hand-written `prefers-reduced-motion` rule: the switch, the select, the menu, the navigation item and rail, and the two progress indicators, beside the loading indicator's. The menu's rule zeroes its fade too.
- **The list item's two `--_level` transitions** of `RF-107` are one now: `list/styles/item/main.styles.css` declares it once, on `:host`, with no `!important` rule.
- **One compile path.** `compileCSS` compiles every `.css.ts` module's sheet and every `.ctr.css` file, and calls `transform`, which already composes a visitor. In a production build, it renames each `--_*` name before `transform` runs, so a name that a visitor writes isn't renamed.
- **The ripple** reads its durations once per connection through `useCSSProps`, and measures its minimum visible time from the scale animation's `currentTime`. The scale lasts 138 ms (`expressive.fast-effects`), shorter than the 225 ms minimum, so by reading a long press waits 87 ms after its release today, and would wait 225 ms with a scale of no time.
- **How rows observe it.** `emulateReducedMotion` works in Playwright's three engines; Safari runs no row that needs it (`RD-12` property 5). A computed `transition-duration` or `animation-duration` is the same in the three engines for the same rule, so a row that reads it fails at `ac309bf46` in each engine where it reads a component without a reduce rule. `tests/support/browser-setup.ts` turns transitions off only under `.mx-test-fixture`, so the rows don't render into it.
- **Size:** [`checks/size-estimate.txt`](checks/size-estimate.txt) from [`probes/size-estimate.mjs.txt`](probes/size-estimate.mjs.txt), on the built package. An estimate, each sheet module compressed alone: the multipliers add 1 to 23 B per sheet module, and 210 B over all; the host rule alone compresses to 60 B, an upper bound for its cost in a row.

## Design

- **R1 — The host rule.** `host.styles.css` gains the one media rule of `RD-148` property 1. The multiplier's name is private, `--_*`, so the production build renames it with every other. `useCore`'s #401 listener already changes this sheet at each change of the preference, and needs no change.
- **R2 — The visitor.** A `Declaration` visitor in `packages/vite-custom-element-assets/src/css/`, composed in `transform` with `hasSlottedFallbackVisitor`, for every caller of `transform`. It needs each rule's declarations in order (for a `transition-property` after a shorthand) and the sheet's `@keyframes` (for an animation's class), so it may be a `Rule` visitor, or a first pass over the sheet that collects the keyframes. Lightning CSS gives a `transition` that holds a `var()` as unparsed tokens, whose first identifier of each comma segment is the property; by the package's convention the first `var()` or time of a segment is its duration, and a second time is its delay (`RF-107`'s feasibility readings). The visitor follows those conventions, and fails the build where a segment breaks them (`RD-148` property 4).
- **R3 — One duration for two classes.** Where one duration covers properties of both classes, such as the text field label's `transition-property: translate, scale, font-size, color` with one `transition-duration`, the visitor writes the duration as a list, one item per property, so that the colour keeps its time.
- **R4 — The production name.** The visitor writes the name that the host sheet's rule has in the same build: through the renaming list in a production build, or by running before the renaming. Which one is the implementer's.
- **R5 — The removals.** The reduce rules of the switch, the select, the menu, the navigation item and the navigation rail go, and so does the `transition: none` of the two progress indicators' reduce rules. Their `animation` lines, and the loading indicator's rule, stay. `navigation-rail.ts` reads its width transition with `getAnimations`, and under `reduce` it finds none, as with the removed rule.
- **R6 — The ripple.** `matchMedia` once at module scope, as `FORCED_COLORS` is, and `.matches` read when a press starts the animation: under `reduce`, the scale's and the drift's durations are 0. The press's start time is kept for the minimum visible time, in place of the scale's `currentTime`. The exit fade is unchanged.
- **R7 — No change** to drag, to core's spring, to the circular indicator's script, to `useCSSProps`, or to the site.

## Rows and their files

#183's body states each witness. They live here:

- **The visitor's node rows:** `packages/vite-custom-element-assets/tests/motion.node.test.ts`, beside `parts.node.test.ts`. They compile CSS strings through `transform` and read its output or its error.
- **The built package's node row** (`RD-148` properties 1 and 5) and **the sources' node row** (property 6): `packages/material-x/tests/reduced-motion.node.test.ts`. The first reads the built sheets, as `package-entries.node.test.ts` reads the built entries.
- **The sweep** of #183's properties 1 to 3: `packages/material-x/tests/reduced-motion.browser.test.ts`, one table of cases. A case is an element, the attributes or the public behaviour that puts it in a state, and the motion property that it expects to find. The cases:
  - `mx-button` in each `color` at rest and pressed, and with `--md-button-press-duration`; `mx-split-button`'s leading button and menu button, open and closed;
  - `mx-checkbox` checked, indeterminate and unchecked, and with `--md-checkbox-check-duration`; `mx-radio` checked and unchecked, and with `--md-radio-check-duration`;
  - `mx-fab` hovered, and with `--md-fab-unfold-duration`; `mx-fab` `extended` open and closed;
  - `mx-list-button-item` pressed, and with `--md-list-item-press-duration`; an item of `mx-sortable-list` lifted by a pointer and moved by an arrow key;
  - the outlined and filled text fields, focused and blurred, with a prefix and a suffix, and with `--md-text-field-focus-duration`;
  - `mx-switch`, `mx-select` and its menu, `mx-menu` on its own, `mx-navigation-item` selected, `mx-navigation-rail` expanded and collapsed, `mx-slider`'s value indicator, `mx-top-app-bar` scrolled, and the two progress indicators' value changes;
  - the ripple of `mx-button`.
- **The rows that change:** `select-motion.browser.test.ts`'s _"should open with no duration"_ and _"should close with no duration"_ read the fade's duration and the growth's 0s instead (`RD-148` property 7). The switch's, the navigation's and the indicators' reduced-motion rows stay as they are and pass on the repair, which is their witness of the removals.

## Work list

The list's rows come first, as `RF-107` asks; with one visitor, the list and the other components are repaired by the same change, so the order is the order of the work inside the unit, in one pull request.

1. The visitor and its node rows, then the host rule (R1 to R4).
2. The built package's and the sources' node rows.
3. The sweep's list cases, read first at `ac309bf46` and then on the repair.
4. The sweep's other cases, and #183's properties 2 and 3.
5. The ripple (R6) and its rows.
6. The removals (R5), with the select's two rows changed.
7. Each element's JSDoc or component page that describes its motion says what it does under `reduce`, where it says nothing yet: the button, the checkbox, the radio, the FAB, the list item and the text field. `accessibility.md` names the package's rule once, with `RD-148`.
8. The size reading below, and `RD-148`'s status sentence once the pull request has its number.

The implementer records, for each witness that #183 says fails at `ac309bf46`, the rows that failed there in Chromium, and for each mutation the rows that caught it. CI runs every row in the three engines.

## Size

Every element adopts the host sheet, so every material-x row moves; nothing else should.

- **Reading:** `just size-reading` at the branch's head and at `ac309bf46`, Brotli bytes, all rows, with the delta of each and its reason: the host rule, a sheet's multipliers, a removed reduce rule, or the ripple's script.
- **Budget, with no row limit in force** (`packages/material-x/.size-limit.ts` sets none before the first publication): no material-x row grows by more than 120 B, and `complete` by no more than 400 B. A reading over either is a stop for the architect, not a re-base.
- **Control rows:** `box-quad`, `core` and `drag` don't include material-x's sheets, so each stays at its `ac309bf46` reading, to the byte. The rows of elements with no motion and no ripple, `badge/badge`, `divider/divider` and `icon/icon`, move by the host rule alone, so they move by about the same few bytes, which is the evidence that the visitor leaks into no sheet without motion.
- **Expected:** from the estimate, about +30 to +60 B on a row with no motion, plus 5 to 25 B for each sheet with motion and about 30 B for the ripple's script, less the removed reduce rules on the switch, the select, the menu, the navigation and the progress indicators; `complete` about +250 B. The joint reading governs, not the estimate.

## Rulings and questions

No owner question is open. `RF-107` settles the policy, the mechanism and the precedence of the preference over `--md-*-duration`. The architect's rulings in `RD-148`, each within that policy, that the owner may want to see:

- **The menu keeps its fade** under `reduce` (`RD-148` property 7). Today's menu and select open and close with no fade; after the unit they fade on `expressive.fast-effects`, 138 ms, without growing.
- **The infinite animations are left to their components** (property 3), which today means the indicators under `RD-84` property 4.
- **Motion is the default class** (property 3): a property that no list names becomes instant under `reduce`.
- **The ripple's minimum visible time counts from the press** (property 8), which also removes today's 87 ms wait after a long press without the preference.

### `reviewer-6`: the ruling (2026-12-09)

Ruled by the architect under [`repo:RD-8`](../decisions/RD-8.md), on the coordinator's task. The inputs are the recheck's [`reviewer-6`](../reviews/reduced-motion-1/recheck-rd149-claude.md) at `afce1b57b` and the implementer's [reading](reduced-motion-report.md#reviewer-6-the-sweeps-webkit-failures-come-from-webkit-not-from-the-rows-wait) at `93104ece0`.

- **The cause is WebKit's, and it reaches the product.** Under `reduce`, `matchMedia` matches, and a document sheet and another element's shadow root apply the media rule. A material-x root keeps the host sheet's result from before the change, a later read and a fresh clone of the FAB included, until the host sheet changes again. A page can reach the state by connecting elements and changing the setting, so it is a defect in WebKit and not in the rows. It is #655, tier A, because a consumer sees motion. `RD-8` property 4 routes a product cause as a unit of its own.
- **The rows are skipped in WebKit,** not changed and not marked to fail. They are intermittent, and `RD-8` property 4 skips an intermittent row in the engine where it fails. A row that touched the host sheet before it read, or that ran in a fresh document, would hide the state that a page reaches. Seven rows are skipped, below `RD-8` property 5's stop of 15. _Replaced by the ruling of the same day below: the seven rows at `e105b22ea` weren't enough._
- **#401's repair stays as it is.** The sequence that escapes it isn't known: the probe of one extended FAB found none in 300 iterations. A change made now would have no row to show that it works. Touching the host sheet at each connection would restyle every element at each connection. #655 property 1 finds the sequence first.
- **#646 can be accepted with #655 registered and its property 2 met.** #183's other WebKit rows run, `RD-149`'s witnesses hold in all three engines, and the recheck's required property is to limit or register the cause as `RD-8` says.
- **No WebKit bug report is owed yet.** The only reproduction is the sweep, which needs material-x's build and passes for one element alone. #655 property 1 asks for a page without material-x when the sequence doesn't need it, and the owner files the report from that page. #401's mechanism has no report either. The owner may file it now from the stand-in shadow trees of #401's evidence, which need no material-x, and add #655's page to it later.

**What #646 owed** under #655 r0, done at `e105b22ea`, and replaced by the ruling below:

1. #655 property 2 in `packages/material-x/tests/reduced-motion.browser.test.ts`: the seven rows skipped in WebKit only, their titles naming #655, and every other row running in WebKit.
2. The report records the treatment under its `reviewer-6` section, names #655, and lists the rows. The file's header says that some rows are skipped in WebKit for #655.
3. The pull request's description names #655 as the WebKit limit, with no closing keyword.
4. Checks: the file passes in Chromium. In WebKit, it passes with the seven rows skipped and no other row skipped. `verify` passes on the head.

### `reviewer-6`: ruled again (2026-12-09, at `e105b22ea`)

With #655 r0's seven rows skipped in WebKit, two more rows failed in 15 runs there, _"mx-text-field outlined, blurred"_ and _"mx-select"_. The first failed once more in 30 instrumented runs, with #655's signature ([readings](checks/655-skips-webkit.txt)). #655 r1, its Amendment 1, replaces property 2's list with a rule.

- **A list can't bound the fault.** Every row that reads an element mounted under `reduce` can meet it, and a row joins the list only after it has failed. CI's `webkit` job would stay intermittent.
- **Skipping every such row is past `RD-8` property 5's stop.** It would disable most of the file's 65 rows in WebKit. It would also drop WebKit's reading of everything else they check, such as the layered declaration's order against the media rule, the multiplied `var()` durations and the classes of properties. The stop is the architect's to rule, and this ruling doesn't take that road.
- **A row skips itself when it finds #655's state, and runs otherwise.** In WebKit, before its reading under `reduce`, a row checks each material-x host in the element's trees. When a host's multiplier isn't `0`, it tests the three conditions that #655 property 2 names, of which the last is that touching the sheet fixes the host. Only when all three hold is the row skipped at run time, with a note that names #655. A product fault (the rule missing, a sheet that overrides the multiplier, a root that doesn't adopt the host sheet) fails one condition, and the row fails. #655 property 2 has the witnesses.
- **The touch isn't a repair hidden in the row.** The row is skipped after the touch, not read again, so it can't pass a run in which the element ran its motion. The touch leaves the page as #401's listener would after a change of the setting.
- **The rest of the first ruling stands:** #401's repair is unchanged, no WebKit bug report is owed yet, and #646 can be accepted with #655 registered and its property 2 met.

**What #646 owes now:**

1. #655 r1 property 2 in `packages/material-x/tests/reduced-motion.browser.test.ts`. The seven static skips and the `(#655)` in their titles go, and every row runs in every engine. In WebKit, a row that reads under `reduce` skips itself only on #655's three conditions, with a note naming #655. The header says so.
2. #655 property 2's two witnesses, run in WebKit: with the host sheet's media rule removed, and with `--_motion: initial !important` on `:host` in the FAB's sheet. Each fails its rows, and no row skips. Their transcripts go in the record.
3. 30 runs of the file in WebKit, one engine at a time with no other suite running: no failure, and the number of runs in which a row skipped itself, by row, in the record.
4. The report's `reviewer-6` section records the rule, names #655 r1, and links the readings. The pull request's description names #655 as the WebKit limit, with no closing keyword.
5. The file passes in Chromium and Firefox with no row skipped. `verify` passes on the head.

## Not in this unit

- `@media (forced-colors: active)` rules, and WebKit's handling of them, which #401's report named.
- Motion in `@ydinjs/drag` or `@ydinjs/core`, which already follow the preference (`drag:DRD-72` property 9, `repo:RD-106`).
- Safari on macOS, where the preference can't be emulated (`RD-12` property 5).

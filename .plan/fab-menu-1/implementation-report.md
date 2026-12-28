# `mx-fab-menu` — implementation report

By the implementer, on the coordinator's task for #883, by the [plan](fab-menu-plan.md#the-third-step)'s third step. Steps 1 and 2 are at `74f0d9452`, and their commits say what they did.

## Step 3

**Status: implemented.** `main` is merged twice, without a conflict: at `cbde261ce`, with #1097, and at the end, with #1126 and #1128.

**The owner's three changes** are in `99cbbc533`, as `repo:RD-196` properties 5, 6, 11.2 and 11.4 have them. `useRevealedFocus` reveals an item at its layout place, and not where its motion draws it. The scroll to the item goes through `revealBox` in `core/utils/revealItem.ts`, which `revealItem` calls too.

**A defect that the spec file found,** repaired in `0f5b75551`. In Chromium, the close button drew no hover state layer. The package's ripple draws the layer while the host is hovered, and in Chromium a pointer over the open part, which is in the top layer, doesn't hover the host. The FAB menu's stylesheet now draws the layer from the close button's own hover. An item is a host of its own and wasn't affected.

**The rows** are the accessibility, spec and visual files and the entries in the package's sweeps. [`step-3-witnesses.txt`](checks/step-3-witnesses.txt) has each witness.

- **The spec file compares two kinds of value with the sets' own tokens:** the hovered and the pressed state layers, which the package names by hand. The rest goes through `effective`.
- **`first-paint`:** `anchor()` on the closed popover doesn't fail the row in WebKit, because the closed layer around the popover isn't displayed. `anchor()` on the layer fails it. So the rule that keeps the insets to the open popover isn't what the row holds today. It stays, as the plan's FM-D3 asks for it.
- **The closed visual frames** align the FABs at their start. In a flex row that stretches its items, the FAB menu's FAB is stretched, and so is an `mx-fab`.

**The documentation:** `fab-menu.mdx`, and the story _FAB with a Menu_. I opened the story in Chromium, Firefox and WebKit. In each, the menu is below the FAB, 4px from it, with its leading edge on the FAB's. A second press and `Escape` close it, and `aria-expanded` on the FAB's native button follows. It passes `aria-expanded` as a string, because React writes `true` on a custom element as an empty string.

**The site:** the page, its content entry and the tile. The tiles' rows read the first `.glyph` in a tile as its status glyph, and the FAB menu's prerendered close icon has that class and comes first. The reader now looks in the tile's name.

## Size

Brotli bytes, before the second merge of `main`:

| Row                                |  Size |
| ---------------------------------- | ----: |
| `fab-menu/fab-menu`                |  7679 |
| `fab-menu/fab-menu-item`           |  3927 |
| `complete`                         | 61351 |
| `complete` without the two entries | 59592 |

The two add 1759 to `complete`.

## Checks

In Chromium, unless a line says otherwise:

- after the second merge: `tests/fab-menu`, the tooltip's and the menu's files, and the sweeps `axe`, `reduced-motion`, `traits-baseline`, `package-entries`, `preflight-restore`, `hidden`, `private-properties` and `first-paint`, 1553 pass and 4 are skipped;
- before it: `default-keywords`, `forced-colors`, `useFocusVisible`, `ripple-wiring`, `focus-forwarding` and `useARIAReferences`, all pass;
- the scrolling rows pass in Firefox and in WebKit, and the FAB menu's `first-paint` rows in WebKit;
- the site's `components` rows: 223 of 224 pass, and the failing one, on the tiles, passes with its reader repaired;
- format, lint and typecheck pass on the changed files, in material-x and the site.

**The scan of `repo:RD-247`** has one finding: the listener that closes the FAB menu from its close button could be a `command` in the markup. It isn't a defect, and it stays.

**Not run:** the whole suites, the rows on the close icon in Firefox and WebKit, the site's other rows, `docs-build`, `docs-smoke` and a screen reader. The visual rows have no baselines yet. I looked at their frames in Chromium and deleted them.

## Step 4

By the plan's [fourth step](fab-menu-plan.md#the-fourth-step): one button in place of two. **Status: implemented.**

**Items 1 and 2** are at `1e6a905ef`. **The owner's answer to the checkpoint, on 2026-12-28:** he tried the closing with one button and accepts it as it is. The time and the turn of the icons stay at 212ms and a quarter turn, and he asks for no change of the press wave.

**Item 3, the size while the elevation moves,** is at `38abe5ee9`. The button's width, height and corner radius are three registered lengths of the FAB's part, which move on the spatial spring. The part gives the first two to itself as `--md-fab-container-width` and `--md-fab-container-height`, from which `mx-fab` computes its padding, so the FAB menu copies no rule of `mx-fab`. The closed corner is `mx-fab`'s token, which the FAB menu now selects too, and a row compares the closed button with an `mx-fab` of each size.

**What it changes in each engine** ([frames](checks/step-4-frames.txt), [probe](probes/step-4-frames.browser.test.ts.txt)), for each size, opening and closing, with a pointer that rests and one that arrives with the press:

- **Chromium and Firefox:** nothing, without a CSS `zoom`. Every frame that was compared is the same as before. With a `zoom`, it made the size and the corners wrong in Firefox, which I hadn't read. [Step 5](#step-5) repairs it. _(Corrected 2026-12-28.)_
- **WebKit, while the elevation moves:** the button moves on its spring. Before, a `large` button had its end size from the first frame, on opening and on closing, and the corners of a `regular` one jumped too.
- **WebKit, with a pointer that rests:** nothing.

No row waits for a pointer to rest any more, and `pressAtRest` is gone.

**Items 4 and 5, the rows.** The six spec rows on the focused state layer and the pressed elevation are gone. Three rows that the plan has were missing, and are added: a script's `click()` that opens while another element has focus (FM-T1), the edge of the closed button in forced colors, and the close icon's color there. The closed visual row's title says what its frame has. I looked at the frames in Chromium and deleted them, because `record-baselines` records the images.

**Item 6, the documentation:** `fab-menu.mdx` and the site's page follow the design with one button. The JSDoc and the story's title did since `1e6a905ef`. The link to the menu's page keeps `kind="Menu"`, because the unit of #1163 (#1180) isn't on `main`.

**The witnesses** of each row that the design keeps, those of steps 1 and 2 included, are in [`step-4-witnesses.txt`](checks/step-4-witnesses.txt).

**One reading differs from the plan.** FM-D3 expects the `first-paint` row to hold the rule that keeps `anchor()` to the open or closing FAB menu, now that the closed open part has `display: contents`. WebKit draws the page at once with `anchor()` on that part. It does hold the page for the closed list, which has `display: none`. The rule stays, as FM-D3 asks for it.

### Size

Brotli bytes, with `main` merged at `58ebc6642`: `fab-menu/fab-menu` 7764, `fab-menu/fab-menu-item` 3933, `complete` 61595.

### Checks

In Chromium, unless a line says otherwise:

- `tests/fab-menu`, `tests/menu`, `tests/select`, `tests/tooltip`, `tests/forced-colors`, `tests/core/utils`, the ripple and focus wiring and every sweep in `tests/`: 3976 pass and 18 are skipped;
- `fab-menu.browser.test.ts` and the FAB menu's `first-paint` rows pass in WebKit, and its forced-colors rows in Firefox;
- the site's rows `components`, `descriptions`, `fonts` and `output`: 291 pass;
- the Storybook build passes, and the built page opens with no error;
- format, lint and typecheck pass on the changed files, and the check of American spelling passes.

**The scan of `repo:RD-247`** has two findings, both on a dialog that a test opens by script. Neither is a defect.

**Not run:** the whole suites, the site's other rows, `docs-smoke`, the FAB menu's file in Firefox, Safari and a screen reader.

## Step 5

By the plan's [fifth step](fab-menu-plan.md#the-fifth-step), for the findings of the second [feature proof](../reviews/fab-menu-1/feature-proof-2-claude.md). **Status: implemented,** with `main` merged at `6f5c959b2`, which has #1202.

**One registered number moves the button** (`reviewer-1`), at `41f0a21fb`. It is 0 closed and 1 open, and the sheet computes the size and the corners from it (`repo:RD-265`). The new rows are FM-T22's: 8, for the closed, the open and the moving button with `zoom: 1.5`.

**Without a `zoom`, nothing that a person sees changes** ([frames](checks/step-5-frames.txt)). In 432 frames in each engine, with a pointer that rests, arrives or leaves, each size, corner and elevation is the one from before. Each screenshot in Firefox and WebKit is the same too. In Chromium, six screenshots differ, all of `medium` at one time of the closing: 5 or 6 pixels each, by at most 4 of 255.

**The other findings:**

- **`reviewer-2`:** each open image waits until the press wave has gone. In a local run, the button has its color at rest in the six images, also with a wave that lasts 2 s.
- **`reviewer-3`:** Firefox starts the new motion where the first one is at the time of the click, and not at the drawn frame. The row computes where the first motion is at both times, and a start outside the two fails. It passes in 12 of 12 runs in Firefox.
- **`reviewer-5`:** the row asks the document for the element at the point, and fails in the three engines when an item covers the button.
- **`reviewer-6`:** two new rows, one on the corner from which an item grows, in both directions, and one on an open part whose FAB's place is scrolled out of its box.
- **`reviewer-7`:** `core/styles/elevation/tokens.ts` is `main`'s again.
- **`reviewer-8`:** the pull request's description says which engines ran where.

[`step-5-witnesses.txt`](checks/step-5-witnesses.txt) has each witness.

**The documentation** has the two sentences, on `focus()` while an item has focus and on a dialog that a page opens by itself.

**`CONTRIBUTING.md`** gets the rule on registered properties here, and not in #1202.

**One thing differs from the plan.** It names three present rows that change with the registered number. The FAB menu's row in `reduced-motion.browser.test.ts` named a registered length too, so it changes with them.

### Size

Brotli bytes, with `main` merged at `6f5c959b2`: `fab-menu/fab-menu` 7705, where it was 7764, `fab-menu/fab-menu-item` 3933, as before, and `complete` 61709, which has `main`'s changes too.

### Checks

After the merge:

- **Chromium:** `tests/fab-menu`, `tests/fab`, `tests/menu`, `tests/bottom-sheet`, `tests/forced-colors`, and the sweeps `axe`, `reduced-motion`, `traits-baseline`, `package-entries`, `private-properties`, `first-paint`, `default-keywords`, `preflight-restore` and `hidden`: 1649 pass and 2 are skipped.
- **Firefox and WebKit:** `tests/fab-menu` and `tests/fab`: 1018 pass and 46 are skipped.
- Format, lint and typecheck pass on the changed files, and the check of American spelling passes.

**The scan of `repo:RD-247`** has the two findings of step 4, and neither is a defect.

**Not run:** the whole suites, the site's rows, the Storybook build, Safari and a screen reader.

## Step 6

By the plan's [sixth step](fab-menu-plan.md#the-sixth-step). **Status: implemented,** with `main` merged at `994d493ea`, which has #1200, #1175 and #1180. The code is at `39111a538`.

**The merge** had one conflict, in `CONTRIBUTING.md`'s list of changes, and both sides' rows stay. #1204 isn't on `main`, so the sentence on the button family, the list items and the switch stays too.

**The keys at an item's `click`** (`RD-196` property 7.2): `useItemClickFocus` cancels each `keydown`, `keypress` and `keyup` at the FAB but `Escape`'s, from the `click` that moves the focus there until its two tasks have run. FM-T24 has 7 rows.

**An item of a page's own element** (property 15): the item's own sheet has its press and the default for its place in the order, and the two `::slotted()` rules of the FAB menu are gone. The press is on the item's host, so a page's `pointer-events` on an item still applies. FM-T23 has 4 rows. **One effect to know:** an element in the default slot that isn't an item takes no press any more, because only the `::slotted()` rule gave it one. The slot is for items alone.

**The rows of [#1176](https://github.com/ausginer/material-x/issues/1176):**

- **The spec file** compares the close button's focused state layer and pressed elevation with its set, in each color. Both parts now have the same states, so the table no longer lists them.
- **The elevation while the pointer arrives and the press follows** (FM-T10): the row waits until the press has lowered the level, and holds only the motions that the release starts. The level then rises with the size, in the three engines.
- **The state layer by the keyboard** (FM-T21): the row reaches the button by `Tab`, because Firefox doesn't match `:focus-visible` there after a script's `focus()` that follows the mouse. No frame is outside the hovered and the focused opacity, and once the layer has the focused one, it keeps it.

**The other items:** the link to the menu's page has `kind="Selection/Menu"`. The comment that the third feature proof noted now says where WebKit starts the new motion.

[`step-6-witnesses.txt`](checks/step-6-witnesses.txt) has each witness.

### Size

Brotli bytes, with `main` merged at `994d493ea`: `fab-menu/fab-menu` 7792, where it was 7705, `fab-menu/fab-menu-item` 3941, where it was 3933, and `complete` 62154, where it was 61709. The three have `main`'s changes too, and I didn't measure the step's part alone.

### Checks

After the merge, one engine at a time:

- **Chromium:** `tests/fab`, `tests/fab-menu`, `tests/menu`, `tests/forced-colors` and every file directly in `tests/`, the sweeps and `forwarded-children` among them: 2691 pass and 13 are skipped.
- **Firefox and WebKit:** `tests/fab`, `tests/fab-menu`, `tests/forced-colors`, `forwarded-children`, `axe`, `reduced-motion`, `private-properties` and `first-paint`: 1157 pass and 208 are skipped in Firefox, and 970 pass and 395 are skipped in WebKit.
- **The site's rows:** 1133 of 1135 pass. The two others, on the time to draw a text and on the search field, ran out of time on a loaded machine. Their two files, run again alone, pass.
- Format, lint and typecheck pass on the changed files.

**The scan of `repo:RD-247`** has the two findings of step 4, and neither is a defect.

**Not run:** the whole suites, the Storybook build, `docs-smoke`, Safari and a screen reader. The visual rows run on GitHub alone.

## Step 7

By the plan's [seventh step](fab-menu-plan.md#the-seventh-step), for the fourth [feature proof](../reviews/fab-menu-1/feature-proof-4-claude.md). **Status: implemented,** with `main` merged at `ba8bee4a8`, which has #1164 and #1204. No source file of `src/fab-menu/` changes.

**The merge** had the two conflicts that the plan names, in `tests/support/`. Both sides' entries stay, the FAB menu's before the side sheet's, in the names and in the imports.

**Three more places needed a repair that the plan doesn't name,** because git merged them with no conflict and their rows then failed:

- **The snapshot of the elements' runtime shapes:** neither side had the other's trait. It gains three lines, each `false`: `SideSheetLike` for the two elements of the FAB menu, and `FABMenuLike` for `mx-side-sheet`.
- **The number of components with a page,** in the site's `components.node.test.ts`: both sides had changed 29 to 30, and it is 31.
- **The site's roadmap fixture:** its planned component has to be one without a page. #1164 had changed it from the date pickers to the FAB menu, which has a page here, so it is the date pickers again. The unit that gives the date pickers a page has to choose another way, because the row already uses the two other planned components without a page, the carousel and the time pickers.

A comparison of the lines that both sides changed in the same way finds no other number.

**`CONTRIBUTING.md`:** the sentence on the button family, the list items and the switch is gone.

**The rows** (`reviewer-1`): FM-T24 gains 7, for the end of the time, for its second task, for `keydown` and for `keyup`. [`step-7-witnesses.txt`](checks/step-7-witnesses.txt) has each witness, in the three engines.

### Size

Brotli bytes, with `main` merged at `ba8bee4a8`: `fab-menu/fab-menu` 7811, where it was 7792, `fab-menu/fab-menu-item` 3940, where it was 3941, and `complete` 63380, where it was 62154. The step changes no source, so the differences come from the merge.

### Checks

After the merge, one engine at a time:

- **Chromium:** `tests/fab-menu`, `tests/fab`, `tests/support`, `tests/forced-colors` and every file directly in `tests/`: 2708 pass, 11 are skipped, and the snapshot failed. It passes since its repair.
- **Firefox and WebKit:** `tests/fab-menu`, `tests/fab`, `tests/forced-colors`, `forwarded-children`, `axe`, `reduced-motion`, `private-properties`, `first-paint`, `traits-baseline` and `default-keywords`: 1200 pass and 210 are skipped in Firefox, and 1013 pass and 397 are skipped in WebKit.
- **The site's rows** `components`, `descriptions`, `output` and `roadmap`: all pass, the two repaired ones since their repair.
- The whole typecheck passes, and format and lint pass on the changed files.

**The scan of `repo:RD-247`** has the two findings of step 4, and neither is a defect.

**Not run:** the whole suites, the site's other rows, the Storybook build, `docs-smoke`, Safari and a screen reader. The visual rows run on GitHub alone.

## Step 8

The merge of `main` that the [recheck of step 7](../reviews/fab-menu-1/recheck-claude.md#the-next-merge) asks for, by the architect's [ruling on RM5](../site-roadmap-1/site-roadmap-plan.md#what-each-merge-does). **Status: implemented,** with `main` merged at `6e7add69e`, which has the carousel (#1181), in `4db8afef5`. A second merge, at `47bb695bf`, brings the ruling itself (#1229), which changes only the plan. No source file of `src/fab-menu/` changes.

**The three conflicts:**

- **`forwarded-children.browser.test.ts` and `tests/support/visual-contracts.node.ts`:** both sides stay. In the second, the carousel's entry is before the FAB menu's, in the names and in the imports.
- **`roadmap.node.test.ts`:** RM5 is as ruled. One row reads the rule with a mapping of its own, one compares the fixture's page with the site's mapping, and the row on the counts no longer names a number.

**The three files that merge without a conflict and are then wrong:**

- **The roadmap's fixture** is `main`'s, with the time pickers in issue 2 and the date pickers in issue 5.
- **The number of components with a page** is 32.
- **The snapshot of the runtime shapes** gains six lines, by the row's own update: `FABMenuLike` for the four elements of the carousel and `CarouselLike` for the two of the FAB menu. Each is `false`.

A comparison of the lines that both sides added to one file finds no other number.

[`step-8-witnesses.txt`](checks/step-8-witnesses.txt) has RM5's witnesses. **One differs from the ruling:** with _in progress_ before _available_, the site's build fails before any row runs, because a component in progress has no page and the bottom sheets have a content entry. Against pages built without the change, the row on the rule fails, as the ruling says.

### Size

Brotli bytes, with `main` merged at `6e7add69e`: `fab-menu/fab-menu` 7795, where it was 7811, `fab-menu/fab-menu-item` 3939, where it was 3940, and `complete` 68010, where it was 63380. The step changes no source, so the differences come from the merge.

### Checks

On `4db8afef5`, one engine at a time:

- **Chromium:** `tests/fab-menu`, `tests/fab`, `tests/carousel`, `tests/support`, `tests/forced-colors`, `ripple-wiring`, `useARIAReferences` and every file directly in `tests/`: 3241 pass and 11 are skipped.
- **Firefox and WebKit:** `tests/fab-menu`, `tests/fab`, `tests/carousel`, `tests/forced-colors`, `ripple-wiring`, `useARIAReferences`, `forwarded-children`, `axe`, `reduced-motion`, `private-properties`, `first-paint`, `traits-baseline`, `default-keywords` and `preflight-restore`: 1676 pass and 244 are skipped in Firefox, and 1475 pass and 445 are skipped in WebKit.
- **The site's rows** `roadmap`, `components` and `home`, in Chromium, before the commit on the same files: 391 pass.
- The whole typecheck passes, and format and lint pass on the changed files.

**Not run:** the whole suites, the site's other rows, the Storybook build, `docs-smoke`, Safari and a screen reader. The visual rows run on GitHub alone.

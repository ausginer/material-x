# Feature proof: `mx-fab-menu` with one button (#883, #1157)

By the reviewer, on the coordinator's task, 2026-12-28.

**Verdict: not accepted.** Two findings stand against it: in Firefox, a CSS `zoom` draws the button at the wrong size (reviewer-1), and six of the nine proposed baselines show a button that is still pressed (reviewer-2). Reviewer-3 can fail the merge queue, which runs Firefox. The rest of the design holds in the three engines, and the eight findings of the [interrupted proof](feature-proof-claude.md) are answered.

- **Read at** `9bd77541d`, against its merge base with `main`, `afc77c186`.
- **Contract:** `repo:RD-196` and `repo:RD-259` as amended, and the [plan](../../fab-menu-1/fab-menu-plan.md) with its fourth step.
- **Settled before this proof, and not in question:** the closing that the owner accepted, and the focused tint and the pressed elevation ([#1176](https://github.com/ausginer/material-x/issues/1176)).

## Findings

### reviewer-1: in Firefox, a CSS `zoom` applies twice to the button

**Tier A,** and the most serious one.

- **Observed:** with `zoom` on an ancestor, the button's size and corners are multiplied by it twice, closed and open. The host and the items are right. Chromium and WebKit draw all of it right.

  | `large` in Firefox | Host | Closed button | An `mx-fab` beside it | Open button | It should be |
  | --- | --: | --: | --: | --: | --: |
  | `zoom: 0.75` | 72 | 54 | 72 | 31.5 | 42 |
  | `zoom: 1.5` | 144 | 216 | 144 | 126 | 84 |
  | `zoom: 2` | 192 | 384 | 192 | 224 | 112 |

- **What a person sees:** at 1.5, a closed `large` FAB covers 72px of the page above it and beside it ([Firefox](checks/proof-2-zoom-firefox.png), [Chromium](checks/proof-2-zoom-chromium.png)).
- **Contract:** `RD-196` property 4, that the host's box is the closed FAB's, and property 10, that the closed FAB is `mx-fab`'s and that the open button has the close button's size.
- **It is new with `38abe5ee9`,** the repair of the jump in WebKit. With the three source files of `4d485035f`, Firefox draws every size right.
- **No row sees it.** The row on `zoom: 1.5` reads only whether each item is clear of the button.
- **The record says otherwise in two places.** The implementer's report says that the repair changes nothing in Firefox, which was read without a `zoom`. `RD-196` _Why_ gives as its reason that a size moved by registered lengths has no jump in the three engines, and that the button family moves its spaces that way. It leaves out what Firefox does with such a length under a `zoom`, which the button family has too (_Outside the unit_).
- **Evidence:** [the output](checks/proof-2-probes.txt), _Zoom_, on both sources, and [the probe](probes/proof-2-zoom.browser.test.ts.txt). Firefox is Playwright's.
- **Required property:** at any `zoom`, the button has the size and the corners of an `mx-fab` beside it when it is closed, and the close button's when it is open. A row fails without it.

### reviewer-2: the visual rows of the open FAB menu take their picture during the press wave

**Tier B:** a baseline that depends on timing is an unsound instrument.

- **Observed:** in the six images `open-{tertiary,primary,secondary}-{ltr,rtl}` of #1194, the button has the color of a pressed one. It is `#4b7572`, `#5d753f` and `#68715a`, where the closed FAB of the same color is `#386663`, `#4c662b` and `#586249`. The difference is 10% of the icon's color.
- **Cause:** `openIn` waits for the animations, but the ripple keeps its wave for at least 225ms by a timer, which is no animation. The picture comes about 110 to 150ms after the press in Chromium, and the wave then has its full opacity. 600ms later it is gone.
- **Why it matters:** the images don't show the open FAB menu at rest, which the rows are named for. A slower machine takes them after the wave, and the rows then fail with no change in the source.
- **Evidence:** the `baselines` pass found it. I viewed the images, read their pixels, and read the wave with a probe (E15 in [the output](checks/proof-2-probes.txt)).
- **Required property:** each open image shows a button with no press, whatever the machine's speed. The six are then recorded again.

### reviewer-3: a row on an opening during the closing fails at times in Firefox

**Tier B.**

- **Observed:** _"should open again from the size that the button has during its closing"_ failed in the run of the affected files, with a step of 9px where it allows less than 8. Run alone, the rows of its group failed in 1 of 12 runs, with 8.6.
- **The element is right.** Firefox gives the new transition the time of a later frame, as the row's comment says, so a value read right after the click is off by a frame's motion. In 24 readings that was 1.8 to 8.2px. The next drawn frame goes on from the size before the click.
- **Why it matters:** `verify` on a pull request runs Chromium alone, and the merge queue runs Firefox. The machine was loaded, as a runner can be.
- **Evidence:** E21 in [the output](checks/proof-2-probes.txt).
- **Required property:** the row fails for a jump, and not for the time of a frame.

### reviewer-4: focus is lost when a dialog opens without an item's `click`

**Tier A,** rare, and for the architect.

- **Observed:** focus is in an item, and a script opens a dialog that no `click` of an item led to. A page's keyboard shortcut or timer could do that. After `showModal()` and the dialog's close, focus is on `<body>` in the three engines. After `show()` it is on `<body>` in Firefox and WebKit, and on the FAB in Chromium.
- **Contract:** `RD-196` property 7.2 says that when the FAB menu closes with focus in an item, focus returns to the FAB. What it says of dialogs names an item's `click` alone, so the property can be read both ways.
- **The cases that it names hold:** a dialog from an item's `click`, by a key or a press, at once or 400ms later (E2, E3).
- **Evidence:** E1 in [the output](checks/proof-2-probes.txt).
- **Required property:** either focus returns to the FAB here too, or the property says that it doesn't.

### reviewer-5: in Firefox, the row on the button above the items can't fail

**Tier C.**

- **Observed:** with the button's `z-index` removed, an item covers the button in the three engines. _"should have the button above an item that is behind it, and take its press"_ fails in Chromium and WebKit, and passes in Firefox.
- **Cause:** the row asks the shadow root for the element at the point. Firefox leaves out the item, which is in the document's tree, and returns the button under it. `document.elementFromPoint` returns the item in each engine.
- **Contract:** FM-T6, whose witness fails that row, without a word on engines.
- **Evidence:** `noZ` in [the mutations](checks/proof-2-mutations.txt), and the last part of [the output](checks/proof-2-probes.txt).
- **Required property:** the row fails in each engine when an item covers the button.

### reviewer-6: two promised behaviors have no row

**Tier C.** Both work in the three engines today.

- **The corner from which an item grows, in a right-to-left page** (property 11.1). With the rule removed, an item starts up to 57px away from the FAB's edge, and no row fails.
- **An open part that stays drawn when an ancestor clips the FAB's place away** (properties 4 and 11.5). With `position-visibility` removed, the button and the items disappear in Chromium and WebKit when the place is scrolled out of its box, and no row fails.
- **Evidence:** `originRTL` and `posVisibility` in [the mutations](checks/proof-2-mutations.txt), and [the output](checks/proof-2-probes.txt).
- **Required property:** a row fails without each.

### reviewer-7: a function of the elevation tokens is left from the second button

**Tier C.**

- **Observed:** this branch turns the constant `nativeElevationTokens` into a call of a new exported function, `createElevationLayers(selector)`. That call is its only use, with `'.host'`.
- **Contract:** the plan's fourth step, item 1: what only the second button needed goes from the source.
- **Required property:** the shared file has no parameter that nothing uses.

### reviewer-8: #1157's description says that `verify` runs the three engines

**Tier C.**

- **Observed:** _"`verify` runs the rest in the three engines"_. On a pull request it runs Chromium alone, and its Firefox and WebKit jobs are skipped. The merge queue runs them.
- **Required property:** the owner, who merges this pull request, reads what has run.

## The claim that only WebKit's drawing changed

**It holds without a `zoom`, and is wrong with one in Firefox (reviewer-1).** I compared the head with the source before `38abe5ee9` in Chromium and Firefox, by values and by screenshots: three sizes, solid and tonal, opening and closing, with a pointer that rests, arrives or leaves, at 12 times. Of 864 frames, none differs in size, corner or elevation. Six in Chromium differ in the screenshot, all of `medium` at 84ms of the closing. In the one that I compared by pixels, 6 pixels differ by at most 2 of 255. Nobody can see that ([output](checks/proof-2-frames.txt)).

For WebKit I read the implementer's [frames](../../fab-menu-1/checks/step-4-frames.txt): only cases where the pointer arrives differ from before. The mutation `paddingMoves`, which brings the old way back, fails the 8 rows on it in WebKit and none elsewhere. In real time, WebKit moves the button on its spring in the 12 cases read, with its corner in place in every frame.

## The eight findings of the interrupted proof

| Finding | Answer |
| --- | --- |
| 1, a dialog leaves it open in WebKit | **Repaired.** The rows pass, and 7 fail in WebKit without the repair |
| 2, focus after a dialog | **Repaired** for an item's `click`, in the three engines. Reviewer-4 is what is left |
| 3, a long label | **Repaired.** The row fails in each engine without wrapping |
| 4, `Tab` with `zoom` in Firefox | **Repaired:** 2 rows fail in Firefox without it. The button's own size is now wrong there (reviewer-1) |
| 5, room beside the FAB | **Repaired** in `fab-menu.mdx` and the JSDoc |
| 6, the order of the items | **Repaired:** with all items together, 12 of 12 rows fail in each engine |
| 7, the witnesses of steps 1 and 2 | **Repaired:** they are in [`step-4-witnesses.txt`](../../fab-menu-1/checks/step-4-witnesses.txt) |
| 8, a visual row's title | **Repaired** |

## The baselines proposal #1194

**It can't be merged as it is.** It is recorded from `0b6c8e11f`, and only records changed since. The `baselines` pass read all nine images.

| Image | Result |
| --- | --- |
| `closed-ltr`, `closed-rtl` | **Approved** by the pass, read against Material's FAB pages |
| `open-forced-colors` | **Approved** by the pass, against no Material page, because none covers forced colors. The row has the timing of reviewer-2, but no wave shows in the image |
| `open-tertiary-ltr`, `open-tertiary-rtl` | **Held:** the press wave, reviewer-2 |
| `open-primary-ltr`, `open-primary-rtl` | **Held:** the press wave, reviewer-2 |
| `open-secondary-ltr`, `open-secondary-rtl` | **Held:** the press wave, reviewer-2 |

I viewed `closed-ltr`, `open-tertiary-ltr`, `open-primary-rtl` and `open-forced-colors`, and read the button's pixels in all nine. A new recording needs an inspection of its changed images only.

## Scope

**The affected files, unmutated,** run locally, one engine at a time: 86 files with the FAB menu's, the FABs', the menu's, the select's, the search view's, the tooltips', the bottom sheet's, `tests/core`, forced colors and every sweep. The visual files are left out.

| Engine   | Pass | Skipped | Expected to fail |           Fail |
| -------- | ---: | ------: | ---------------: | -------------: |
| Chromium | 5124 |      21 |                0 |              0 |
| Firefox  | 4760 |     373 |               11 | 1 (reviewer-3) |
| WebKit   | 4568 |     577 |                0 |              0 |

**`verify`** [52207477893](https://github.com/ausginer/material-x/actions/runs/52207477893) on the head fails on the nine visual rows alone, which have no baselines. 17013 rows pass. It ran Chromium only.

**Mutations: 55, each repeated in the three engines** ([output](checks/proof-2-mutations.txt)), on the rows that hold the changed behavior.

- **In every engine, 39 fail a row.**
- **In some engines only,** as the plan, the decision or the source says: `noReveal`, `revealNoZoom` in Firefox, `revealDrawn`, `noSilentClose`, `paddingMoves`, `noStyleRead`, `anchorClosedList` in WebKit, and `noGlyphForced` in Chromium (WebKit runs no forced-colors row).
- **In some engines only, with no contract that says so:** `noZ` is reviewer-5. `listTabStop` and `revealNoPad` fail in Firefox alone, and `microTab` in Chromium and WebKit alone. For these three, I found no wrong behavior, and the source needs each line where its row fails.
- **In no engine:** `originRTL` and `posVisibility` are reviewer-6. `noStartingStyle` and `noMaxWidth` changed nothing that I read, and are no defect.

**Read from the implementer's record, in the engine that it names, and not repeated:** `mx-fab` without its edge in forced colors, `anchor()` on the closed open part, no `popover` on the open part and its layer, the state `open` missing for the tooltip, the open button at the area's end by its own height, and a margin in place of the area's padding.

**Also read in the three engines, with no fault:** an `mx-menu` that an item opens, `Enter` and `Space` during the closing, two and three quick presses, `size` and `color` changed while it is open, a hidden host, `moveBefore()` (Chromium and Firefox), two FAB menus, slots forwarded by a wrapper, a very low window, a dialog around it that closes and shows again, an item added while it is open, and reduced motion.

**Not covered:** Safari itself, a screen reader, a touch screen, the site's rows, the Storybook page in a browser, and the size. Firefox and WebKit are Playwright's.

## Notes, not findings

- **An icon that isn't as large as the size's own.** `mx-fab` takes its size from its icon, so a `large` one with a 24px `<svg>` is 84 wide and not 96. In a FAB menu the host stays 96, and the closed FAB is at its start, so the button's trailing corner moves 12px at the opening (E12). No document says how large an icon must be.
- **A vertical writing mode.** The open part is far from the FAB in the three engines (E19). No document promises it.

## Outside the unit

**In Firefox, `mx-button` has the fault of reviewer-1.** With `zoom: 1.5` it is 124 wide, against 100 in Chromium and WebKit, and its corners are 30 in place of 20. This branch doesn't change `src/button/`, so `main` has it. I found no issue for it, and it is the architect's to open. I read no other component that registers a length.

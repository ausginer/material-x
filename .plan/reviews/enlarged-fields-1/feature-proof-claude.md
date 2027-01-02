# Icons and fields with every text enlarged: feature proof (#1344, #1347)

By the reviewer, on the coordinator's task, 2026-12-31.

**The [recheck](#recheck-of-the-repair) at `e988fa232` finds that #1347 r3 holds.** What comes before it is the proof as it was at `8920584b1`.

**Verdict at `8920584b1`: #1344 r0 holds. #1347 is not accepted at this head.** At the text's own size, a filled `mx-select` with a label drops by 43px in a row that a page aligns to the baseline (proof-1). Two other changes at that size need the architect's word (proof-2, proof-3), and proof-4 is on comments. The repair of the two places that r2 changes is still to come, and a recheck reads it.

- **Read at** `8920584b1`, the head of `material-x/enlarged-fields-1` and of #1355, against `1d0c92426`.
- **Contracts:** [#1344](https://github.com/ausginer/material-x/issues/1344) r0 and [#1347](https://github.com/ausginer/material-x/issues/1347) r2. The proof began at r1. The [report](../../enlarged-fields-1/enlarged-fields-report.md) is the implementer's.
- **Left to the recheck:** an input line height that the page sets, a page's own `::before` and `::after` (property 5), and their rows. The code of both changes, so neither has a finding here.
- **Not covered:** a real phone, enlarged text in Firefox and WebKit, whether the letters of a 40px outlined field touch, and the select's open menu, which the architect read for r2. An icon was read in the unit's three rows and in the fields, and not in other components.

## Findings

### A filled select drops by 43px in a row aligned to the baseline (proof-1, tier A)

- **Finding:** at the text's own size, the repair changes the baseline of a filled `mx-select` with a label.
- **Current behavior:** in a flex row with `align-items: baseline`, a filled `mx-text-field`, a filled `mx-select` and an outlined `mx-select` stand from 41, 41 and 40px at `1d0c92426`. At `8920584b1` they stand from 41, 84 and 40px, and the row is higher ([reading](checks/enlarged-and-baseline.txt)). An `inline-grid` select in a line of text moves in the same way.
- **Why it happens:** the field's baseline was the bottom edge of its container. The band's hidden line is now the first item of the select's first row, so the baseline is that line's. In the text fields the container has `order: -1` and stays first. An outlined select has no such line.
- **Why it is a problem:** property 4 says that a field is drawn as before, and this isn't one of its two exceptions. A page with a select beside a text field in such a row breaks with no change of its own.
- **Evidence:** the same in Chromium, Firefox and WebKit, with a value and at rest, with and without a leading icon ([boxes](checks/own-size.txt), [probe](probes/own-size.mts.txt)). No row of the suite reads it, and the visual rows pass.
- **Required property:** at the text's own size, each field has the baseline that it has at `1d0c92426`, also when its hidden lines are elements of the shadow tree.

### A raised label that is higher than one line moves up (proof-2, tier A, on the contract)

- **Finding:** a label whose content makes its line higher than the label's line height is drawn at another place at the text's own size.
- **Current behavior:** a label `Name<sup>*</sup>` stands 3.3px higher than before in Chromium, 3.1px in WebKit and 2.8px in Firefox, in the three elements, filled and outlined. One with an icon of 24px stands 0.5 to 0.8px higher, and one of two lines 15px higher.
- **Why it happens:** the label was placed by its bottom edge, and is now placed by its middle.
- **Why it is a problem:** property 4 has no exception for it. A required field with a raised asterisk is an ordinary use.
- **What speaks for the new place:** the label's middle is now on the middle of the band or on the outline, as properties 2 and 3 ask. Before, it was about 3px below. So the property may be wider than the unit needs, and this is the architect's to decide.
- **Required property:** property 4 names this case, or the label stays where it was.

### A page's `align-content` has no effect any more (proof-3, tier A, on the contract)

- **Finding:** a field whose height the page sets, with `align-content: center` of the page's own, fills that height instead of standing in its middle.
- **Current behavior:** with `block-size: 100px` and a supporting text, the container was 56px high, from 12 to 68px. It is now 80px high, from 0 to 80px. This is so in the three elements, filled and outlined, and in the three engines.
- **Why it happens:** the row `r` is `1fr`, so no free height is left to align.
- **Why it is a problem:** property 4 excepts `row-gap` and an odd line height alone. This is a page's style on the field's element too, and rarer, and nobody has ruled on it.
- **Required property:** property 4 names this case, or the page's alignment works as before.

### Four comments say what the code doesn't do (proof-4, tier C)

The agent `comments` found them, and I confirmed each in the code. A comment that the coming repair removes needs nothing.

- **`field.styles.css`, line 259:** _"The second row spans every column."_ It means the supporting text's row, which is now the fourth. The second row is `a`, which has a cell for each column.
- **`field.styles.css`, lines 82 to 84,** on the row `a`: _"In a select it is the value's line. In a text field it ends in the middle of the band and the value's first line together"_. In a filled select the row is 40px high, because it has the margins of the 24px line too. In a filled text field it ends at 20px, and the middle of the drawn band and line is at 28px. The sentence is true of the line heights alone, and doesn't say so.
- **`input.styles.css`, lines 24 and 25:** _"An icon higher than its size extends downward and moves no other part."_ With a trailing box of 40px, the container grows from 56 to 72px and the supporting text moves from 61 to 77px, as at `1d0c92426`. The comment in `field-enlarged.browser.test.ts`, lines 272 and 273, says the same.
- **`select.browser.test.ts`, lines 2915 and 2916,** on the arrow: _"It is a grid item at the start of the first row"_. It now spans two rows and is centered in them. The helper's result is still right, because the arrow and its margins fill both rows.

**Required property:** each comment is true of the code at its place.

## What holds

**#1344.** In the three rows, the glyph and the box keep their size at 200%, and the rows fail without `text-size-adjust`. The icons in the fields keep 24px at 200%.

**#1347 at 200%, in Chromium:** 48 cases, which are the three elements, filled and outlined, each plain, with icons and affixes, right to left, at rest, 100px and 180px high, and with a container height of 40 and of 72px ([boxes](checks/enlarged-and-baseline.txt)). I looked at the image of all of them.

- **Property 1:** at the default height the lines overlap by 2px. A filled field is 96px high and an outlined one 80px. A 40px outlined field is 64px high, with the value's line from 8 to 56px, as r2 says.
- **Property 2:** the label's middle is on the top edge in each outlined case. The gap has 4px on each side of the label, in right-to-left text too.
- **Property 3:** the icons, the arrow and the label at rest are in the middle of a field with one line.
- **Right to left:** the parts have the same heights, and their inline places are mirrored.
- **A height that the page sets:** the label, the first line and the icons stay at the top, and the container takes the rest, as at 100%.

**#1347 at the text's own size:** 614 cases of mine in each engine, at a device scale of 1 and of 1.5, between a build of `1d0c92426` and one of the head ([differences](checks/own-size.txt)). They have six zooms from 0.9 to 1.75, six line heights, rows aligned to the baseline, stretched rows, labels with other content, and 29 styles of a page.

- **Zoom and line heights** move no part by more than 0.3px.
- **Findings:** proof-1 to proof-3.
- **`row-gap`** separates the rows, as r2 accepts.
- **Three differences that I don't report as findings:** a supporting text's row gap of a negative length now applies, where it was invalid. A filled text field with a container height of 16px, less than its line, is 20px high. In a vertical writing mode, where the raised label already moved along the wrong axis, it moves to another place.

**The undrawn box of a select's value** ends at its line and not at the container's bottom when the page sets the height, as the report says. A page that draws `::part(field)` sees it. The container still takes the press there.

**The consumers of the shared sheets** are the text field, the multiline text field and the select alone.

## Outside the unit

**A single-line field whose height the page sets draws its value lower than its prefix,** because the input's box is stretched and the browser centers the text in it. With `block-size: 100px` and a supporting text, the box is from 24 to 72px and the prefix stays at the first line. It is the same at `1d0c92426`, so it is a proposal for the architect and not a finding on this unit.

## Runs

**The affected files, unmutated,** one engine at a time: the files of the fields, the select and the icon, and those of the rules that every component follows, without the visual ones.

| Engine   | Passed | Skipped | Failed |
| -------- | -----: | ------: | -----: |
| Chromium |   2715 |       7 |      0 |
| Firefox  |   2382 |     340 |      0 |
| WebKit   |   2145 |     577 |      0 |

**`verify` passed on this head** ([run](https://github.com/ausginer/material-x/actions/runs/52892929106)), its visual rows included, so no image changes, as the implementer expected. The unit has no baselines proposal, and no inspection is owed. The run has no Firefox and WebKit jobs.

**Mutations that I repeated** ([rows](checks/mutations.txt)). In Chromium I ran five files, and in the other two engines three of them, so the numbers aren't comparable between engines.

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| No hidden line for the band | 69 | 6 | 6 |
| No hidden line for the text field's icons | 24 | 4 | 4 |
| The band's row grows for a higher icon | 2 | 2 | 2 |
| The arrow in the row `a` alone | 18 | not run | not run |
| The icon without `text-size-adjust` | 3 | no row there | no row there |
| The outlined label raised by a length | 9 | no row there | no row there |
| The filled label raised by a length | 21 | no row there | no row there |

The rows of the last three run in Chromium alone, as both contracts say. The report's other mutations are read from the implementer's record.

## Comments and JSDoc

The agent `comments` read `field.styles.css`, `outlined.styles.css` and `utils.ts` of the shared field styles, `icon.ctr.css`, the select's and the multiline field's `main.styles.css`, `input.styles.css`, the four templates, `enlarged-text.fixtures.ts` and `field-enlarged.browser.test.ts`. It read the two `outlined/tokens.ts` and `icon.browser.test.ts` in the diff only, and `select.browser.test.ts` in part. It found no lost condition. The unit rewrites no JSDoc. The growth report:

```
No JSDoc of an exported declaration or its member changed.
```

I don't report its fifth candidate, _"A hidden box takes no press."_ The sentence gives the reason for a choice that the code makes there.

## Recheck of the repair

By the reviewer, on the coordinator's task, 2027-01-01.

**Verdict: #1347 r3 holds at `e988fa232`, and #1344 r0 still does.** `proof-1` and `proof-4` are repaired, and nothing that the proof accepted is lost. Two findings are left, and neither is about what the code draws: a comment that the repair made false (`proof-5`), and the contract's words on two rare cases (`proof-6`).

- **Read at** `e988fa232`, the head of #1355, for the repair `e114ea60b..e988fa232`. The old build is that of `1d0c92426`.
- **Contract:** #1347 r3, with the architect's [ruling](../../enlarged-fields-1/feature-proof-ruling.md). The code of #1344 hasn't changed, and I ran its file again.
- **Not covered:** a real phone, enlarged text in Firefox and WebKit, whether the letters of a 40px outlined field touch, and the select's open menu.

### The findings of the recheck

#### A comment gives the page a pseudo-element that is the select's arrow (proof-5, tier C)

- **Finding:** `field.styles.css`, line 199, says: _"The host's own pseudo-elements are the page's."_
- **Why it is wrong:** the select uses this sheet too, and its `:host::after` is the arrow (`select/styles/default/main.styles.css`, line 67). Property 5 leaves that one out for the same reason.
- **Required property:** the comment is true of the select too.

The agent `comments` found it, and I confirmed it in the code.

#### The contract doesn't name two rare cases (proof-6, tier A, on the contract)

Neither case asks for a change of the code.

- **A page's `::before` or `::after` that stays in the flow,** in a field with a supporting text. The grid gives it a row below that text. The row was 4px lower at `1d0c92426`, because the `row-gap` applied there too, so the field is now 95px high and was 99px. This is so in the three elements and the three engines. No part of the field moves, so property 5 holds, but property 4 has no exception for it.
- **An input line height of 16px in `mx-text-field`.** The browser makes an `<input>` no lower than its font's own line, 19px here. So the container is 3px higher at 100%, and the icons and the label at rest stand 1.5px above the middle at 100% and 3px at 200%. At 100% the icons and the label at rest are as far off at `1d0c92426`. Property 3 says that it holds at _each_ line height. From 18px up it holds within 0.6px.

**Required property:** properties 3 and 4 are true as they are written.

### What the repair had to do

- **`proof-1`: repaired.** In a row aligned to the baseline, the filled text field, the filled select and the outlined select start at 41, 41 and 40px, as at `1d0c92426`. I read 36 such rows for each element, filled and outlined. They are flex rows, grids and lines of text, with and without a label, a value and an icon, disabled, right to left, 40 and 100px high, and with an input line height of 30px. No field and no text beside one moves, in the three engines ([differences](checks/recheck-own-size.txt)).
- **`proof-4`: repaired.** The four comments, and the one in `field-enlarged.browser.test.ts`, are true of the code.
- **An input line height of the page's own: holds.** From 18 to 40px, at 100%, 130% and 200%, the middles of the label, the icons and the arrow are where properties 2 and 3 say, with a value and at rest ([boxes](checks/recheck-enlarged.txt)).
- **The hidden lines, property 5: holds.** An absolutely positioned `::before` or `::after` of the page is visible and moves no part, at 100%, 130% and 200%. At the text's own size, a page's `content: none` on either, and a reset of the `::before`'s box size, margin and line height, change nothing in the three engines.

### What the proof accepted, read again

**At 200%, in Chromium:** the 48 cases of the proof have the same boxes, and I looked at the image of all of them. A 40px outlined field is 64px high, with the value's line from 8 to 56px.

**At the text's own size:** 858 cases in each engine, which are the proof's 614 and the new ones on the baseline and the page's pseudo-elements. What moves by more than 0.35px is what property 4 excepts, the first case of `proof-6`, and boxes that aren't drawn.

### The two things that the implementer named

- **`label-text.line-height` has left the fields' packages: no coverage is lost.** It was a private property, so no page could set it. The label's row in `text-field.spec` now reads the input's line height, and a new row reads the label's against Material's own token. With a label line of 20px, both fail, in the three engines.
- **The pixels that differ in Chromium are the browser's own.** I drew 16 cases with an icon button four times with each build. The old build differs from itself in 24 of 96 pairs, the new one from itself in 18 of 96, and the two from each other in 50 of 256, by at most 42 pixels. The same cases with an icon in place of the button never differ.

### Runs of the recheck

**The affected files, unmutated,** one engine at a time, while other sessions loaded the machine. They are the files of the fields, the select and the icon, and all browser files at the root of `tests/`, without the visual ones. That is more files than the proof ran.

| Engine   | Passed | Skipped | Failed |
| -------- | -----: | ------: | -----: |
| Chromium |   3283 |      18 |      0 |
| Firefox  |   2936 |     365 |      0 |
| WebKit   |   2934 |     365 |      2 |

The two that failed are in `parent-child-sequences.browser.test.ts`, on the tabs and the chip set, which the unit doesn't touch. That file alone then passed in WebKit, all 11 rows.

**`verify` passed on this head** ([run](https://github.com/ausginer/material-x/actions/runs/53065483050)), its visual rows in Chromium included, and has no Firefox and WebKit jobs. The unit has no baselines proposal, and no inspection is owed.

**Mutations that I repeated,** in `field-enlarged` and `text-field.spec` ([rows](checks/recheck-mutations.txt)):

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The hidden lines on the host's own pseudo-elements | 12 | 12 | 12 |
| The select's hidden lines before its container | 2 | 2 | 2 |
| No hidden line for the band | 38 | 2 | 2 |
| No hidden line for the text field's icons | 16 | 4 | 4 |
| The label scales from its bottom edge | 56 | 8 | 8 |
| A line height of 24px for the label | 6 | no row there | no row there |
| A line height of 20px for the label | 20 | 8 | 8 |

The rows of enlarged text run in Chromium alone, as the contract says, and that is the difference between the engines. Each row that r3 adds fails with its witness. The report's other mutations are read from the implementer's record.

### Comments and JSDoc of the repair

The agent `comments` read, from `e114ea60b` to `e988fa232`, `field.styles.css`, `input.styles.css`, the select's `main.styles.css`, `notched-outline.ctr.css` and the two templates whole, and `utils.ts` and the three test files in part. It found no lost condition. The repair rewrites no JSDoc. The growth report:

```
No JSDoc of an exported declaration or its member changed.
```

I don't report its second candidate, that content higher than an icon _"can make the container higher"_. It is true, and `proof-4` asked for it.

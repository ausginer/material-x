# The floating toolbar's whole shadow (#949, #983): feature proof

**Files were read at:** `87f4f16dc` (`material-x/floating-shadow-1`, in slot m, clean), the head of #983. **Diff reviewed:** `origin/main...87f4f16dc`, from `55f1570bb`.

**Governing records:** [#949](https://github.com/ausginer/material-x/issues/949) r1, the [plan](../floating-shadow-plan.md), [`repo:RD-198`](../../decisions/RD-198.md) property 6 and [`repo:RD-161`](../../decisions/RD-161.md) property 3.

**Verdict: the implementation meets #949's properties 1 to 3 and the plan's six, in the three engines. I found no defect in the component.** Two findings of tier C are for the architect: one on the plan's text, one on the visual fixture. Neither blocks the unit.

**Acceptance waits for `verify`.** It fails on this head on the four images that #985 replaces, so #985 has to merge and `verify` has to pass after it. Property 4 of the issue, the sentence in `architecture.md`, is still open. The plan gives it a pull request of its own, and #983 says `Refs #949`.

## Scope

**Covered:** the whole diff, the four images of #985, `verify`'s run on the head, and a trial merge with `origin/main` at `c0c661a77`, which has no conflict.

**Not covered:** Safari itself, and the visual rows locally, which are CI's. The forced-colors file is skipped in WebKit, so the container's forced-colors edge is read in Chromium and Firefox only.

## Properties

| Property | Reading |
| --- | --- |
| Plan 1, #949 1: the container paints three layers | **Holds.** One pixel under the container on white, the red channel is 168 in Chromium, 165 in Firefox and 168 in WebKit. It was 223, 220 and 222 on `main` ([the architect's readings](../../elements-record-1/checks/floating-shadow.txt)). The vibrant toolbar reads the same, and the vertical one within 3. The row fails on `main`'s toolbar and without the `box-shadow`. |
| Plan 2, #949 2: the documented rule removes the whole shadow | **Holds.** With the rule, every pixel read is 255 in both layouts. The row holds on `main`'s toolbar and fails when pseudo-elements paint the layers. |
| Plan 3, #949 3: a row that expects a layer fails when its pseudo-element isn't generated | **Holds.** Without the `content`, 32 rows fail, the same ones in each engine: the FAB's, the elevated button's, the elevated chips', the interactive cards' and the interactive list items'. See the first finding for the plan's wording. |
| Plan 4: the container is over the next item in a flex or grid container | **Holds.** The shadow is painted over a white next item in a flex column and in a grid. Without `position: relative` it is gone in both, and the row fails. |
| Plan 5, `RD-161` 3: no element has the class `host` | **Holds,** read in the template, the sheets and `tokens.ts`. |
| Plan 6: nothing else changes | **Holds.** The affected files pass. The forced-colors image of the floating toolbar and the docked toolbar's images still match in CI. |

## `verify` and the runs

- **CI:** run [51106193734](https://github.com/ausginer/material-x/actions/runs/51106193734), on `87f4f16dc`. The `chromium` job has 4 failed rows of 15158, all in `toolbar.visual.browser.test.ts`: the standard, vibrant, vertical and right-to-left floating toolbars. No other row fails, and the `verify` job fails with it. The `firefox` and `webkit` jobs pass, the affected files included.
- **Local, Chromium, unmutated:** 921 rows in 10 files pass.
- **Mutations repeated in the three engines:** no `box-shadow` on the container; `main`'s toolbar source; that source with generated pseudo-elements; no `content` in the five sheets, together; no `position: relative`; and the same with the row in a block container, which survived for the implementer. Every engine gives the same rows.
- **The survivor is equivalent for a block container.** The probe reads the same pixels there with and without `position: relative`, in each engine, as the plan's amendment 1 says.
- **Read from the implementer's record:** the ambient layer left out of the list, and no `--_level` on the host.

The readings are in [`checks/feature-proof.txt`](checks/feature-proof.txt), and the probe in [`probes/feature-proof.browser.test.ts.txt`](probes/feature-proof.browser.test.ts.txt).

## Findings

### Two general statements in the plan aren't true (C), `reviewer-1`, for the architect

- **Current contract:** plan property 3 says that the one function serves four readers, _"which are all the places that read an elevation layer from a pseudo-element"_, the card's row in `default-keywords.browser.test.ts` among them. _Rejected_ says of the shared elevation sheet: _"Every other user of that sheet is a native container"_.
- **What the tree has:**
  - `drawn` in `tests/private-properties.browser.test.ts` also reads the `box-shadow` of every `::before` and `::after`, those of a button in a lifted list item among them, and doesn't use the function. The no-shadow rows of the navigation bar, the navigation rail and the top app bar read them too.
  - The card's row in `default-keywords.browser.test.ts` passes without the interactive cards' `content`. It compares a card without `variant` with a `filled` one, and both lose the boxes.
  - `mx-card`, `mx-menu` and `mx-list-item` adopt the shared sheet, and they are host boxes. Only the sheet's `.host` rules serve native containers alone.
- **Why it is a problem:** the next reader of the plan takes the search as complete and that row as a guard. The issue's property 3 says _"a row that reads"_, and the plan narrows it to a row that expects a layer. The narrowing is sensible, because the rows above compare or expect no shadow, so none hides a missing layer. But the issue is the contract, and it still has the wider words.
- **Evidence:** the `P3-nocontent` run, where `default-keywords.browser.test.ts` is the one file of six that passes, and the imports of `elevation.css.ts`.
- **Required property:** the plan's statements match the tree, and the issue and the plan ask for the same property 3.

### The visual rows' frame cuts off the end of the new shadow (C), `reviewer-2`, for the architect

- **Current contract:** `render` in `toolbar.visual.browser.test.ts` gives the frame a padding of 16px, and says: _"The frame gives the floating toolbar's elevation room in the shot."_
- **What happens:** the ambient layer is 9px down with a blur of 12px, so the shadow ends about 21px under the container. In the standard, vibrant and right-to-left images, the last row of pixels is still shadow: its darkest red value is 252, and 255 is none. On `main`, the one layer ended inside the frame. The plan doesn't mention the frame.
- **Why it is a problem:** the comment is no longer true, and the images don't hold the last 5px of the shadow. What is missing is too faint to see, and the elevation row reads the layer's whole value, so no regression passes unseen today.
- **Evidence:** the last section of [`checks/feature-proof.txt`](checks/feature-proof.txt). The `baselines` pass saw it too, and didn't hold an image for it.
- **Required property:** the frame holds the whole shadow, or the comment says what it leaves out. A larger frame changes the images again, so it matters to #985 only if the architect chooses it.

## The plan's scope

The coordinator asked where the plan is wrong or too wide.

- **Wrong:** the two findings above. Amendment 1 had already corrected the reason for `position: relative`.
- **Not too wide.** Property 4 isn't in the issue, but it keeps what `main` does, and the probe shows that the shadow is lost without it. The stricter chip row is needed: its old form passed with one visible layer.
- **One change has no effect on what a row catches:** `default-keywords.browser.test.ts` reading through the new function. It is harmless.

## Baselines: #985

The `baselines` pass read #985 at `d82f949db`, recorded from `d346803f8`. The two commits after that one change only records. The proposal changes four images and adds none, and they are the four that fail in CI. **The pass approves all four.** I viewed each beside its old version and saw nothing to hold.

| Image | What it shows | Result |
| --- | --- | --- |
| `floating-toolbar-standard` | The horizontal toolbar, with the FAB at the right and the full shadow | Approved |
| `floating-toolbar-vibrant` | The same in the vibrant colors | Approved |
| `floating-toolbar-vertical` | The vertical toolbar, with the FAB below, painted over the shadow | Approved |
| `floating-toolbar-rtl` | The mirrored toolbar, with the FAB at the left | Approved |

In all four, the size is the same and every changed pixel is darker. The pass read them against `m3-spec/pages/components/toolbars.md` and its figures `specs-5`, `specs-6`, `specs-10`, `guidelines-4`, `guidelines-23` and `guidelines-39`. It only searched the pages of the icon buttons and the FAB, which are unchanged in the images.

## Recheck at `54c4e3fe7`

**Files were read at:** `54c4e3fe7` (`material-x/floating-shadow-1`, in slot m, clean), by a second reviewer session. **Diff reviewed:** `499ae1655..54c4e3fe7`, which is the architect's one commit and the merge of `main` at `be900149d`. **Contract:** #949 r2 and the plan with its amendment 2.

**Verdict: both findings are answered, and the reasons hold. I found no defect in the component or in the tests.** One new finding of tier C is on a sentence of the plan. It doesn't hold the unit up.

**Acceptance still waits for `verify`.** Its run on this head, [51310130625](https://github.com/ausginer/material-x/actions/runs/51310130625), was queued when I read it, and the four images fail until the owner merges #985.

### The answers

| Answer | Reading |
| --- | --- |
| `reviewer-1`: property 3 is for the rows that expect a visible layer | **Holds.** The plan and #949 r2 now ask for the same thing. I searched the tests for every reading of a `box-shadow`: each row that expects a visible layer from a pseudo-element uses the function. _Rejected_ is right about `mx-card`, `mx-menu` and `mx-list-item`. The new finding is on the list of the other rows. |
| `reviewer-2`: a corrected comment and no larger frame | **Holds.** See below. |
| The first proof was wrong that reading through the new function in `default-keywords.browser.test.ts` _"has no effect on what a row catches"_ | **He is right.** With the interactive card's boxes generated only under `:host([variant])`, the rows of `mx-button-card` and `mx-link-card` fail in the three engines. With that file of `55f1570bb`, they pass in the three. This corrects the last item of _The plan's scope_ above. |

### The frame

- **The fact is true.** The comparator counts a grey of 252 against white and doesn't count 253. In the standard, vibrant and right-to-left toolbars, the darkest channel outside the 16px frame is 253, and in the vertical one it is 255. With that part of the shadow removed, the comparator counts no pixel in any of the four.
- **The reason holds.** I changed the shadow in 12 ways: a layer left out, the ambient layer moved, blurred, or made fainter, every layer 10% larger, and a fourth layer lower down. In each of the four toolbars, the comparator counts every change inside the 16px frame. The smallest changes give the same count in a frame of 40px. So a larger frame would catch none of these changes that the 16px frame misses, and it would change five images.
- **The new comment is true** in each part: 5px, under the container, and less than the comparator counts.

### The merge of `main`

The merge commit's tree is the one that Git makes without a conflict. The merge changes no file of the toolbar, the FAB, the shared elevation sheet or their tests. It does change the interactive cards' core and their spec file, and those rows pass. After the merge, the only file outside `.plan/` that changes is `toolbar.visual.browser.test.ts`, by its comment.

### The runs

- **Local, Chromium, unmutated:** 1137 rows in 12 files pass, the affected files among them.
- **CI, Firefox and WebKit:** pending on this head. Run [51300406388](https://github.com/ausginer/material-x/actions/runs/51300406388), on `499ae1655` merged into `main` at `c0c661a77`, passes in both, the affected files included. Its `chromium` job fails on the four images only. Between that tree and this head, only records, documentation and that comment change.
- **Mutation repeated in the three engines:** the interactive card's boxes only under `:host([variant])`, with the new and the old test file. The remediation changes no other mechanism, so the first proof's mutations stand.
- **Not run:** the visual rows locally, which are CI's.

The readings are in [`checks/feature-proof-recheck.txt`](checks/feature-proof-recheck.txt), and the probe in [`probes/frame-cut.browser.test.ts.txt`](probes/frame-cut.browser.test.ts.txt) and [`probes/frame-cut-compare.ts.txt`](probes/frame-cut-compare.ts.txt).

### Baselines

#985 is still at `d82f949db`, the commit whose four images the first proof approved, and it merges into this head without a conflict. The remediation changes no image, so I launched no new pass.

### Finding

#### The plan's list of the rows that pass without the boxes isn't exact (C), `reviewer-3`, for the architect

- **Current contract:** property 3 says _"A row that expects no visible layer passes without the boxes"_, and then _"These are the rows"_, with a list.
- **What the tree has:**
  - Four rows that expect no visible layer fail without the boxes: _"should draw mx-card's shadow"_ for the filled and the outlined `mx-button-card` and `mx-link-card`. They expect three transparent layers, and a box that isn't generated reads as `none`.
  - The list leaves out the row of property 2, _"should draw no layer of its elevation with the documentation's rule for a toolbar without a shadow"_. It expects no layer, reads through the function, and passes with no boxes.
- **Why it is a problem:** the list reads as complete, and the general sentence is too strong. Nothing is hidden by it: the four rows are stricter than the plan says, and property 2 has its own witness. #949 r2 says that such a row _"may pass"_, which is true.
- **Evidence:** the run `P3-nocontent` in [`checks/feature-proof.txt`](checks/feature-proof.txt), and the rows, read.
- **Required property:** the plan's sentence and list match the rows.

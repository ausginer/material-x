# A button's height above its size's — plan

**Planned 2026-12-03 by the architect, on `material-x/button-height-1`,** for #463, requested by the coordinator. Read at `origin/main` `3af840896`, with #463 at revision 0. No decision states #463's properties, and this plan mints none. #463 is amended to revision 1 with it: property 2's witness gains a row on a wrapped label ([below](#the-amendment-of-463)). The labels `BH-…` are local to this plan. **Ready for the implementer.** Nothing waits on the owner.

**#467's closure acceptance is recorded here,** at `98ed17e4e`, where `verify` passed ([record](#closure-acceptance-of-467-on-2026-12-03)).

## The answer in short

- **The cap stays, and reads the height that the padding reads.** `.host`'s `max-block-size` is `--md-button-container-height`, with the size's container height as its fallback, as the padding and the full shape already have it.
- **With the property unset,** nothing changes: the cap is the size's container height, as on `main`.
- **With it set,** the box is the value, above the size's height as below it. A label that wraps keeps the button at that value, as an unset button keeps its size's height, so #294's behaviour is the same at every height.
- **Not removing the cap:** it is what keeps a button with a wrapped label at its height, and a stretching flex container from stretching a button. Without it, both would grow the button.

## Inputs

#463 r0; #294 (`repo:RF-148`, open, its Q1 unanswered); `RD-95` and the touch-target plan's ruling on the report's two questions; at `3af840896`: `button/styles/default/main.styles.css`, `ButtonCore.ts`, `IconButtonCore.ts`, the six elements' JSDoc, `button-group/styles/connected/main.styles.css`, `button/styles/split/main.styles.css`, `tests/button/button-label-breaks.browser.test.ts`, `tests/button/button.spec.browser.test.ts`, `tests/button/button.override.spec.browser.test.ts` and `tests/core/press-target.spec.browser.test.ts`; the container heights in the touch-target unit's [store reading](../touch-target-1/checks/store-sizes.txt): 32 at `xsmall`, 40 at `small` and 56 at `medium`, for the button, the icon button and the split button alike.

## Readings

All of them are read from the source at `3af840896`. Nothing was run.

1. **One sheet sets the height of every button.** The default sheet that `ButtonCore` adopts gives `.host` `box-sizing: border-box`, a block padding of half of `--md-button-container-height`, or the size's container height without it, less the larger of the icon size and the label's line height, and `max-block-size: var(--_container-height)`. `mx-icon-button`, `mx-switch-icon-button` and the split button's two parts have the same `.host` and the same sheet. No other sheet of the six elements sets a block size; the split button's sheet sets none.
2. **What the cap does today:**
   - With one line of label, the box is the padding and the line, which is the property's value, or the size's container height. The cap changes nothing until the value is above the size's height. Then the box stops at the size's height, or at the padding alone when that is taller, as #463 says.
   - **With a label that wraps** (#294), the content box is as high as its lines, and the cap keeps the box at the size's container height. The lines are drawn above and below it.
   - **In a flex container that stretches,** `.host` is the flex item, because the host is `display: contents`. The cap keeps a stretched button at the size's height.
3. **No row reads the height of a button whose label wraps.** `button-label-breaks.browser.test.ts` reads the lines and the width. `button.spec.browser.test.ts` reads the height with one line. #463 r0's witness for property 2 names only these rows, so a repair that removed the cap would pass them and change #294's behaviour.
4. **No visual row, story or page sets the property.** Only `tests/core/press-target.spec.browser.test.ts` does, at 24px and at 64px. Its 64px case reads a `large` button because of the cap, and its comment says so.

## Design

### BH-D1 — The cap

`.host`'s `max-block-size` is the same height that the padding and the full shape compute from: `--md-button-container-height`, falling back to the size's container height. How the sheet shares that value between the three declarations is the implementer's. The sheet's header comment on `--md-button-container-height` says that the property also sets the cap.

What follows, for a value at least the larger of the icon size and the label's line height:

- **One line of label:** the box is the value, above or below the size's height (#463 property 1).
- **A label that wraps:** the box is the value, and the lines are drawn outside it, as #294 says of an unset button. On `main`, a value below the size's height gave a box between the value and the size's height, depending on the lines. After the repair it is the value. A button whose height a page sets keeps that height, as an unset button keeps its size's. #294's Q1 decides what any button does with a wrapped label.
- **A stretching flex container:** the button stays at the value.

**A value below the larger of the icon size and the label's line height** is outside #463's properties. The box is then the value, and the label's line is taller than it. On `main` the box was the line's height. A page that sets a height below its own label's line asks for this. No row reads it, and the sheet doesn't guard against it (`CONTRIBUTING.md`: a library written for a truthful developer).

### BH-D2 — Nothing else changes

- The JSDoc's _"Overrides button height."_ becomes true and stays as written. No page or story changes.
- `mx-connected-button-group`'s `--_shape-full` on its own host is overridden by each member's, which already reads the property. The group and the split button's sheet don't change.
- `ButtonCore.ts` and `IconButtonCore.ts` don't change.

## Rows

The rows name no engine, and CI runs each in Chromium, Firefox and WebKit. Each witness removes or reverts the mechanism.

- **BH-T1, property 1** (`tests/button/button.override.spec.browser.test.ts`, or a file beside it that covers the six elements): for each of `mx-button`, `mx-link-button`, `mx-switch-button`, `mx-icon-button`, `mx-switch-icon-button`, and the leading and trailing buttons of `mx-split-button`, at the default size and at `xsmall`, with `--md-button-container-height` at 64px, the box's block size is 64. The property is set on the element: on the split button, not on its parts. The oracle is the literal, as the file's comment says, and it is above both sizes' container heights. **Witness:** with the cap at the size's container height, which is `main`'s sheet, each row fails, with 44 or 40 at the default size. The rows also fail on `main` unmutated.
- **BH-T2, property 2's wrapped label** (`tests/button/button-label-breaks.browser.test.ts`): for `mx-button`, `mx-link-button` and `mx-switch-button`, a label of several words that wraps in a container narrower than it, the property unset, at the default size: the box's block size is the size's container height. With the property at 64px: 64. The row's comment names #294 as the owner of what a wrapped label does: its Q1 changes the row when it changes the behaviour. **Witness:** with the cap removed, each row fails, because the box grows with the lines.
- **Property 2's unset height:** `button.spec.browser.test.ts`'s rows and `button-label-breaks.browser.test.ts`'s rows pass unedited.
- **Changed:** `tests/core/press-target.spec.browser.test.ts`'s 64px case reads the default size, as the touch-target plan first asked, and its comment on the cap goes. Its two rows then show the target follow a box that the property raises above its size's height. The 24px case doesn't change.

## Baselines

None changes. No visual row sets the property, and with it unset the cap is the same. The pull request doesn't carry `record-baselines`.

## Engines

The mechanism is `max-block-size` with a custom property and a fallback, which no engine implements differently. The implementer runs Chromium and the witnesses there. CI runs the rows in the three engines. The unit is small and asks for no feature proof. If the coordinator routes one, it follows the rule as written.

## Stopping boundary

The implementer stops and returns to the architect if:

- a row that passes on `main` fails, other than the press-target spec row's 64px case;
- a visual row fails;
- BH-T1 or BH-T2 needs an engine condition, or reads a different height in one engine.

## Size

No limit applies before the first release (`repo:RD-24`). The implementer reports Brotli for `button/button` and `complete`, by composition (`CONTRIBUTING.md` §15).

## What the unit delivers

On one pull request, with `Closes #463`:

- the cap of BH-D1, with the sheet's header comment;
- BH-T1, BH-T2 and the press-target spec row's change;
- a short report in this directory, with the witnesses' readings and the sizes.

## Out of scope

- **#294** (`repo:RF-148`): what a button does with a label that wraps. BH-T2 holds today's behaviour, and #294's repair changes that row.
- A value below the larger of the icon size and the label's line height (BH-D1).
- `--md-fab-container-height`: the FAB has no cap.

## The amendment of #463

**Revision 1, by the architect, with this plan.** #463 r0's witness for property 2 named only rows that no removal of the cap fails (_Readings_, item 3). Property 2's witness gains BH-T2's row: a wrapped label's box keeps the size's container height with the property unset, and the value with it set. The body also names this plan under _Evidence_. Nothing else in the body changes.

## Closure acceptance of #467 on 2026-12-03

**Accepted by the architect at `98ed17e4e`, where `verify`'s run 47158709397 passed,** on the coordinator's task. #467 implements this plan and closes #463 at revision 1. It merged on 2026-12-03 as `3d15cd7d9`. The acceptance was given before the merge, on the condition that `verify` passed on that head, and the coordinator read the run. Before the merge the branch merged `main` as `1b71b9129`, which carries the branch's diff from `98ed17e4e` unchanged and adds only `main`'s commits, and `verify`'s run 47169304192 passed there. The record was written after the merge: a commit on `material-x/button-height-1` would have moved the head and restarted `verify`.

- **The head** is this plan's commit, `7db226c60`, and the implementation, `98ed17e4e`. The plan doesn't change.
- **BH-D1:** the default sheet's `:host` names the height once as `--_height`, and the full shape, the block padding and `.host`'s `max-block-size` read it. The header comment on `--md-button-container-height` says that it sets the cap. The name collides with nothing. `mx-linear-progress-indicator` reads a `--_height` that its own token sheet declares on its host, and no button token set has a `height` token.
- **The rows:** BH-T1 in `button.override.spec.browser.test.ts`, and BH-T2 in `button-label-breaks.browser.test.ts`, whose unset row's oracle is the same button's one-line box, which `button.spec.browser.test.ts` holds at the size's container height. The press-target spec's 64px case reads the default size. No baseline changes, and the pull request doesn't carry `record-baselines`.
- **What the acceptance rests on:**
  - the reviewer's [feature proof](../reviews/button-height-1/feature-proof-claude.md), with no findings: 116 of 116 rows in each engine, `main`'s cap failing 18 rows in each, the cap removed failing BH-T2's 6, and a probe of seven cases at five sizes with the same box heights in the three engines;
  - the implementer's [report](button-height-report.md);
  - this reading of the head. I ran no tests myself. `verify`'s run on the head verified the engines.
- **Not a finding:** an `mx-icon-button` or `mx-switch-icon-button` holding a text span instead of an `mx-icon` is 36px high unset, on `main` too, and 60px at 64px. Its content is the span's 20px line rather than the 24px icon that the padding assumes. The slot takes icon content, the page's example and the rows use `mx-icon`, and the sheet doesn't guard content outside that (`CONTRIBUTING.md`: a library for a truthful developer).
- **Owed:** nothing for this unit. #294 owns what a wrapped label does, and changes BH-T2 when it changes that.

## Revisions

- **2026-12-03** — written, with #463 amended to revision 1.
- **2026-12-03, #467's closure acceptance** ([above](#closure-acceptance-of-467-on-2026-12-03)), recorded here on the coordinator's direction after the merge. Nothing else in the plan changed.

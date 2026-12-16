# The documentation of how a page opens a menu

**Planned 2026-12-15 by the architect, on `material-x/menu-docs-1` from `origin/main` at `98a52abcc`,** on the coordinator's task. The unit is #428, #771, #772 and #774, on this branch, with one pull request. Their bodies are the contract, with [`repo:RD-179`](../decisions/RD-179.md), which supersedes `RD-171`. The unit changes documentation, stories, JSDoc and rows, and no code that a page runs.

## Why #772 is in the unit

It is the same subject, which is what a page has to know so that a popover is at its anchor. It is small, it has no row, and no open branch changes its four files. By itself it would cost a branch, a run of `verify` and a review for a few sentences. It waits for nothing here and blocks nothing.

## The pattern

The readings are of these listeners. The names are the page's.

```css
#share::part(impl) {
  anchor-name: --share;
}
#share-menu {
  position-anchor: --share;
}
```

```js
const button = document.getElementById('share');
const menu = document.getElementById('share-menu');
let wasOpen = false;

// A press closes an open menu before its `click`.
for (const type of ['pointerdown', 'keydown']) {
  button.addEventListener(type, () => {
    wasOpen = menu.matches(':popover-open');
  });
}

button.addEventListener('click', () => {
  if (!wasOpen) {
    menu.togglePopover({ source: button });
  }
  wasOpen = false;
});
```

For the split button, the last listener is for `secondaryaction`, and one more sets `open`:

```js
menu.addEventListener('toggle', (event) => {
  splitButton.open = event.newState === 'open';
});
```

Another form that has `RD-179`'s properties is as good. The reset at the end is for a `click()` with no pointer and no key after a press that closed the menu. `RD-179` states the limit of the note.

## Readings

The [probe](probes/second-press.browser.test.ts.txt) presses a native button, the chip, the button, the icon button and the split button's trailing button, with each way of opening a menu ([readings](checks/second-press.txt)). A [first form](probes/second-press-first-guard.browser.test.ts.txt) of the guard, with `pointerdown` alone, lost an `Enter` ([readings](checks/second-press-first-guard.txt)).

| Way of opening | After a second press with a mouse, in the three engines |
| --- | --- |
| Native button, `popovertarget` or `commandfor` | The menu closes and opens again. The defect is #786's |
| `click` or `secondaryaction`, `showPopover({ source })` | The menu closes and opens again |
| The same, `togglePopover({ source })` | The menu closes and opens again |
| The pattern above | The menu closes |

The probe also reads the split button's whole pattern in one run: the placement at the part `impl` with `source` set, the leading button's press, which opens nothing, `aria-expanded` before, during and after, and focus on the trailing button after <kbd>Escape</kbd>.

## The work

| File, under `packages/material-x/` | Change | Finding |
| --- | --- | --- |
| `src/menu/menu.mdx`, _Opening and placement_ | The package's buttons, with the rule and the listeners in snippets. The paragraph on a page's own placement rules | #428, #771 |
| `src/menu/menu.ts`, JSDoc | **Opening.** and **Placement.** | #428, #771 |
| `src/chip/assist-chip.mdx`, _Opening a menu_ | The listeners, and the sentence on `source` | #428, #771 |
| `src/chip/assist-chip.stories.tsx`, `WithMenu` | The listeners | #428 |
| `src/button/split-button.mdx` | The section _Opening a menu_, and the delta | #774 |
| `src/button/split-button.stories.tsx` | The story `WithMenu` | #774 |
| `src/tooltip/tooltip.mdx`, `src/tooltip/rich-tooltip.mdx`, `src/tooltip/tooltip.ts`, `src/tooltip/rich-tooltip.ts` | Where `position` goes | #772 |
| `tests/menu/menu-anchor.browser.test.ts`, new | Rows for `mx-button` and `mx-icon-button` | #428 |
| `tests/chip/chip.browser.test.ts`, _mx-assist-chip menu_ | The row's listeners, and the second press | #428 |
| `tests/button/split-button.browser.test.ts` | Rows for the menu | #774 |

Size: medium. No visual row changes, so the pull request needs no `record-baselines` label. The rows turn on focus, popovers and the pointer, which engines implement differently, so the unit owes a feature proof.

**For the rows:**

- A press is `commands.pointerPress` and `commands.pointerRelease`, or `userEvent.click`. A wait after it covers a task as well as a frame, because the menu closes in a task.
- The anchor is away from the menu's place in the page's flow, as in the chip's row. Firefox and WebKit can otherwise open a menu with no anchor at the anchor's edge.
- The press that ends away from the element is `pointerPress`, `pointerMove` and `pointerRelease`.

**For the pages:** #786 is open, so no page says that a second press on a native button closes the menu.

## Implementation

**Implemented 2026-12-16 at `a0c896830`,** with `origin/main` at `58120f554` merged first. The rows pass in Chromium.

**What differs from the work list:**

- The rows' rule, listeners and presses are in one file that the plan doesn't name, `tests/menu/menu-opener.ts`, which the three test files import. Its listeners note the open state through one function that both events share, because oxlint's `no-loop-func` refuses the snippets' closure in the loop. They do the same as the snippets.
- `menu.mdx` has the package's buttons in a subsection of _Opening and placement_, with the markup as a third snippet.
- The return of focus at <kbd>Escape</kbd> is a row of its own, beside the row of the place.

**The witnesses' mutations, in Chromium** ([readings](checks/mutations.txt)):

| Mutation | Rows that fail |
| --- | --- |
| Without the page's rule | The place, for each of the four elements |
| Without the `pointerdown` listener | The second press, for each of the four, and the split button's expanded state after it |
| Without the `keydown` listener | `Enter` after a press that ends elsewhere, for each of the four |

**The stories and the pages,** which no row renders: in a build of the documentation, in Chromium, each `WithMenu` story's menu is at the part `impl` after a press, closed after a second, open after a third, closed at <kbd>Escape</kbd> and open at <kbd>Enter</kbd>, and the split button's `open` follows it. `just docs-smoke` passes 289 of 289 pages.

**Not read here:** the rows in Firefox and WebKit, which CI runs, and the mutations there, which the feature proof owes.

## After the feature proof

**Ruled 2026-12-16 by the architect** on the three findings of #798's [feature proof](../reviews/menu-docs-1/feature-proof-claude.md), at `68af9b1d8`.

- **proof-1, the tooltip's page: repaired here, before the merge.** The contract's sentence was wrong, and #772 is amended to revision 2. The [reading](checks/tooltip-moved-anchor.txt) ([probe](probes/tooltip-moved-anchor.browser.test.ts.txt)) puts other properties on the anchor and on the tooltip. On the anchor, insets, a transform and the other transform properties move it away from its tooltip in the three engines. On the tooltip, `position` with insets and margins keep the two together in the three engines. A transform there does so in Chromium and WebKit, and leaves the popover behind in Firefox. So the page sends the reader to `position` and margins, and not to a transform.
- **proof-2, the last case of `RD-179` property 4: a row is owed.** The decision states the case, and two parts of the listeners are there for it alone, so a later edit can lose it unseen. It is one row for each of the four elements. #428 is amended to revision 7, and #774 to revision 4.
- **proof-3, the error of a tooltip whose button gets focus back: #799, tier A, a unit of its own.** It is on `main`, and this unit changes no code of the tooltips. Its [readings](checks/tooltip-focus-during-popover.txt) are here, because this branch merges first.

**The implementer's work,** on this branch. No code that a page runs changes.

| File, under `packages/material-x/` | Change | Finding |
| --- | --- | --- |
| `src/tooltip/tooltip.mdx`, _Anchors_ and _Layout_ | Which anchors the tooltip is at, and how a page moves one | #772 |
| `tests/menu/menu-anchor.browser.test.ts`, `tests/chip/chip.browser.test.ts` | The row of a `click()` | #428 |
| `tests/button/split-button.browser.test.ts` | The same row, on the trailing button | #774 |

The two mutations of the new rows edit `tests/menu/menu-opener.ts`. The rows and the page's sentences owe a recheck, of that change alone.

**Implemented 2026-12-16,** with `origin/main` at `cb0f253de` merged first. The four rows pass in Chromium, Firefox and WebKit, and the two mutations fail them in each ([readings](checks/click-mutations.txt)):

| Mutation | Rows that fail in each engine |
| --- | --- |
| Without the reset of the note | The four new rows, at the first `click()` |
| `showPopover()` in place of `togglePopover()` | The four new rows, at the second `click()` |

The work differs from the list in one thing: `tests/menu/menu-opener.ts` gains a helper, `openAfterClicks`, which the four rows share, and its loop is now common with `openAfterPresses`.

## After the recheck

**Ruled 2026-12-16 by the architect** on recheck-1 of #798's [recheck](../reviews/menu-docs-1/recheck-claude.md), at `e26e5450a`. The recheck accepts the code and the rows at `5cccabf65`, and nothing in them changes.

**The finding holds, and the contract's sentence was wrong again.** The [reading](checks/around-the-anchor.txt) ([probe](probes/around-the-anchor.browser.test.ts.txt)) puts 17 styles on a box around the anchor, for both tooltips, `mx-menu` at three buttons, `mx-select` and a docked `mx-search-view`:

- **Firefox places all of them wrong** with `transform`, `translate`, `scale` or `rotate` on the box, and right with every other style, a box centred by `inset: 0` and `margin: auto` among them. Chromium and WebKit place them right, but for one reading: in a box of two columns, Chromium places the select's menu 20px higher. The recheck's finding isn't about it, and it wasn't followed.
- **The fault is Firefox's, and its repair is dated.** It is Mozilla's bug 1993692. Bug 2059841 switches the repair on in release 164, scheduled for 2027-01-26. With its preference on, Firefox 159 places all of them right.

**What is due, and where:**

- **The tooltips' pages, here, before the merge.** The merge publishes the sentence, so it has to be true on that day. #772 is amended to revision 3, and `RD-155` property 12 has the limit.
- **The menu, the select and the search view: nothing now.** Their sentences are on `main`, and no code of the package would make up for the fault. Three more pages would state a limit that ends in six weeks, in files that the placement unit is changing. #801, tier B, has the readings. It starts when release 164 is the supported one: it runs the probe there and takes the limit off the tooltips' pages. If the repair doesn't ship, it returns to the architect, and those pages then owe the limit.

**The implementer's work,** on this branch. No code and no row changes.

| File, under `packages/material-x/` | Change |
| --- | --- |
| `src/tooltip/tooltip.mdx`, _Anchors_ | The tooltip is placed at its anchor, and the two exceptions are by reference: _Layout_ for styles on the anchor, _Placement_ for Firefox. No "unless" names one of them as the only one |
| `src/tooltip/tooltip.mdx`, _Layout_ | The advice against a transform on the tooltip stays, and points to _Placement_ |
| `src/tooltip/tooltip.mdx` and `src/tooltip/rich-tooltip.mdx`, _Placement_ | A bullet beside the one on direction: what Firefox ignores, the centred card as the example, the centring that works, and the bug |

For example, for _Anchors_: _"The tooltip is placed at its anchor. Styles on the anchor itself can separate the two, as *Layout* says, and so can Firefox, as *Placement* says."_ And for _Placement_: _"**Firefox ignores a transform on the tooltip or on an element around it,** and places the tooltip where its anchor would be without it. For example, in a card centred with `translate(-50%, -50%)`, the tooltip is half a card away from its anchor. Centre the card with `inset: 0` and `margin: auto` instead. That is Mozilla's bug 1993692."_ The words are the implementer's.

The change owes a recheck of those sentences alone. #772's acceptance for closure follows it.

**Implemented 2026-12-16,** with `origin/main` at `a1a4504b2` merged first. Two things go further than the examples above:

- _Anchors_ says that _Placement_ says where Firefox misplaces a tooltip, so the reference covers the bullet on direction too.
- _Placement_ says that the tooltip is half the card's width and half its height away from its place, on both pages. In the [readings](checks/around-the-anchor.txt), a box of 700px by 400px puts both tooltips 350px and 200px away.

No test and no probe was run for this change. `verify`'s `docs` job renders the two pages.

**Recheck-2, repaired 2026-12-16.** The [second recheck](../reviews/menu-docs-1/recheck-2-claude.md) finds that `inset: 0` and `margin: auto`, the example above, stretch a card that has no height or no width of its own. Both pages now say so, and name what such a card needs. The [reading](checks/centred-card-sizes.txt) ([probe](probes/centred-card-sizes.browser.test.ts.txt)) compares the centrings for eight cards, `fixed` and `absolute`, in Chromium and Firefox:

- **With `fit-content` for the size that the card doesn't have,** the card keeps its size and is centred, but for the next case.
- **A card with no width and a long text gets wider.** `left: 50%` leaves it half the window's width, 640px of 1280px, and with `width: fit-content` it takes all 1280px. With a `max-width` of 400px, it is 400px wide with either centring. So the pages name `max-width` too.
- **Both tooltips are at their place** in each card that `inset: 0` and `margin: auto` centre, in both engines.

WebKit wasn't run. #772 r3 and `RD-155` don't change.

## The units beside this one

**The placement unit,** #768, #769, #775, #776 and #365 on `material-x/menu-placement-1`, shares these files:

- `src/menu/menu.mdx`, section _Opening and placement_, for #769 and #776;
- `src/menu/menu.ts`, the JSDoc's **Placement.** paragraph, if its plan changes what that paragraph says of the sides.

It also changes the menu's and the select's styles, `select.mdx`, `tests/menu/menu.browser.test.ts` and `tests/select/select.browser.test.ts`, which this unit doesn't touch. This unit's menu rows are in a file of their own for that reason.

**This unit merges first.** Its contract is settled and the other's plan isn't. The placement unit then merges `main` and writes its sentences into the text that is there. To keep the conflict small, this unit leaves two sentences as they are, the one in `menu.mdx` and the one in the JSDoc that say on which side the menu opens, and adds its text in paragraphs of its own. If the placement unit is ready first, the order can turn, and the same two files are merged by hand. Neither unit's rows depend on the other: each button here has room below and beside it, where the menu's place stays the same.

**#786** changes `src/menu/menu.ts`'s code and `tests/menu/menu.browser.test.ts`. It needs a decision first, and no order with this unit.

## `material-x/button-invoker-1`

Its one commit, `e2441eece`, has #428's probe and its readings, which `main` didn't have. Both files are on this branch, unchanged, in [`.plan/button-invoker-1/`](../button-invoker-1/). The branch has nothing else, and #428 links this branch instead. So `material-x/button-invoker-1` can be deleted now, local and remote.

## Limits

- A touch is read in Chromium alone, and a pen and Safari aren't read.
- Two presses that each begin on the leading button aren't read. A press there with the menu open closes the menu, and the leading button acts.
- Whether `mx-button`, `mx-icon-button` or the chip tells assistive technology that its menu is open isn't read. They have no property for it.

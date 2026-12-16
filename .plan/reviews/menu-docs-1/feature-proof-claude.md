# #798's feature proof: how a page opens a menu from the package's buttons, the assist chip and the split button

The reviewer's feature proof of pull request #798. It reads branch `material-x/menu-docs-1` at **`9868a57dbf7e4f1167a1a4da5c46d0eab1586f2b`**, against #428 r6, #771 r2, #772 r1 and #774 r3, with [`repo:RD-179`](../../decisions/RD-179.md) at that commit, and the [plan](../../menu-docs-1/menu-docs-plan.md).

**Verdict: the implementation is accepted against its contract.** Each required property of the four findings holds, and the implementer has nothing to repair. Three findings go to the architect:

| Finding | Tier | Where it is |
| --- | --- | --- |
| proof-1: the tooltip's page says that the tooltip is at every anchor in the flow, and it isn't at one that the page displaces there | B | In this unit. The sentence is #772's property 1, word for word |
| proof-2: no row reads the last case of `RD-179` property 4 | C | In this unit. No finding's witness asks for the row |
| proof-3: <kbd>Escape</kbd> in a menu opened from a tooltip's anchor throws an uncaught error | A | On `main` already, outside this unit |

proof-1 is worth a ruling before the merge, because the merge publishes the sentence.

**`verify` run [49733214022](https://github.com/ausginer/material-x/actions/runs/49733214022) on `9868a57db` passes,** with the affected files in its `chromium`, `firefox` and `webkit` jobs. The unmutated pass in Firefox and WebKit is that run's.

## Scope

- **Read:** the diff; the four findings with `node .scripts/finding.ts`; `RD-179`; the sources of `mx-menu`, `mx-split-button` and the tooltips; the rendered sections of the five pages.
- **Run, in slot c, one engine at a time:** the seven affected files unmutated in Chromium, where 327 rows pass, the mutations, the reviewer's probes and the stories. Another worktree's tests ran on the machine for part of the time.
- **Baselines: none owed.** The unit draws nothing new in a visual row, there is no proposal, and no `baselines` pass was launched.
- **Not covered:** Safari, a pen, a touch, and assistive technology itself, whose activation is read as `click()`. #786 and the placement unit's findings are outside the task.

## Mutations

Each was run in Chromium, Firefox and WebKit, which agree ([readings](checks/mutations.txt)). None was only read from the implementer's record, whose three mutations fail the same rows here.

| Mutation | Whose | Rows that fail in each engine |
| --- | --- | --- |
| Without the page's rule | Implementer | The place, for each of the four elements |
| Without the `pointerdown` listener | Implementer | The second press, for each of the four, and the split button's expanded state after it |
| Without the `keydown` listener | Implementer | `Enter` after a press that ends elsewhere, for each of the four |
| `showPopover` in place of `togglePopover` | Reviewer | **None:** proof-2 |
| Without the reset of the note | Reviewer | **None:** proof-2 |
| Without the `toggle` listener that sets `open` | Reviewer | The two rows of the expanded state |
| The split button's listener on `click` | Reviewer | The six rows of its menu |

## The snippets, as a page copies them

The rows run a copy of the listeners, in `tests/menu/menu-opener.ts`. The [probe](probes/snippets-and-statements.browser.test.ts.txt) takes the snippets' own text from the three pages and from `mx-menu`'s JSDoc, and runs it as a page's `<style>` and module script. In the three engines ([readings](checks/snippets-and-statements.txt)), for `mx-button`, `mx-icon-button`, the chip and the split button:

- the first press opens the menu at the lower inline-start corner of the part `impl`, the second closes it, and the third opens it;
- `Enter` and `Space` open it, the first `Enter` after a press that ended elsewhere included;
- `click()` closes an open menu, and opens one that a second press closed;
- <kbd>Escape</kbd> returns focus into the element, and the split button's expanded state follows the menu.

The chip's and the split button's sections show no markup for the ids that their snippets use. #428 and #774 don't ask for it, so it isn't a finding.

## The stories

No row renders them. In a build of the documentation, each `WithMenu` story does the same in the three engines, on its own and on its documentation page, with no error in the console ([readings](checks/stories.txt)).

## The documented statements

| Statement | Reading, in the three engines |
| --- | --- |
| `mx-button` and `mx-icon-button` take no `popovertarget` or `commandfor` | Holds: a press opens nothing |
| Each pair has its own name, or an `anchor-scope` on an element that contains it | Holds for the four elements. Without either, the first pair's menu opens at the second pair |
| A menu that `showPopover()` opens with no button needs `position-anchor`, and a `position-area` alone doesn't place it | Holds. With no anchor, it opens at 0 0 in Chromium and at its place in the page in Firefox and WebKit |
| `position` and its insets go on the tooltip | Holds for both tooltips around a `<button>`, `mx-fab`, `mx-button`, `mx-icon-button`, `mx-split-button`, `mx-search-bar` and `mx-navigation-item`, with `fixed`, `absolute` and `relative`, and with `sticky` around a `<button>` |
| A tooltip isn't at an anchor with `position: fixed` or `absolute` | Holds for the same anchors |
| The tooltip is placed at every anchor that is in the flow | **Doesn't hold:** proof-1 |
| The menu opens at the inline start | Holds in both directions of the page. In a right-to-left part of a left-to-right page, Firefox puts the menu 400px away, which is #769's |

## Findings

### The tooltip isn't at an anchor in the flow that the page displaces: proof-1, tier B

- **Finding:** `tooltip.mdx`, section _Anchors_, says _"The tooltip is placed at every anchor that is in the flow."_ An anchor with `position: relative` and insets, or with a `transform`, is in the flow, and the tooltip isn't at it.
- **Contract:** #772's property 1 requires the sentence, so the implementation is right and the contract's text is wrong.
- **Why it is a problem:** it is the fault that #772 repairs, for another value of `position`. The next section does say that `position` and its insets go on the tooltip. It then names only `fixed` and `absolute` as the values that fail, so a reader takes `relative` on the anchor as safe.
- **Evidence:** a `<button>` in an `mx-tooltip`, whose place is 4px above it. The three engines agree to 1px ([readings](checks/last-case-and-anchors.txt)):

  | On the anchor                               | The tooltip                 |
  | ------------------------------------------- | --------------------------- |
  | `position: relative`                        | 4px above, centred          |
  | `position: relative; top: 8px`              | 12px above, centred         |
  | `position: relative; top: 40px; left: 60px` | 44px above, 60px off centre |
  | `transform: translate(60px, 40px)`          | 44px above, 60px off centre |

  `mx-rich-tooltip` lies over the anchor in the last two. Its page doesn't have the sentence. The package's elements read the same with `position: relative` on their part `impl`.

- **Required property:** the page says of no anchor that the tooltip is placed at it where it isn't.
- **Whose:** the architect's, as an amendment of #772, and then the implementer's.

### No row reads an activation with no pointer and no key: proof-2, tier C

- **Finding:** `RD-179` property 4 says that such an activation closes an open popover. `togglePopover()` is there for it, and the plan says that the reset of the note is there for a `click()` after a second press. Without either, every row passes in the three engines.
- **Contract:** the witnesses of #428 and #774 name the place, the second press and the press that ends elsewhere. The rows are what they ask for.
- **Why it is a problem:** a later edit of the listeners can lose this case with no row failing. Neither change is equivalent ([readings](checks/last-case-and-anchors.txt)): with `showPopover()`, a `click()` leaves the menu open, and the split button expanded; without the reset, a `click()` after a second press opens nothing.
- **Required property:** a row fails without each of the two, or the contract says that the case has no witness.
- **Whose:** the architect's, to rule whether the row is owed, and then the implementer's.

### Escape in a menu opened from a tooltip's anchor throws an uncaught error: proof-3, tier A, on `main`

- **Finding:** an `mx-tooltip` or a transient `mx-rich-tooltip` wraps a button that opens a menu. <kbd>Escape</kbd> closes the menu and returns focus to the button, and the tooltip answers that focus with `showPopover()` while the menu is still closing. The browser refuses with an uncaught `InvalidStateError`, and the tooltip doesn't show.
- **Not this unit's:** it happens with a native `<button popovertarget>`, and with a plain popover in place of the menu. The unit changes no code of the tooltips. No issue that I found names it.
- **Why it is a problem:** an icon button with a tooltip and an overflow menu is a common pairing, and the tooltip's page suggests a tooltip for each icon button. A page that reports uncaught errors gets one at each <kbd>Escape</kbd>, and keyboard focus doesn't show the tooltip, as the page says that it does.
- **Evidence:** the [probe](probes/menu-from-a-tooltips-anchor.browser.test.ts.txt) and its [readings](checks/menu-from-a-tooltips-anchor.txt), over three anchors, both tooltips, and a menu opened by a press or by `Enter`:

  | Engine   | Cases of 12 that throw                   |
  | -------- | ---------------------------------------- |
  | Chromium | 12                                       |
  | Firefox  | 2, both with `Enter` and a plain popover |
  | WebKit   | 12                                       |

- **Required property:** focus that returns to a tooltip's anchor when another popover closes throws nothing.
- **Whose:** the architect's to register, as a unit of its own.

## For the architect's open question

The case that the architect holds is a press that begins with the menu open and fires no `click`, and leaves the note set. **On the split button, a whole press on the leading button does the same.** It fires `click` and no `secondaryaction`. The menu closes, and one `click()` on the trailing button then opens nothing; the second opens the menu. A press or `Enter` on the trailing button opens it at once. The three engines agree ([readings](checks/snippets-and-statements.txt), _the leading button_).

## Next

The architect rules on proof-1 and proof-2, registers proof-3, and answers the open question with the split button's case. A change of the page's sentence or of the rows owes a recheck of that change only.

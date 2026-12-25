# #1017 and #1018, a select or a menu that a page moves or removes while it is open: feature proof

**Files were read at:** `832c38aca`, the head of `material-x/select-moved-1` (#1105). **Change reviewed:** against its base `42c8d6a58`.

**Governing records:** #1017 r1 and #1018 r1, with the architect's [readings](../../select-moved-1/checks/moved-while-open.txt).

**Lens:** feature proof.

**Verdict: accepted at `832c38aca`, once `verify` passes on it.** #1017's property holds in the three engines, and the documentation says what #1018 asks. One finding, `proof-1`, is on #1018's contract: its exception for `moveBefore()` is wider than Firefox's behavior. It goes to the architect, and the implementation follows the contract as written.

## Scope

- **Read:** the whole diff, the select's hooks, `ActiveDescendant`, the element's lifecycle in core, and the two pages as source.
- **Ran locally, one engine at a time** ([readings](checks/readings.txt)):
  - `tests/select`, `tests/menu` and `axe.browser.test.ts`, unmutated, in the three engines, because the coordinator asked not to wait for CI. All pass, with the numbers of the pull request;
  - the 12 other files that use a select or test the split button, in Chromium: 709 rows pass;
  - five mutations in the three engines;
  - my own probes of [the select, React and the menu](probes/review-1105.browser.test.ts.txt), in the three engines, and of [the menu in a shadow root](probes/review-1105-host.browser.test.ts.txt), in the two that have `moveBefore()`.
- **From CI:** [run 51806361465](https://github.com/ausginer/material-x/actions/runs/51806361465) on `832c38aca` was still running. `static`, `windows`, `webkit`, `docs` and `measurements` pass. `chromium` and `firefox` were pending.
- **Baselines:** nothing that is drawn at rest changes and the unit has no proposal, so no inspection is owed.
- **Not covered:** Safari itself, a screen reader, a framework other than React, and the pages as built. The `docs` job builds them, and I didn't open them.

## The properties

| Contract | Reading |
| --- | --- |
| #1017, removed or moved | Holds in the three engines, with the focus and without, as the call returns and while the select is out of the document |
| #1017, `moveBefore()` | Holds. The menu stays open in Chromium and closes in Firefox, and the select says so in each |
| #1017, opens again | Holds. `ArrowDown` opens the menu, and `Enter` and `Escape` close it |
| #1018, property 1 | The page has the text, and _"whatever closes it"_ is gone. In each engine, setting `open` to `false` as it says collapses the button, and the next press opens the menu. See `proof-1` |
| #1018, property 2 | `menu.mdx`, the class's _Opening_ and the two `@event` lines have the text. See `proof-1` |

**The probe reads sequences that the rows don't have.** They include a move within the same parent, two moves in one task, `replaceWith()`, `innerHTML`, a `Range`, another document, an iframe and a shadow root. In each of the 72 sequences in Chromium and in Firefox, and the 52 in WebKit, the select says what its menu is at every step.

**React's own reordering now has a reading.** A keyed list that React reorders or shortens leaves the select closed, and the select says so, in the three engines. Without the repair, the same probe finds a select that disagrees with its menu in 37 of 80 sequences in Chromium, and in every one in Firefox and WebKit.

## The mutations

All were repeated in the three engines, and none is read from the implementer's record alone. The numbers are failed rows of `select.browser.test.ts`. M1 to M4 are the pull request's, and Chromium gives its numbers. M5 is mine.

| Mutation                                 | Chromium | Firefox | WebKit |
| ---------------------------------------- | -------- | ------- | ------ |
| M1. Nothing is read at the disconnection | 4        | 10      | 8      |
| M2. Every disconnection says _closed_    | 2        | 0       | 0      |
| M3. The active option isn't cleared      | 8        | 10      | 8      |
| M4. No reset of the press (#1035)        | 1        | 1       | 2      |
| M5. The menu is read a microtask later   | 4        | 10      | 8      |

- **M1 passes in Chromium for a focused select,** and #1017 says why: the `focusout` closes the menu first.
- **M2 passes in Firefox and WebKit,** and #1017 says why: Firefox closes the menu at `moveBefore()`, and WebKit has none.
- **M4 fails the rows of #1035,** so its reset is still there and still read.

## Findings

### proof-1 (tier B, on the contract of #1018): in Firefox, `moveBefore()` also closes a menu inside a shadow root, with no event

- **Current contract and text:** #1018 says that _"`moveBefore()` leaves the menu open in Chromium and Firefox"_, and its properties 1 and 2 ask for _a move other than by `moveBefore()`_. `split-button.mdx`, `menu.mdx` and `menu.ts` say so: _"A move is such a removal, except one by `moveBefore()`."_
- **What happens:** in Firefox, when the menu is in the shadow root of an element, and `moveBefore()` moves that element or one around it, the menu closes and fires neither event. The documentation's split button then stays `aria-expanded="true"` over a closed menu. The menu stays open in Chromium, and in Firefox when the menu is in the page or slotted. A plain popover does the same, so the behavior is the browser's.
- **Why it is a problem:** a page element that keeps a split button and its menu in its own shadow root, and is moved by `moveBefore()`, has the fault that #1018 describes. The text tells its author that this move is safe.
- **Evidence:** [readings](checks/readings.txt), _review-1105-host_. The architect's probe moved an element in the page alone. #1017 records the same behavior for the select, whose menu is in its shadow root.
- **Required property:** what the documentation says of a menu that `moveBefore()` moves is true in Firefox for a menu inside a shadow root too.
- **Not a blocker by itself:** the new text is right for every other move, and `main`'s text has no exception at all. Whether it is amended in #1105 or after it is the architect's.

## Read, and not a finding

- **A menu that is opened and removed in one task** still gets the `toggle` of its opening after it has closed. This is the browser's, in the three engines. A page that sets `open` to `false` in that same task has it set back to `true`. The contract is about a menu that is already open.
- **The size** in the pull request is CI's: `select/select` +34 B, `complete` −17 B.
- **The branch merges cleanly** into `main` at `a9eb83e08`, and with #1103 at `e0ddfcc2a`. I didn't run the two together.

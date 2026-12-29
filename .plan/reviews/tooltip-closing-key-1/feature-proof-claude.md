# PR #1245, the key that closes a rich tooltip, and the menu's text on fullscreen: feature proof

**Files were read at:** `577da0806`, the head of `material-x/tooltip-closing-key-1` and of PR #1245, in slot l. Each mutation was made there alone and restored.

**Governing records:** #1203 r2 and #1239 r1. Neither body names a decision. Properties 8 and 11 of [`repo:RD-155`](../../decisions/RD-155.md) govern the tooltip's focus and its listeners, and were read at the same commit. The [report](../../tooltip-closing-key-1/00-report.md) was read as a claim.

**Verdict: `577da0806` is accepted.** The required properties of both findings hold in Chromium, Firefox and WebKit, and there is no finding on the unit. `verify` passed on that head in Chromium, run 52409142908. Two notes for the architect are below, and neither blocks the merge.

| Property | Result |
| --- | --- |
| #1203, 1: the `keydown` that closes the tooltip does nothing at the anchor, and the anchor has the focus | Holds in the three engines |
| #1203, 2: a later key acts at the anchor | Holds in the three engines |
| #1239, 1: `menu.mdx` names fullscreen, counts three cases, and its advice covers fullscreen | Holds |
| #1239, 2: the JSDoc of `mx-menu` and of its two events names fullscreen | Holds |

## The question on Tab

**Yes, the cancellation holds for `Tab`, and the focus stays on the anchor.** The action's `keydown` listener calls `close()` on `Tab`. The table has where the focus is after each press, the same in the three engines, with a `<button>`, an `mx-button` and an `<input>` as the anchor, transient and persistent:

| Key | This head | With `main`'s hook |
| --- | --- | --- |
| `Tab`, twice | The anchor, then the next button | The next button, then the one after it |
| `Shift+Tab`, twice | The anchor, then the button before it | The button before it: the anchor is skipped |

**It is right by the contract.** #1203 property 1 speaks of "that `keydown`" and names no key, and its last sentence is "The anchor has the focus". `RD-155` property 8 also has the anchor focused at each close with focus on an action. With `main`'s hook, `Tab` breaks both.

**It is right for a keyboard user too, at the cost of one more press forward:**

- **`Shift+Tab` is repaired.** The anchor comes before the action, so it is where the key should lead. `main` skips it.
- **`Tab` goes back to the anchor,** and the next `Tab` goes on. The user stays at the element that the tooltip was about, as after `Escape`.
- **There is no trap.** The tooltip stays closed at the anchor, so the second `Tab` leaves it. The repeats of a held `Tab` go on too.
- **Only a page that closes on `Tab` itself is affected.** Without such a listener, `Tab` and `Shift+Tab` go where they went on `main`.

A listener that closes on any key closes the tooltip at the `keydown` of `Shift` itself. `Tab` is then a later key at the anchor and goes to the button before it, as on `main`.

## What else holds

The [readings](checks/readings.txt), part 3, compare this head with `main`'s hook ([probe](probes/closing-key-proof.browser.test.ts.txt)). They are the same in the three engines except where an engine is named.

- **Other anchors and keys.** Nothing reaches a `<textarea>`, a link, an `mx-button`, an `mx-icon-button` or an `mx-text-field` from `Enter`, `Space` or a letter, where each applies. On `main`, each of these got a `click`, a submit or a character from at least one key, the link in Firefox alone.
- **A persistent tooltip stays closed.** On `main`, `Enter` closed it and the anchor's `click` showed it again.
- **The place of the listener doesn't matter:** on the action, also when it stops the event, on the tooltip, on the document, or on an action that a page's own element passes on through a slot.
- **An action keeps its own `click`.** `Enter` and `Space` on a `<button>` or an `mx-button` whose `click` closes the tooltip do what they did, and so does `Enter` on a link.
- **A key that closes nothing keeps its default.** Text can be typed in an `<input>` in the `action` slot.
- **An old `keydown` cancels nothing.** After a script closes the tooltip, also while a key is held, the next `Enter` clicks the anchor once.
- **`Escape` in a `<dialog>`** closes the tooltip first and the dialog second. When the page's listener closes the tooltip on `Escape`, `main` closed both at once, and this head doesn't.
- **The texts are true.** The sentences of `rich-tooltip.mdx` and of the JSDoc agree with the readings, the repeats of a held key included.
- **The menu's text is true** for a menu with the default `popover`: a dialog and fullscreen close it in the three engines, with both events in Chromium and Firefox and none in WebKit (part 4, [probe](probes/menu-exceptions.browser.test.ts.txt)).

## Notes for the architect

### No row holds the cancellation of Tab

With the cancellation taken away for `Tab` alone, all rows of `rich-tooltip.browser.test.ts` pass in the three engines. The contract names its witnesses, and none is for `Tab`, so the unit owes no row. A later change could bring back the skipped anchor unseen. If the behavior is meant to stay, one row with `Shift+Tab` would hold it. Its tier would be C.

### The menu's page doesn't say that a manual menu stays open

**Proposed as a finding, tier B.** The unit writes what #1239 asks for, and `main` has the same gap for the dialog.

- **Current behavior:** neither a dialog nor fullscreen closes an `mx-menu` with `popover="manual"`, in any of the three engines (part 4).
- **The text:** `menu.mdx` says without a condition that both close "the menu". Its next paragraph names `popover="manual"` as an exception only for a press elsewhere and `Escape`.
- **Why it is a problem:** a page with a manual menu is told that a dialog closes it, and the menu stays open.
- **Required property:** the page's sentences on a dialog and on fullscreen are true for a menu with `popover="manual"` too.

## Limits outside the contract

These are the same as with `main`'s hook, and #1203 covers none of them:

- **A capture listener on the document that closes the tooltip** runs before the tooltip's own, so `Enter` still clicks the anchor and `Space` still types there.
- **A close on `keypress`:** `Space` types in an `<input>` anchor in Chromium and WebKit, and `Enter` sends its form in WebKit.
- **An action whose `keydown` opens a `<dialog>`:** in WebKit, `Enter` also clicks the dialog's button. In Chromium and Firefox it did so on `main` and no longer does.

## Scope

- **Not checked:** Safari itself, a screen reader, and a fullscreen window that isn't headless.
- **Read from `verify`:** the visual rows, the static checks and the documentation's build, on the reviewed head.
- **Baselines:** the unit has no proposal, and `verify` passes without one.

## Runs

**The affected files, unmutated,** are `tests/tooltip` and the 14 other behavior and contract files that mention a tooltip. All three engines ran locally, because `verify` ran Chromium alone:

| Engine   | Passed | Expected failures | Skipped | Failed |
| -------- | -----: | ----------------: | ------: | -----: |
| Chromium |   2110 |                 0 |       2 |      0 |
| Firefox  |   1838 |                11 |     263 |      0 |
| WebKit   |   1845 |                 2 |     265 |      0 |

**The mutations,** each repeated in the three engines on `rich-tooltip.browser.test.ts`. The failing rows are the same in each engine:

| Change in `useTooltipBehavior.ts` | Failing rows |
| --- | --: |
| No `preventDefault()` | 4, the rows of #1203 |
| The listener isn't in the capture phase | 4, the rows of #1203 |
| Keys after the close are canceled too | 1, the second `Enter` |
| The anchor isn't focused | 7, with 3 rows of T14 |
| Only `Enter` is canceled | 1, `Space` in the `<input>` |
| Each key in the tooltip outside the anchor is canceled | 3, of T14 |
| Each key but `Tab` is canceled | 0, the first note |

No mutation was read from the implementer's record alone. Its one mutation, `main`'s hook, has the effect of the first.

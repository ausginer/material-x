# The readings of the menus that close first

Read on 2026-12-29 at `3d324fb60`, in Playwright's Chromium, Firefox and WebKit, as on `main` and with a trial form. The packages that material-x imports were built from that commit just before. The first runs had an older build of `@ydinjs/core` and gave the same, except for counts of a held key and for presses that timed out.

| File | What it is |
| --- | --- |
| [`menu-focus.browser.test.ts.txt`](../probes/menu-focus.browser.test.ts.txt) | The probe, with its [configuration](../probes/vitest.config.ts.txt) |
| [`trial-form.patch.txt`](../probes/trial-form.patch.txt) | The trial form. It is evidence and not a draft |
| [Chromium](menu-focus-chromium.txt), [Firefox](menu-focus-firefox.txt), [WebKit](menu-focus-webkit.txt) | Every line that the probe wrote. `MAIN` is `main`, `NEW` is the trial, and `RELT` is the trial with `relatedTarget` in place of the exact element |
| [`suites-chromium.txt`](suites-chromium.txt) | The package's own rows with the trial, in Chromium |
| [`owner-readings.txt`](owner-readings.txt) | The readings that the owner decided on, at `2b1ffdacf`, with their [probe](../probes/owner-probe.browser.test.ts.txt) and [patch](../probes/owner-form.patch.txt) |
| [`stopped-proof-1257.md`](stopped-proof-1257.md) | The reviewer's readings of #1257, with their [probe](../probes/stopped-proof-1257.browser.test.ts.txt) |

## The return of the focus

Eleven wrappings: a menu that the page writes, items that a page's element passes on with the button inside or outside it, fallback content, everything in a shadow tree, an `mx-button`, an `mx-split-button` in three ways, and a tooltip around the button in two. Each is closed in seven ways: <kbd>Escape</kbd> after a script and after a press opened the menu, `hidePopover()`, <kbd>Enter</kbd>, a press, and the last two with a modal dialog that the listener opens and that is closed again. The table counts the closes after which the element that had the focus has it again.

|                                          | Chromium | Firefox | WebKit |
| ---------------------------------------- | -------- | ------- | ------ |
| `main`                                   | 15/77    | 29/77   | 29/77  |
| The trial                                | 77/77    | 77/77   | 74/77  |
| With `relatedTarget`, split button alone | 0/21     | 0/21    | 0/21   |

- **The three misses in WebKit** are presses that the test driver gave up after 1.5 s. `main` has such misses too, in other cells at each run. Two of them have a tooltip around the button. That press was read once more alone, twice on `main` and twice with the trial: nothing covered the item, and the button had the focus after each.
- **With `relatedTarget`** the split button's leading button gets the focus, and not the trailing one that opened the menu.
- **The focus stays outside** after a press on another button, after <kbd>Tab</kbd>, and when a script has focused another button before `hidePopover()`, in each wrapping and engine.
- **With an opener that is disabled or removed by then,** the focus is on nothing and on no item.
- **A menu that a script opens with nothing focused,** after an earlier opening from the button, leaves the focus on nothing.
- **An item that opens a second menu:** <kbd>Escape</kbd> in the second gives the focus to the first menu's button. On `main` it is lost.
- **Fullscreen** from a script after a press of the person: the menu closes in Chromium with and without the trial, and the focus is on the button with it. Only Chromium was read here, and the owner's readings have the three engines.

## The `click` of an item

The same in the three engines, by a press and by <kbd>Enter</kbd>, with items that the page writes and with items that are passed on.

| The case | `main` | The trial |
| --- | --- | --- |
| `keep-open` on the item, once and twice | Not known to it | Open, the item has the focus, one `click` for each |
| `keep-open`, then <kbd>Escape</kbd> |  | Closed, the button has the focus |
| `keep-open`, and the listener removes the item |  | Open, the focus is on nothing |
| `keep-open`, and the listener opens a dialog |  | Closed by the dialog, the focus is on nothing after it |
| The same, and the listener calls `hidePopover()` first |  | The button has the focus after the dialog |
| The same with `popover="manual"` |  | Open, the item has the focus after the dialog |
| `keep-open` set by a capture listener on the document |  | Open |
| `keep-open` set by the item's own listener |  | Closed |
| The `click` is canceled, or stopped at the item | Open | Closed |
| The `click` is stopped in capture on the document | Open, the item gets no `click` | The same |
| The listener removes the item | Open | Closed, the button has the focus |
| A microtask replaces the item | Open by a press | Closed, the button has the focus |
| A capture listener on the document removes the item | Open | Closed, the focus is on nothing |
| A disabled item | Open, no `click` | The same |
| The listener focuses a field of the page | The field has the focus | The same |
| The page cancels the `mousedown`, and a field outside has the focus | The field keeps it | The same |
| The same with a field inside the menu | The button has the focus, but not with items that are passed on | The button has the focus |
| A `keydown` listener of the page calls `click()` at <kbd>Enter</kbd> and doesn't cancel the key | The button has the focus and gets no `click` | The button has the focus, and gets one `click` |

## `mx-fab-menu`

The same table holds, with the FAB in place of the button, for items that the page writes and for items that are passed on. <kbd>Enter</kbd> and <kbd>Space</kbd> held for 0.9 s on an item, and a listener that takes 50 ms, give the FAB no `click`. A `keydown` listener that calls `click()` at <kbd>Enter</kbd> without canceling the key opens the FAB menu again. When it cancels the key, and at <kbd>Space</kbd> or another key, the FAB menu is closed.

## A held key

An `mx-menu` with a `popovertarget` button, and a key that is held for 0.9 s, which gives 16 `keydown` events. The counts are those of the files here. An earlier run in WebKit had 4 and 12 for the first row.

| The key is held on | `main` | The trial |
| --- | --- | --- |
| An item, <kbd>Enter</kbd> | The item and the button get 8 `click`s each | The same |
| The button of the closed menu, <kbd>Enter</kbd> | The same, but for one `click` in WebKit | The same |
| An item, <kbd>Space</kbd> | One each, and the menu is open again | The same |
| The button of the closed menu, <kbd>Space</kbd> | The button gets one, the item none | The same |
| An item with `keep-open`, <kbd>Enter</kbd> or <kbd>Space</kbd> |  | The item gets 16 |

## A dialog over a menu, by its `popover`

`auto` and `hint` close, and `manual` stays open, in the three engines. Chromium and Firefox fire the two events for the first two, and WebKit fires none.

## The package's own rows

With the trial, in Chromium: `tests/menu`, `tests/fab-menu`, `tests/select`, `tests/tooltip`, the split button's rows and `forwarded-children.browser.test.ts`. 1403 rows pass, 19 fail and 7 are skipped. Of the 19, 17 are the FAB menu's and 2 the menu's. Each expects a canceled or stopped `click` to keep the menu open, or uses one to keep it open, or has a listener that moves the focus while the FAB menu stays open. The [list](suites-chromium.txt) names them.

## Not read

- Safari itself, and a screen reader.
- A closed shadow root.
- A FAB menu whose page stops each repeat of a held <kbd>Space</kbd>.
- The package's own rows in Firefox and WebKit with this trial.

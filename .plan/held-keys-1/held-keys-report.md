# A held key in `mx-select` and at an item of `mx-fab-menu` — implementation report

By the implementer, on the coordinator's task for [#1340](https://github.com/ausginer/material-x/issues/1340) r2 and [#1341](https://github.com/ausginer/material-x/issues/1341) r2, from `main` at `1d0c92426`. **Status: implemented.** Neither issue has a decision or a plan.

## The change

**One press of <kbd>Enter</kbd> or <kbd>Space</kbd> acts once, however long the key is held.** Every other key repeats as before.

- **`mx-select`** (#1340): `select/hooks/useSelectKeyboard.ts` cancels a repeat of either key and does nothing else with it, open or closed. The rule comes before typeahead, so <kbd>Space</kbd> that is held while a label is typed adds one space. It is the rule that #1338 gave `mx-menu`.
- **`mx-fab-menu-item`** (#1341): the item cancels a repeat at its native button. The FAB had this rule from #1224. The two listeners are now one function, `fab-menu/cancelKeyRepeats.ts`, which the FAB and the item both call. It isn't a hook, because it keeps no state, and the lint rule `host-first` allows a hook only on a component's own host, which the FAB isn't.
- **The documentation** says it in `select.mdx`, `fab-menu.mdx` and the JSDoc of `mx-fab-menu` and `mx-fab-menu-item`.

## The two cases that the issues hadn't read

[`held-key.txt`](checks/held-key.txt) has 16 `keydown` events in each case, with the same counts in Playwright's Chromium, Firefox and WebKit.

| Case | On `main` | Repaired |
| --- | --- | --- |
| A select in a form, closed | 8 openings. 8 `change` events, or 1 when the page writes the value | 1 opening, no `change` |
| A select in a form, open, second option active | 8 openings. 8 `change` events, or 1 when the page writes the value | 1 `change`, stays closed |
| An item with `keepopen`, <kbd>Enter</kbd> | 16 `click`s | 1 |
| An item with `keepopen`, <kbd>Space</kbd> | 1 `click` | 1 |
| An item without `keepopen`, either key | 1 `click`, FAB menu closed, focus on the FAB | The same |

- **A select in a form** behaves as one outside. A held key never submits the form, before or after. On `main`, a held key on a closed select left the form with the first option's value when the page writes the value.
- **An item without `keepopen`** had no fault: it closes the FAB menu at its first `click`, and the FAB's rule covers the repeats.

## The rows

[`mutations.txt`](checks/mutations.txt) has what fails without each part.

| Row | Fails on `main` | Fails without one part |
| --- | --- | --- |
| Select: <kbd>Enter</kbd> held while closed | Yes | The rule for <kbd>Enter</kbd> |
| Select: <kbd>Enter</kbd> held while open | Yes | The rule for <kbd>Enter</kbd> |
| Select: <kbd>Space</kbd> held while closed, then while open | Yes | The rule for <kbd>Space</kbd> |
| Select: <kbd>Space</kbd> held while a label is typed | Yes | The rule for <kbd>Space</kbd>, or its place before typeahead |
| Select: <kbd>Space</kbd> held while open scrolls nothing | No | The cancellation, in Chromium and WebKit and not in Firefox |
| Select: <kbd>ArrowDown</kbd> held | No | A rule for every key |
| Item: <kbd>Enter</kbd> held twice | Yes | The rule for <kbd>Enter</kbd> |
| Item: <kbd>Space</kbd> held twice | No | None of the mutations, as #1341 says: it guards the `click` at the release |
| Item: <kbd>Enter</kbd> held while the page stops each `keydown` | Yes | The `keypress` listener |
| Item: <kbd>Enter</kbd> first pressed on another element | Yes | The rule for <kbd>Enter</kbd> |
| Item: <kbd>Space</kbd> first pressed on another element | Yes | The rule for <kbd>Space</kbd>, or the `keydown` listener |
| Item: <kbd>Tab</kbd> held | No | A rule for every key |

- **The runs:** `main`'s sources, the missing cancellation and each missing listener were read in the three engines, and the other mutations in Chromium.
- **The item's rule alone:** the item's rule was also changed while the FAB kept the whole rule, in the three engines. With the rule for <kbd>Enter</kbd> alone, or without the `keydown` listener, only the row for <kbd>Space</kbd> first pressed on another element fails: the item gets one `click` at the release.
- **The `keydown` listener** is proved by that row for an item, and by a row of #1224 for the FAB.

**The typed row of #1340** has the options of r2. With those of r1, `Newark` and `New York`, it couldn't fail when a repeat of <kbd>Space</kbd> is typed: `New York` is already active before the `Y`. The third option, `New Delhi`, is the one that the first space names, so the `Y` finds `New York` only after one space.

## Checks

The behavior and accessibility files of `tests/select` and `tests/fab-menu`, and `tests/axe.browser.test.ts`, one engine at a time:

| Engine   | Pass | Skipped | Fail |
| -------- | ---: | ------: | ---: |
| Chromium |  802 |       3 |    0 |
| Firefox  |  588 |     217 |    0 |
| WebKit   |  586 |     219 |    0 |

These runs are from before the row for <kbd>Space</kbd> first pressed on another element. With it, `tests/fab-menu/fab-menu.browser.test.ts` passes in each of the three engines, all 244 rows.

**Not read:** Safari itself, a real keyboard's repeat, a screen reader, and an item that a page's own element passes on.

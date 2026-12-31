# A held key in `mx-menu` — implementation report

By the implementer, on the coordinator's task for [#1260](https://github.com/ausginer/material-x/issues/1260) r1, from `main` at `62552e821`. **Status: implemented.**

## The change

**One press of <kbd>Enter</kbd> or <kbd>Space</kbd> activates a menu item once, however long the key is held.** The rule is in `packages/material-x/src/menu/hooks/useMenuKeyboard.ts`: at an item, the menu cancels a `keydown` of either key whose `repeat` is true, and does nothing else with it.

- **It is the FAB menu's mechanism.** `fab-menu/hooks/useOpenPart.ts` cancels a repeat at its FAB in the same way (#1224). #1316 repairs the FAB's shadow after a long press of the pointer, and has no rule for a key.
- **The repeat is canceled** because <kbd>Space</kbd> otherwise scrolls the page in Firefox and WebKit.
- **The rule comes before typeahead,** so <kbd>Space</kbd> that is held while a label is typed adds one space.
- **The documentation** says it in the JSDoc of `mx-menu` and `mx-menu-item`, and in `menu.mdx`.

**What stays:** <kbd>Enter</kbd> that is held on an item closes the menu, and the button that gets the focus back opens it again once. #1260 leaves that out, because the button is the page's.

## The rows

Six rows of `tests/menu/menu-closing.browser.test.ts` read it: five are new, in the block _mx-menu and a held key (#1260)_, and one is changed. [`mutations.txt`](checks/mutations.txt) has what fails without each part.

| Row | Fails with `main`'s hook | Fails without one part |
| --- | --- | --- |
| <kbd>Enter</kbd> held on an item | Yes | Without the rule for <kbd>Enter</kbd> |
| <kbd>Enter</kbd> held on the button of the closed menu | Yes | Without the rule for <kbd>Enter</kbd> |
| <kbd>Enter</kbd> and then <kbd>Space</kbd> held on an item with `keepopen` | Yes | Without the rule for either key |
| <kbd>Space</kbd> held while a label is typed | Yes | Without the rule for <kbd>Space</kbd>, or with typeahead before it |
| <kbd>Space</kbd> held on an item with `keepopen` scrolls nothing | No, `main` cancels the key too | Without the cancellation, in Firefox and WebKit only |

- **The runs:** `main`'s hook and the missing cancellation were read in the three engines. The other mutations of the rule were read in Chromium only.
- **The changed row** was _a held Enter when its button is disabled by then_. With the new rule it no longer proved that a closed menu's item gets no `click`. It has two presses now, which the row dispatches itself in one task, because a real key can come after the item has lost the focus. Without the check that the menu is open, it fails in each of 12 WebKit runs, and in the one run in Chromium and in Firefox ([output](checks/closed-menu-row.txt)).
- **The typed row dispatches its events itself,** because a pause of half a second between real keys would end the typed text.

## Readings

[`held-key.txt`](checks/held-key.txt) has 16 `keydown` events in each case, the same in Playwright's Chromium, Firefox and WebKit.

| Opener and key | The item's `click`s on `main` | With the rule |
| --- | --- | --- |
| `popovertarget` button or `mx-button`, <kbd>Enter</kbd> on the item or on the button | 8 | 1 on the item, 0 on the button |
| The same, <kbd>Enter</kbd> or <kbd>Space</kbd> on an item with `keepopen` | 16 | 1 |

**An `mx-button`** with the listeners that `mx-menu` documents behaves as a native button does, in each case.

## Two faults outside this unit

Neither is changed here, because #1260's property is about the items of `mx-menu`. Both are proposed as findings.

- **`mx-select` opens and closes 8 times by a held <kbd>Enter</kbd> or <kbd>Space</kbd>.** Its options have their own key handler, `select/hooks/useSelectKeyboard.ts`, which doesn't read `repeat`. A person who holds the key on a closed select chooses its first option without having seen the list. The select fires one `change` when the page writes the value back, and 8 when it doesn't.
- **An `mx-fab-menu-item` with `keepopen` gets 16 `click`s by a held <kbd>Enter</kbd>,** and one by <kbd>Space</kbd>. The item is a native button, and the rule of #1224 is for the FAB alone.

## Checks

The behavior, accessibility and spec files of `tests/menu`, `tests/select` and `tests/fab-menu`, and `tests/axe.browser.test.ts`, one engine at a time:

| Engine   | Pass | Skipped | Fail |
| -------- | ---: | ------: | ---: |
| Chromium | 1237 |       5 |    0 |
| Firefox  | 1024 |     218 |    0 |
| WebKit   | 1022 |     220 |    0 |

**Not read:** Safari itself, a real keyboard's repeat, and the size of the package.

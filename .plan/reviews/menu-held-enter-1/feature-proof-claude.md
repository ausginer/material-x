# A held key in `mx-menu`: feature proof (#1260)

By the reviewer, on the coordinator's task, 2026-12-30.

**Verdict: accepted. The required property of #1260 r1 holds in Chromium, Firefox and WebKit.** The proof had two findings of tier C. Both are repaired at `48e0e4e53`, and the [recheck](#recheck-at-48e0e4e53) has no new finding.

- **Read at** `0cf16657c`, the head of `material-x/menu-held-enter-1` and of #1338, against `62552e821`.
- **Contract:** [#1260](https://github.com/ausginer/material-x/issues/1260) r1. The [report](../../menu-held-enter-1/menu-held-enter-report.md) is the implementer's.
- **Not covered:** Safari itself, a real keyboard's repeat, a screen reader, and the size of the package.

## Findings

### The changed row misses its fault in some WebKit runs (proof-1, tier C)

- **Finding:** the row _three presses of Enter when its button is disabled by then_ can pass without the check that it is there for.
- **Current behavior:** without the check that the menu is open, the row failed in 7 of 10 WebKit runs and passed in 3. The row that it replaces, with `main`'s hook and without the same check, failed in 8 of 8 ([rates](checks/mutations.txt)).
- **What it was meant to keep:** the report says that the row was changed because the new rule hid what it proved. It gives _"in both of two runs"_ as the evidence. Its record names the row as _two presses_, so that name isn't the committed row's.
- **Why it is a problem:** it is the only row in which an item of a closed menu still has the focus and gets a new press, which is the case of `repo:RD-280` property 5.4. The row's comment names WebKit as the only engine that shows the fault, and there it can pass by chance.
- **Why tier C:** two other rows, in which a `keydown` listener of the page clicks the item, fail without the same check in each run and in the three engines. The behavior is right.
- **Required property:** the row fails in WebKit whenever the check is missing, or its comment says that it doesn't always.

### The hook's JSDoc contradicts itself for a key pressed on the button (proof-2, tier C)

- **Finding:** `useMenuKeyboard.ts`, lines 10 to 12: _"A held Enter or Space activates an item once: its repeats do nothing at an item, also when the key was first pressed on the button that opened the menu (#1260)."_
- **Why it is a problem:** a key that was first pressed on the button activates no item, and the sentence says _once_. The row for that case expects no `click`. The part from _also when_ is a variant of _"its repeats do nothing at an item"_, and the reader does nothing different in it ([`documentation.md` §5.4](../../../.agents/docs/documentation.md#54-how-a-jsdoc-is-built)).
- **Evidence:** the condition at line 43 reads only `event.repeat` and the key, and nothing of where the press began.
- **Required property:** the JSDoc is true wherever the key was first pressed, and names a variant only when the reader acts on it.

## What holds

**The property, by its three witnesses.** Each passes at the head, and each fails with the hook of `62552e821` in the three engines. Each hold has four `keydown` events, and the issue asks for at least three.

| Witness | At the head | With `main`'s hook |
| --- | --- | --- |
| <kbd>Enter</kbd> held on an item | 1 `click` | 2 |
| <kbd>Enter</kbd> held on the button of the closed menu | 0, and the menu stays open | 2, and it is closed |
| <kbd>Enter</kbd> and then <kbd>Space</kbd> held on an item with `keepopen` | 1 for each hold | 4 for each hold |

**Cases of mine,** with six `keydown` events in each hold, the same in the three engines ([output](checks/runs.txt), [probe](probes/held-key-cases.browser.test.ts.txt)):

| Tried, with <kbd>Enter</kbd> and with <kbd>Space</kbd> | At the head | With `main`'s hook |
| --- | --- | --- |
| A `keydown` listener of the page opens the menu, and the key stays down | No `click`, and the menu stays open | 3 |
| Two holds on an item with `keepopen` | 1 for each, so a new press acts | 6 for each |
| The item removes itself at its `click` and focuses the next one | 1, and the next item gets none | The next item gets one too |
| Items that a page's element passes on, with `keepopen` | 1 | 6 |
| `mx-button` with the documented listeners, held on the button | 0 | 3 for <kbd>Enter</kbd>, 0 for <kbd>Space</kbd> |
| The same, held on an item | 1 | 3 for <kbd>Enter</kbd>, 1 for <kbd>Space</kbd> |
| A disabled item, on a page that can scroll | 0, and the key scrolls nothing | The same |

A held <kbd>ArrowDown</kbd> still moves on at each repeat.

**What stays:** <kbd>Enter</kbd> that is held on an item leaves the menu open, because the button opens it again once. #1260 leaves that out, and the report and the pull request say so.

**The two faults outside the unit** are as the report gives them, by its [readings](../../menu-held-enter-1/checks/held-key.txt) and by the code: `useSelectKeyboard.ts` doesn't read `repeat`, and the FAB menu's rule for a repeat is at its FAB alone. The readings are the same with `main`'s hook, so the unit makes neither worse. I didn't run them again.

**The plan:** I found nothing wrong in the property or the reasons of #1260 r1.

## Comments and JSDoc

The agent `comments` read `useMenuKeyboard.ts`, `menu-item.ts`, `menu.ts` from line 60, and in `menu-closing.browser.test.ts` the diff and the lines around it. **No condition for the caller is lost:** in the three JSDocs the unit only adds words, and each sentence of the base is still there.

The growth report:

```
packages/material-x/src/menu/menu.ts | Menu | 934 -> 944 words (+10) | growths in a row on main before it: 8, from 334 words
packages/material-x/src/menu/menu-item.ts | MenuItem | 214 -> 221 words (+7) | growths in a row on main before it: 2, from 158 words
packages/material-x/src/menu/hooks/useMenuKeyboard.ts | useMenuKeyboard | 47 -> 78 words (+31) | growths in a row on main before it: 1, from 28 words
```

The agent had three findings. The one on the hook is proof-2. **I don't report the other two,** on the added words in `menu.ts` and `menu-item.ts`. They say what the keys do at the element, in the class JSDoc that is its reference, and they are true. A page whose action isn't safe to repeat learns from them that it needs no guard of its own.

**A note, not a finding:** the comment _"A repeat of Space scrolls the page unless it is canceled"_ is true in Firefox and WebKit. In Chromium the row on scrolling passes without the cancellation, as the test's own comment says.

## Runs

**Unmutated,** local, one engine at a time ([output](checks/runs.txt)). The files are those of `tests/menu` without the visual one, `axe`, `split-button` and `chip`, and three of `tests/select`, because the select has an `mx-menu` in it:

| Engine   | Pass | Skipped | Fail |
| -------- | ---: | ------: | ---: |
| Chromium | 1005 |       5 |    0 |
| Firefox  |  779 |     231 |    0 |
| WebKit   |  777 |     233 |    0 |

**`verify`** passes on `0cf16657c`, in [run 52856448835](https://github.com/ausginer/material-x/actions/runs/52856448835). It is a reduced run, with no Firefox or WebKit job, so those two engines are read from the local runs alone.

**Mutations repeated in the three engines** ([output](checks/mutations.txt)):

| Mutation | Rows that fail |
| --- | --- |
| `main`'s hook | 4 in each engine |
| A repeat isn't canceled | 1 in Firefox and WebKit, 0 in Chromium. The row's comment says why |
| The rule for <kbd>Enter</kbd> alone | 2 in each |
| The rule for <kbd>Space</kbd> alone | 3 in each |
| Typeahead before the rule | 1 in each |
| No check that the menu is open | 2 in Chromium and Firefox, 2 or 3 in WebKit (proof-1) |

The implementer had read the third, the fourth and the fifth in Chromium only, and the last in WebKit only. **None is read from his record alone.**

**Images:** the unit changes no style and no image, and I found no baselines proposal on the pull request. The visual rows are CI's.

## Recheck at `48e0e4e53`

By the reviewer, on the coordinator's task, 2026-12-31. **Verdict: accepted. proof-1 and proof-2 are closed, and there is no new finding.**

- **Read at** `48e0e4e53`, the head of #1338, against `e81157487`. The repair changes one row and its comment, the JSDoc of `useMenuKeyboard`, and the implementer's record. No line of code in `src` changes, so the cases and the other mutations above stand and weren't run again.
- **proof-1 is closed.** Without the check that the menu is open, the row fails in each of 12 WebKit runs, and in the one run in Chromium and in Firefox ([output](checks/recheck.txt)). The two presses are in one task, so no real key's delay decides the result any more. The row also reads that the item still has the focus after the first press, so it keeps the case of a closed menu's item that has the focus. Its comment no longer names an engine.
- **proof-2 is closed.** _"The repeats of a held Enter or Space do nothing at an item"_ is true wherever the key was first pressed: the condition reads only `event.repeat` and the key, and returns before the `click`, the typeahead and the move of focus.
- **No condition is lost in the JSDoc.** The old text has five facts: the keys move focus between the items of `getItems`, they activate the focused item only while the menu is open, a key that the page has canceled does neither, a repeat does nothing at an item, and `slot` is the scroll container. Each is in the new text. _Activates an item once_ follows from the second and the fourth.

**Runs,** local, one engine at a time, of `tests/menu/menu-closing.browser.test.ts`, the one test file that the repair changes:

| Engine   | At the head | Without the check that the menu is open |
| -------- | ----------- | --------------------------------------- |
| Chromium | 44 pass     | 3 fail, 1 run                           |
| Firefox  | 44 pass     | 3 fail, 1 run                           |
| WebKit   | 44 pass     | 3 fail in each of 12 runs               |

The three are the repaired row, and the two in which a `keydown` listener of the page clicks the item. That mutation is the only one that the repair touches, and it was repeated in the three engines. None is read from the implementer's record alone.

**The agent `comments`** had no findings. It read `useMenuKeyboard.ts`, `menu-closing.browser.test.ts` and `menu-opener.ts` whole. The growth report:

```
packages/material-x/src/menu/hooks/useMenuKeyboard.ts | useMenuKeyboard | 78 -> 61 words (-17) | growths in a row on main before it: 1, from 28 words
```

**`verify`** passes on `48e0e4e53`, in [run 52863717475](https://github.com/ausginer/material-x/actions/runs/52863717475). It has no Firefox or WebKit job, so those two engines are read from the local runs.

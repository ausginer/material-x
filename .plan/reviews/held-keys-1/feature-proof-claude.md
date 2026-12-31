# A held key in `mx-select` and at an item of `mx-fab-menu`: feature proof (#1340, #1341)

By the reviewer, on the coordinator's task, 2026-12-31.

**Verdict: accepted. The required properties of #1340 r2 and #1341 r1 hold in Chromium, Firefox and WebKit.** There are two findings of tier C, and neither changes what the elements do.

- **Read at** `a29bfa9df`, the head of `material-x/held-keys-1` and of #1352, against `1d0c92426`.
- **Contracts:** [#1340](https://github.com/ausginer/material-x/issues/1340) r2 and [#1341](https://github.com/ausginer/material-x/issues/1341) r1. #1340 was amended from r1 to r2 during the review. The [report](../../held-keys-1/held-keys-report.md) is the implementer's.
- **Not covered:** Safari itself, a real keyboard's repeat, a screen reader, and the size of the package.

## Findings

### The JSDoc of the FAB's hook says that a held Space would open and close the FAB menu in turn (proof-1, tier C)

- **Finding:** `fab-menu/hooks/useOpenPart.ts`, lines 30 to 32: _"A held Enter or Space presses the FAB at most once. Otherwise it would open and close the FAB menu in turn, also when it was first pressed on an item whose `click` moved focus to the FAB."_ The second sentence is false for Space.
- **What the base said:** _"A native button acts at each repeat of Enter, so a held key would open and close the FAB menu in turn"_. The reason named Enter. The unit moved that half to `cancelKeyRepeats.ts`, and _it_ now stands for both keys.
- **Evidence:** without the rule, six `keydown` events on the closed FAB press it 6 times for Enter and once for Space, in each engine ([output](checks/runs.txt), _probe-no-rule_).
- **Why it is a problem:** a maintainer who reads it takes Space for the same fault as Enter. What the rule does for Space is another thing, as proof-2 says.
- **Required property:** each sentence of the JSDoc is true of each key that it names.

### No row of an item fails without the rule for Space (proof-2, tier C, in #1341 and in the rows)

- **Finding:** #1341 asks that a repeat of Space does nothing at an item, _"wherever the key was first pressed"_. Its one witness for Space holds on `main` too, so no witness shows that half of the property.
- **Current behavior:** it is right. Space that is first pressed on a button of the page, and is still held when focus moves to the item, gives the item no `click`. Without the rule for Space, the item gets one `click` when the key is released, in each engine.
- **Evidence:** with the rule for Enter alone at the items, or without their `keydown` listener, all 13 rows of #1341 and #1224 pass in each engine ([output](checks/mutations.txt), _fab-item-only_). My case fails with either.
- **Why tier C:** the FAB and the items share one function, and a row of #1224 at the FAB fails when that function loses Space or its `keydown` listener. So the gap opens only when the items stop using the function. The report says that no row of an item fails without the listener, and doesn't name the case that would.
- **Required property:** a row of an item fails when the item acts for a Space that was first pressed on another element, or #1341 says that the FAB's row is the witness.

## The typed row of #1340

**The implementer is right, and so is his row.** With the options of r1, `Newark` and `New York`, the row passes in the three engines when each repeat of Space is typed. The first space already names `New York`, and a text that names nothing leaves the active option as it is.

With `New Delhi` between them, the same mutation fails the row in the three engines. The order and the start matter too, as r2 says: the search begins after the option that was active when the typing started, so `New Delhi` can't be that option. In the row the menu opens with `Newark` active.

r2 is the contract now, and the row is its witness. I found nothing else wrong in the property or the reasons of #1340 r2.

## What holds

**The witnesses.** Each of the two issues' witnesses has a row, and each row passes at the head. Each hold has four `keydown` events, and the issues ask for at least three. The rows that are owed to fail on `main` fail there in the three engines.

**Cases of mine,** with six `keydown` events in each hold, the same in the three engines ([output](checks/runs.txt), [probe](probes/held-key-cases.browser.test.ts.txt)). _Without_ is `main`'s select handler and no rule in the FAB menu:

| Tried, with <kbd>Enter</kbd> and with <kbd>Space</kbd> | At the head | Without |
| --- | --- | --- |
| Select: the key is first pressed on a button of the page | Stays closed, no `change`, and a new press opens it | 3 openings, 2 `change` events |
| Select: three holds in turn | Opens, chooses once, opens | 10 openings, 9 `change` events |
| Select, open: held with <kbd>Shift</kbd> | One `change`, stays closed | 3 `change` events |
| Select: real keys T, W, O, <kbd>Space</kbd> held, B | Stays open, no `change`, no scrolling | The same |
| Item: first pressed on a button of the page | No `click`, and a new press gives one | 5 for <kbd>Enter</kbd>, 1 at the release of <kbd>Space</kbd> |
| Item: two holds | 1 for each | 6 for each hold of <kbd>Enter</kbd>, 1 for <kbd>Space</kbd> |
| Item: its listener focuses the next item | 1, and the next item gets none | The next item gets 5 for <kbd>Enter</kbd> |
| Item: the page stops each `keydown` | 1 | 6 for <kbd>Enter</kbd>, 1 for <kbd>Space</kbd> |
| Item that an element of the page passes on | 1 | 6 for <kbd>Enter</kbd>, 1 for <kbd>Space</kbd> |
| The closed FAB | 1 press, stays open | 6 for <kbd>Enter</kbd>, 1 for <kbd>Space</kbd> |

The item that an element passes on is one that #1341 and the report hadn't read. A select in a form is read from the implementer's record.

**A note, not a finding:** the comment _"A repeat of Space scrolls the page unless it is canceled"_ in `useSelectKeyboard.ts` is true in Chromium and WebKit. In Firefox the page doesn't scroll without the cancellation, also when the position is read 700 ms later. #1340 asks for one engine.

## Comments and JSDoc

The agent `comments` read `cancelKeyRepeats.ts`, `fab-menu-item.ts`, `fab-menu.ts`, `useOpenPart.ts`, `useSelectKeyboard.ts` and `Typeahead.ts` whole, and parts of the two test files, `select.ts` and `useMenuKeyboard.ts`. The growth report:

```
packages/material-x/src/select/hooks/useSelectKeyboard.ts | useSelectKeyboard | 24 -> 36 words (+12) | growths in a row on main before it: 1, from 12 words
packages/material-x/src/fab-menu/fab-menu.ts | FABMenu | 624 -> 634 words (+10) | growths in a row on main before it: 1, from 444 words
packages/material-x/src/fab-menu/fab-menu-item.ts | FABMenuItem | 176 -> 183 words (+7) | growths in a row on main before it: 1, from 130 words
packages/material-x/src/fab-menu/hooks/useOpenPart.ts | useOpenPart | 151 -> 140 words (-11) | growths in a row on main before it: 1, from 102 words
```

The agent had three findings. The one on `useOpenPart` is proof-1, which I confirmed with the probe. **I don't report the other two,** on the added words in `fab-menu.ts` and `fab-menu-item.ts`. They are true, and they are in the class JSDoc, which is the element's reference. A page whose action isn't safe to repeat learns from them that it needs no guard. The proof of #1260 judged the same words in `mx-menu` in the same way.

**No condition for the caller is lost.** In three of the four JSDocs the unit only adds words. The changed paragraph of `useOpenPart` had three facts: a held key presses the FAB at most once, a native button acts at each repeat of Enter, and the first press can be on an item. The first and the third are still there, and the second is in `cancelKeyRepeats.ts`.

## Runs

**Unmutated,** local, one engine at a time ([output](checks/runs.txt)). The files are those of `tests/select` and `tests/fab-menu` without the visual ones, and `tests/axe.browser.test.ts`:

| Engine   | Pass | Skipped | Fail |
| -------- | ---: | ------: | ---: |
| Chromium | 1076 |       3 |    0 |
| Firefox  |  862 |     217 |    0 |
| WebKit   |  860 |     219 |    0 |

Other sessions' test runs shared the machine during these runs and the mutations, because it was never idle. No run failed for a reason that points to that.

**`verify`** passes on `a29bfa9df`, in [run 52883847518](https://github.com/ausginer/material-x/actions/runs/52883847518). It has no Firefox or WebKit job, so those two engines are read from the local runs alone.

**Mutations repeated in the three engines** ([output](checks/mutations.txt)). The number of rows that fail is the same in each engine, except where it says otherwise:

| Mutation | Rows that fail |
| --- | --- |
| Select: `main`'s handler | 4 |
| Select: a repeat isn't canceled | 1 in Chromium and WebKit, 0 in Firefox |
| Select: the rule for <kbd>Enter</kbd> alone | 2 |
| Select: the rule for <kbd>Space</kbd> alone | 2 |
| Select: the rule for every key | 1 |
| Select: a repeat of <kbd>Space</kbd> is typed | 1, and 0 with the options of #1340 r1 |
| FAB menu: the item without the rule | 3 |
| FAB menu: no `keypress` listener | 3 |
| FAB menu: no `keydown` listener | 1, at the FAB |
| FAB menu: the rule for <kbd>Enter</kbd> alone | 1, at the FAB |
| FAB menu: the rule for <kbd>Space</kbd> alone | 9 |
| FAB menu: the rule for every key | 2 |
| Item alone: the rule for <kbd>Enter</kbd> alone | 0 (proof-2) |
| Item alone: no `keydown` listener | 0 (proof-2) |

**None is read from the implementer's record alone.** The last two are mine, and the others agree with his record.

**Images:** the unit changes no style and no image, and I found no baselines proposal on the pull request. The visual rows are CI's.

# Feature proof: a held key in the FAB menu, and four Storybook references (#1224, #1237, #1238)

By the reviewer, on the coordinator's task, 2026-12-28.

**Verdict: both contracts hold in every case that they name. One new defect needs a repair or a ruling before the merge (proof-1), and one case that #1224's text covers is still open and needs the architect's ruling (proof-2).** A third defect is older than the unit and is `mx-menu`'s too (proof-3).

- **Read at** `0c0753922`, against `f22b69630`.
- **Contract:** [#1224](https://github.com/ausginer/material-x/issues/1224) r0, [#1237](https://github.com/ausginer/material-x/issues/1237) r0 and `repo:RD-196` at that commit. Its property 7.2 still names the limit that #1224 removes, as the task says.
- **Not covered:** Safari itself, a real screen reader, a real keyboard's repeat, and a switch to another window of the system while the key is held.

## Findings

### A new press at the FAB does nothing when the page stops its `keydown` (proof-1, tier A, new)

- **Finding:** once an item couldn't take the focus back, <kbd>Enter</kbd> and <kbd>Space</kbd> can stay dead at the FAB, also when they are released and pressed again.
- **Current behavior:** a press counts as new only when its `keydown` reaches the FAB. When a capturing listener of the page stops that `keydown` with `stopPropagation()`, the press isn't recorded, and the FAB menu cancels the `keypress` or the `keyup` that would press the button.
- **Contract:** `repo:RD-196` property 4: a press, <kbd>Enter</kbd> and <kbd>Space</kbd> on the FAB close an open FAB menu. #1224 leaves open what a new press does, so it doesn't permit this either way.
- **Why it is a problem:** the keyboard can't close the FAB menu by its own button any more. It lasts until the focus leaves the FAB and comes back.
- **Evidence:** case H in the [probe](probes/held-key.browser.test.ts.txt) and its [output](checks/probes.txt), the same in the three engines. A new <kbd>Enter</kbd> and then a new <kbd>Space</kbd> give the FAB no `click`. With the hook of `f22b69630` each gives one, and so does each at a FAB menu without the removed item.
- **How rare:** it needs an item that goes away while the FAB menu stays open, and a page that stops `keydown` before the FAB without canceling it.
- **Required property:** a new press of <kbd>Enter</kbd> or <kbd>Space</kbd> acts at the FAB whenever it would act there without the earlier `click`.

### A key that is still held acts again after the focus has left the FAB and come back (proof-2, tier A, left from #1224)

- **Finding:** the rule ends when the FAB gets the focus again, also while the key is still down.
- **Current behavior:** <kbd>Enter</kbd> is held, the item is removed, the focus goes to another element and back to the FAB, and three repeats then press the FAB three times. The FAB menu closes, opens and closes.
- **Contract:** #1224 property 1: a key that has been held since the `click` does nothing at the FAB. It names no end but the release.
- **Why it is a problem:** it is the fault of #1224 again, after one more step. A script of the page that moves the focus and returns it is enough.
- **Evidence:** case C2 in the same probe and output, the same in the three engines, and the same with the hook of `f22b69630`. So the unit makes nothing worse here.
- **The author's reason:** the report says that the rule ends at this point, because a held <kbd>Tab</kbd> that reaches the FAB later would stop there. That reason is right, and its row fails without the listener. The report doesn't say that a key held since the `click` is let through too.
- **Required property:** the architect's: either the held key does nothing here too, or the contract names the return of the focus as the end of the rule.

### An item that removes itself leaves the FAB menu and `mx-menu` open, though nothing canceled its `click` (proof-3, tier A, older than the unit)

- **Finding:** a `click` listener that only calls `item.remove()` keeps the menu open.
- **Current behavior:** the `click` reaches the host and isn't canceled. The host then looks for the item among its present items, doesn't find it, and closes nothing. An item that hides itself closes the FAB menu.
- **Contract:** `repo:RD-147` property 2 for `mx-menu` and `repo:RD-196` property 7 for `mx-fab-menu`: an item's `click` that reaches the host closes it, unless a listener canceled it.
- **Why it is a problem:** an action that takes itself out of the list leaves its menu standing open. It also makes #1224's case less rare than its text says, because no listener has to cancel anything. The repair of #1224 holds there too: case O has no `click` at the FAB.
- **Evidence:** the second [probe](probes/item-removes-itself.browser.test.ts.txt), cases W and X in the [output](checks/probes.txt), the same in the three engines. The code is `core/utils/useCloseOnItemClick.ts`, which the unit doesn't change. No open issue names it.
- **Required property:** the one of the two decisions. It outlives this branch, so it needs an issue of its own.

## What holds

**#1224 property 1.** Its six rows pass in the three engines, and fail with the hook of `f22b69630`. The probe also read these, the same in each engine:

| Tried | Result |
| --- | --- |
| The FAB is pressed by the mouse, by touch (Chromium) or by a script's `click()` while <kbd>Enter</kbd> is held | One `click`, which closes. A screen reader's press arrives as such a `click()` |
| <kbd>Enter</kbd> goes on after that close, after <kbd>Escape</kbd>, or after the FAB menu opened again | Nothing at the FAB. After the release, a new press acts |
| <kbd>Enter</kbd> is released in another element, in an `iframe`, or its `keyup` never reaches the FAB | The next press acts |
| <kbd>Space</kbd> is pressed, held and released while <kbd>Enter</kbd> is held | One `click`, and the held <kbd>Enter</kbd> still does nothing |
| The listener also calls `focus()` on the FAB menu: at once, in a microtask, in a task, or 10ms later | The held key does nothing, and a new press acts |
| The item is pressed by the mouse and removes itself | The first <kbd>Enter</kbd> acts |
| <kbd>Tab</kbd> and <kbd>Shift+Tab</kbd> after the release | They move to the first item and back |

A new <kbd>Enter</kbd> that is then held presses the FAB at each repeat, as it does on a FAB menu without the removed item.

**`repo:RD-196`'s other promises.** All of `tests/fab-menu` passes in the three engines, and an item that stays keeps its focus through five real repeats, with no `click` at the FAB (case U).

**The two commands send what a held key sends.** For <kbd>Enter</kbd> and <kbd>Space</kbd>, a second `keyPress` sends a trusted `keydown` and `keypress` with `repeat: true` and no `keyup` between them, in the three engines (case A). `userEvent.keyboard('{Enter>}')` twice sends a `keyup` and a new press, as the report says. So the older row _"a repeat of the key"_ doesn't send the repeat that it names.

**#1237.** No `.mdx` file under `packages/material-x/src/` contains the old address. Each of the four links the overview and the guidelines of its component, at the addresses that `m3-spec/` gives as official. I compared each delta with that page, and each is a difference from it. _Icon buttons_ has the narrow and wide widths, so removing that delta is right. The pages compile: the job `docs` of `verify` built Storybook on this head and loaded every entry.

## Notes, not findings

- **Two <kbd>Enter</kbd> keys count as one.** After a press of the numeric pad's <kbd>Enter</kbd>, repeats of the first one act (case E2). The rule knows a key by its name. A keyboard repeats only the key pressed last, so I don't expect a person to meet it.
- **The listener for `keypress` has no row,** on `main` too. It isn't idle: it is the one that cancels <kbd>Enter</kbd> in proof-1.

## Runs

**Unmutated,** local, one engine at a time, the behavior and accessibility files of `tests/fab-menu`. The implementer's 655 passes and 8 skips are the same two files:

| Engine   | Pass | Skipped | Fail |
| -------- | ---: | ------: | ---: |
| Chromium |  221 |       0 |    0 |
| Firefox  |  217 |       4 |    0 |
| WebKit   |  217 |       4 |    0 |

**`verify`,** [run 52396366845](https://github.com/ausginer/material-x/actions/runs/52396366845), a full run on `0c0753922`: every job passes. In its Chromium, Firefox and WebKit jobs the files of `tests/fab-menu` pass, the 59 rows of the spec file in each and the 9 visual rows in Chromium included.

**Mutations repeated in the three engines** ([output](checks/mutations.txt)), with the same failing rows in each. The five of the implementer's record give his numbers: the old hook 6 rows, no `focusin` 1, any new key 1, no recorded press 2, no `keyup` 1. Four are mine: no `keydown` 3, a repeat recorded as a press 6, no `keypress` 0 (the note above), and the rule started also when the item took the focus back 0. The last one is equivalent, because the focus has to come to the FAB again before a key does, and that ends the rule. **None is read from the implementer's record alone.**

**Images:** the pull request has no baselines proposal and expects none. The visual rows ran in `verify`.

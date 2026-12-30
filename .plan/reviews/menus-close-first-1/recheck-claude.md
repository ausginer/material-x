# PR #1268, what the feature proof left: recheck

By the reviewer, on the coordinator's task, 2026-12-30.

**Verdict: the four repairs hold, and nothing that I found blocks.** One finding is new, tier B, for the architect. The unit still waits for item 5 of the plan's list, the merge of #1280, which I didn't review.

- **Read at** `bb4a390be`, limited to the change since `3ca510b13`.
- **Contract:** #1170 r10, #1225 r4, #1242 r3, #1247 r1, [`repo:RD-280`](../../decisions/RD-280.md) with its amendment of 2026-12-30, and the [plan](../../menus-close-first-1/menus-close-first-plan.md#what-the-feature-proof-left), _What the feature proof left_.
- **The earlier proof** is [`feature-proof-claude.md`](feature-proof-claude.md). The runs of this one are in [`recheck.txt`](checks/recheck.txt).

## The findings of the feature proof

| Finding | Now | What I read |
| --- | --- | --- |
| proof-1 | Closed, by text | Both pages and both JSDoc texts say the three things that the plan asks for. Both examples are true in the three engines: `Backspace` deletes text in the field, and `Enter` opens the FAB menu again. With `preventDefault()` neither happens |
| proof-2 | Closed | No key gave an item of a closed menu a `click`, in 120 cases in each engine. The browser took the focus from the item after 105 ms at most, and no item had it at the end |
| proof-3 | Closed, by text | Each sentence on a dialog now names the default `popover="auto"`, and says what a menu with `popover="manual"` does. It agrees with what the feature proof read |
| proof-4 | Closed | The new row passes in the three engines, and fails in each when the close waits for a microtask |

## Finding

### Canceling the key doesn't spare an item with `keepopen` a second click

**recheck-1, tier B, for the architect. It doesn't block.**

- **Current behavior:** a page's `keydown` listener on an item with `keepopen` calls the item's `click()` at <kbd>Enter</kbd> or <kbd>Space</kbd>. The item gets two `click`s, in the three engines, whether or not the listener cancels the key ([B](checks/recheck.txt)). The menu is still open, and its own key handler doesn't read whether the key is canceled.
- **What the texts say:** `menu.mdx` and the JSDoc of `mx-menu` tell the page to cancel the key, and give as the reason that _"The menu closes in that listener"_. With `keepopen` it doesn't close. `RD-280`'s amendment says that a page that clicks an item _"without it already gets two `click`s on `main`"_, which reads as if the cancellation gave one. The handler on `main` doesn't read it either. I read that in the code and didn't run it.
- **Why it is a problem:** a page that follows the advice for an item such as _Zoom in_ zooms twice.
- **How rare:** such a listener does what the key does without it.
- **Not a fault of property 5.4,** which is about a closed menu. An item without `keepopen` gets one `click`, canceled or not.
- **Required property:** the text on such a listener is true for an item with `keepopen` too, or a canceled key gives the item no second `click`.

## What else I looked for

- **The keys that move the focus** have no check that the menu is open. I expected a letter or an arrow to take the focus back into a menu that a listener of the page had just closed. It doesn't, in 96 cases in each engine.
- **`mx-select`** has its own key handler, so the change doesn't reach its keys. Its tests pass.

## Runs

**`verify`** passes on `bb4a390be`, [run 52661438453](https://github.com/ausginer/material-x/actions/runs/52661438453), in Chromium alone. The change draws nothing new, so there is no baselines proposal and none is needed.

**The affected files,** local, one engine at a time: `tests/menu`, `tests/select` and `fab-menu.browser.test.ts`.

| Engine   | Passed |                                   Failed |
| -------- | -----: | ---------------------------------------: |
| Chromium |    981 |                                        0 |
| Firefox  |    950 |                                        0 |
| WebKit   |    946 | 2, and both passed 3 of 3 when run again |

**The two in WebKit** are motion rows of the FAB menu's opening, _should have no step in the size and shape_. The feature proof saw such rows fail on the loaded machine too. This change touches only a comment in the FAB menu's source.

**Mutations repeated in the three engines:**

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| No check that the menu is open | The rows for Enter and Space | The same | The same, and the held Enter |
| A closed menu leaves the key | The row for Enter | The same | The same |
| The close in a microtask, for the FAB menu | The script's `click()` | The same, and two rows for Enter | The script's `click()` |

**The row on a held Enter** shows its fault in WebKit alone, as #1225 and its comment say. It caught the mutation in 4 of my 5 runs there, and passed in each of 5 on the unit. The rows for Enter and Space catch the same edit each time.

**None is read from the implementer's record alone.** The mutations of the first proof weren't repeated, because their code didn't change.

## Not checked

- Item 5 and #1280, and #1260.
- The other test files, in Firefox and WebKit. The merge queue runs them.
- Safari itself, a screen reader, and a real keyboard's repeat.
- An item with `keepopen` and such a listener in `mx-fab-menu`.
- **One departure from the task:** the last eight runs, of the held Enter alone in WebKit, started at an `anon` of 11253 and not under 11000.

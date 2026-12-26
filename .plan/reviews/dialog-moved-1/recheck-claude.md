# PR #1150, a dialog or a search view that a page moves or removes while it is open: recheck

**Files were read at:** `fc5eb925b`, the head of `material-x/dialog-moved-1` and of PR #1150. Runs and mutations were made in a worktree of its own at that commit, and each mutation was reverted.

**Scope:** the merge `7e29ce5d1` of `main` at `e07b9e516`, which has #1141, and the repair of proof-1 in `fc5eb925b`. The rest of the [feature proof](feature-proof-claude.md) of `1d40a1cc1` stands. The governing records are the same.

**Verdict: accepted at `fc5eb925b` in Chromium, Firefox and WebKit, once `verify` passes there.** Its Chromium job was still running. The merge is right, the two units' closing works together, and proof-1 is closed. No finding on the unit is open. One finding on an older row, tier B, is for the architect.

## The merge

- **`search-view.ts`:** both sides are whole. The hook is connected, and after it stands #1141's listener, which fires the host's `close` only for the dialog's own.
- **`search-view.browser.test.ts`:** the conflict was in the imports alone, and both sides' names are there. No row of either unit changed.

**The two units' closing works together.** The hook closes the native dialog, so its `close` has the dialog as its target, and #1141's condition lets it through. I [read](checks/recheck-readings.txt) both elements, in both layouts and the three engines, with a slotted element that fires a bubbling `close` of its own as it leaves:

- The host fires one `close` of its own for the move or the removal. The slotted element's passes through once, and isn't repeated.
- When `moveBefore()` keeps the element open, only the slotted element's is heard.
- A view that leaves an open `mx-dialog` closes alone, and the dialog stays open. When both move together, each fires its own.

## proof-1

**Closed.** The hook calls `getAnimations()` without the option, and its comment says why.

**My finding said more than I had read.** I compared the option in Chromium only, and it does have an effect in WebKit. There, a dialog that is moved during its entry keeps the fade of its scrim in the list, and the option ended that.

- **The page draws no scrim after the move,** with or without the option, and the fade ends by itself.
- **The difference is seen only when the page opens the dialog again within the entry's time.** With the option, the scrim is whole at once. Without it, the scrim goes on from where it was.
- **No property speaks of that,** and the second is no worse. So the repair stands.

## Finding

### A row of the search view reads the `close` event too early in Firefox

**proof-2, tier B.** It is older than this unit and is for the architect, as an issue.

- **Current behavior:** _mx-search-view closing, docked layout, by close() should fire close once at the host_ failed once in my first Firefox run of this head. The row waits two frames after `close()`. The browser fires the event in a task of its own, which can come later on a busy machine.
- **Evidence:** I repeated the row's steps 450 times on this head and 450 times with `main`'s `search-view.ts`. The event was late 6 times and once. It always came, and only once. The row is from #542, and this unit doesn't change it. The numbers are too small to say that the head is worse, and the hook does nothing in these steps.
- **Why it is a problem:** the merge queue runs this row in Firefox, so it can stop a pull request that has nothing to do with it. The row's four other cases wait in the same way.
- **Required property:** the row waits for the event, and still fails when the event is missing or fires twice.

The rows of #1045 wait two frames too, and I repeated their steps 1440 times in Firefox under the same kind of load. None was early.

## Runs

**The nine behavior and spec files of the dialog and the search, unmutated.**

| Engine             | Passed |      Failed | Skipped |
| ------------------ | -----: | ----------: | ------: |
| Chromium           |    507 |           0 |       4 |
| Firefox, first run |    479 | 1 (proof-2) |      31 |
| Firefox, last run  |    480 |           0 |      31 |
| WebKit             |    472 |           0 |      39 |

**The mutations that the change affects,** each in the three engines, on the rows of #1045 and #1118. The counts are of failing rows.

| Change | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| the exit left running | 12 | 0 | 0 |
| every animation finished, not only transitions | 4 | 0 | 0 |
| no hook in `mx-search-view` | 22 | 24 | 22 |
| the host's `close` for any target, #1141 undone | 2 | 2 | 2 |

They are the first proof's counts, and the zeros have its reasons. The other mutations weren't repeated, because the change doesn't touch what they remove.

**Size:** `aube exec just size` gives the report's 3862, 5648 and 59702 bytes.

## Not read

- `verify`'s Chromium job on this head, which was running.
- The rest of what the merge brings from `main`, such as the tooltip of #1126.
- The files that test every component, in Firefox and WebKit on this head. They passed at `1d40a1cc1`.

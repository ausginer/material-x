# The row for a closed search view: recheck

**Files read at `986d31ff3`,** the head of `material-x/search-view-keys-1` (#1141), in slot g. Written by the reviewer on 2026-12-26, on the coordinator's task.

**Contract:** [#1118](https://github.com/ausginer/material-x/issues/1118) r1, the second witness of property 1. The [feature proof](feature-proof-claude.md) accepted the rest at `7058128d7`, and no source has changed since.

**Verdict: accepted, with CI still to read.** The row is the witness that the contract asks for, and it closes reviewer-1. There are no new findings. The full `verify` run on this head ([run](https://github.com/ausginer/material-x/actions/runs/51963403945)) was still in progress when this was written.

## The row

- **It does what the witness says.** It opens the view, closes it, waits for the view's own `close`, and dispatches a `close` that bubbles from a slotted element. It expects two events in all, the view's and then the element's, and a view that is still closed.
- **It discriminates in Chromium, Firefox and WebKit** ([list](checks/recheck.txt)):

  | Source | The new row | Rows that fail in Chromium | In Firefox and in WebKit |
  | --- | --- | --- | --- |
  | As committed | Passes | 0 of 75 | 0 of 71, and 4 skipped |
  | As at `4e6cd36db` | Fails | 4 | 3 |
  | The target's comparison replaced by _the dialog isn't open_ | Fails | 1, this row alone | 1, this row alone |
  | A `close` of any target counts | Fails | 2 | 2 |

  On the base, Chromium has one more failure because only it runs the row driven through CDP.

- **The report's two readings hold.** I got the same counts in Chromium, 4 and 1.

## Scope

- **Mutations repeated in the three engines:** the three above. None is read from the implementer's record alone.
- **Not covered:** the other test files, and everything that the feature proof accepted. My engines ran one at a time, and other sessions' tests ran on the machine at the same time.

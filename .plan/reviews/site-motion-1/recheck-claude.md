# PR #1091, the site's scheme button and the motion of its color popover: recheck of the merge and of #1106

**Files were read at:** `4975bc917`, the head of `repo/site-motion-1` and of PR #1091. Written by the reviewer on 2026-12-25, on the coordinator's task.

**Governing records:** #1106 at r0, [`repo:RD-244`](../../decisions/RD-244.md) property 4, the [plan](../../site-motion-1/site-motion-plan.md) and the [feature proof](feature-proof-claude.md), which accepted `d0d1e9253`.

**Lens:** feature proof.

**Verdict: accepted at `4975bc917`, with no finding, once `verify` passes on it.** The merge `a56d69625` keeps both sides of each conflict, and the rows of `ccc529271` meet #1106. The branch and #1115 merge without a conflict, and their rows pass together in the three engines.

**`verify`:** [run 51821181354](https://github.com/ausginer/material-x/actions/runs/51821181354) on this head was still running when this was written. Its `webkit`, `static`, `docs`, `measurements` and `windows` jobs had passed. Its `chromium` and `firefox` jobs were pending.

## The merge

The merge was made again from its two parents and compared with `a56d69625`. They differ only in the files that conflict.

| Conflict | From the branch | From `main` |
| --- | --- | --- |
| `RD-139.md` | The paragraph on `RD-244`, unchanged | The amendment of property 7, unchanged |
| `tests/support/site.ts` | The scheme button's constants and helpers, and `mx-icon-button` in the list of the chrome's elements | `openPicker`, now shared |
| `picker.node.test.ts` | `waitForMotion`, and the rows that use it | The shared `openPicker` and `contrast`, in place of the file's own |
| `back-forward-cache.node.test.ts` | The readings of the button | The shared `openPicker` |
| The icon font | `light_mode` | Every icon of `main` |

- **The icon font** has the bytes that the branch had before the merge, and the same list of 86 icons. That list is `main`'s with `light_mode` added. Chromium draws each of the 86 as one icon. The other font files are `main`'s, byte for byte.
- **The rows of `main` that now open a popover with motion,** in `components.node.test.ts`, read the page's samples and tables and the seeds' border and background, which the motion doesn't change. They pass.
- **No source of the site was edited in the merge.** `chrome.styles.css` merged by itself, with the button's rules and `main`'s heading font.

## The rows of #1106

The number is the failed rows, among SM3 to SM5 and PK3.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| None | 0 | 0 | 0 |
| Both easings `linear`, the durations kept | 2 | 2 | 2 |
| The two easings exchanged, the durations kept | 2 | 2 | 2 |
| `aria-expanded="true"` after the opening's animations, the closing unchanged | 2 | 1 | 1 |

- **Each mutation fails the row that #1106 asks for,** in each engine: the two rows of the curves, and the new row of `aria-expanded`.
- **The second row that fails in Chromium** for the last mutation is PK3's of Escape, which closes the popover during its opening. The mutated page then writes `true` after `false`. That comes from how the mutation is written, and the implementer's record, which ran SM3 to SM5 alone, is right.
- **The required property 1 holds:** the rows pass on the unchanged site in the three engines, WebKit with its rounded numbers included, and have no engine condition.

## Beside #1115

Read at `d6b46553b`, its head.

- **They merge without a conflict,** in either file that both could touch. #1115 adds its rows at the end of `picker.node.test.ts`, and its style is in `controls.styles.css`, which this branch doesn't change.
- **Their rows can live together.** On the merged tree the whole picker file passes: 90 of 90 in Chromium, 89 in Firefox with 1 skipped, and 75 in WebKit with 11 skipped. The formatter, the type check of the `.ts` files and both linters pass there on what was merged.
- **#1115's rows already wait for the popover's motion.** Their reading of the pixels waits until nothing in the popover is animated, as this unit's plan asks of such a row.
- **Each side's rows still catch their defect** on the merged tree, in Chromium: with `linear` easings the 2 rows of the curves fail, and without the line 4 rows of #1071 fail.

## Runs

All readings are in [`checks/recheck.txt`](checks/recheck.txt).

- **Chromium, unmutated, with the run's own builds:** `picker`, `scheme`, `back-forward-cache`, `fonts`, `chrome` and `components`, 456 of 456.
- **Mutations repeated in the three engines:** the three of #1106. **In Chromium alone, on the merged tree:** the two above. **None was only read from the implementer's record.**
- **Not repeated:** the mutations of the feature proof, whose sources and rows the merge doesn't change.

## Scope

- **Covered:** the merge, #1106, and the merge with #1115.
- **Not covered:** Firefox and WebKit, unmutated, for the files other than `picker`, which `verify` reads. The `fonts` recipe wasn't run again. `main` has moved to `3b12349b3` since the merge: it merges without a conflict, and that tree wasn't run.
- **Baselines:** no visual row changes, and there is no proposal to inspect.

# PR #690: second recheck, the merge of `main` and `recheck-1`'s rows

**Files read at:** `2dc0770fd`, the head of PR #690 (`material-x/chip-1`), from `origin`, checked out detached in slot e. The head didn't change during the recheck.

**Subject:**

- `d096e8e86`: the plan's third amendment, the architect's ruling on [`recheck-1`](feature-proof-recheck-claude.md#recheck-1-no-row-holds-the-capture-phase-of-the-input-chips-host-listener);
- `95d1fb0c9`: the merge of `origin/main`, which resolves the three conflicts with #673 that the first recheck named;
- `2dc0770fd`: two rows for `recheck-1`, the report's section _The merge of main, and recheck-1_, and `checks/recheck-witnesses.txt`.

**Verdict: accepted at `2dc0770fd`.**

- `verify` [48774240192](https://github.com/ausginer/material-x/actions/runs/48774240192) passed on `2dc0770fd`, in every job.
- The merge changes nothing of the chips.
- The two new rows meet the third amendment, and C1 fails them in the three engines.
- `recheck-1` is resolved. No finding remains.

## The merge

- **The chips' source and rows don't change.** From the branch's parent to the merge, `src/chip` and `tests/chip` have no difference. From `main`'s parent, `src/snackbar` and `tests/snackbar` have none.
- **The three conflicted files keep both sides.**
  - `traits-baseline.browser.test.ts` imports and lists `ChipLike` and `InputChipLike` beside `main`'s `SnackbarLike`.
  - `support/visual-contracts.node.ts` keeps the chips' token registry beside `main`'s entries.
- **`traits-baseline.json` is the union of its parents** ([`checks/recheck-2-snapshot.txt`](checks/recheck-2-snapshot.txt), from [`probes/snapshot-union.mjs`](probes/snapshot-union.mjs)). Each of its 48 entries differs from each parent that has it only by the other side's trait keys, each `false`, and no entry is missing:
  - the 5 chip entries (the four chips and the set) gain `SnackbarLike: false`;
  - the snackbar's entry gains `ChipLike` and `InputChipLike: false`;
  - the 42 entries that both parents have gain both sides' keys.

  The coordinator's summary said "six chip entries": there are five.

## The rows of `recheck-1`

The plan's third amendment asks that C10's and C20's input chip `click()` rows hold for a listener that the page adds to the host before the element is defined. It names C1, the host listener in the bubble phase, as their witness.

- **Two new rows.** Each makes the chip in a `document.implementation.createHTMLDocument()` document, which has no custom element registry, and adds the listeners there. It reads that the chip isn't upgraded yet, adopts and connects it, which upgrades it, and calls `click()` on the host.
  - C10's new row expects one `click` at the host and at the document.
  - C20's new row, on a remove-only chip, expects nothing at either.

  This is the case of the first recheck's probe, made inside the test runner.

- **The mutations, in Chromium, Firefox and WebKit** ([`checks/recheck-2-mutations.txt`](checks/recheck-2-mutations.txt)), through [`recheck-mutations.sh`](recheck-mutations.sh). Unmutated, the two browser files passed 130 rows in Chromium, and 123 with 7 skipped in Firefox and in WebKit.

  | Mutation | Chromium | Firefox | WebKit | Rows that fail |
  | --- | --- | --- | --- | --- |
  | C1, the host listener in the bubble phase | 2 | 2 | 2 | the two new rows |
  | M1, every host `click` stopped | 2 | 2 | 2 | C10's two input chip `click()` rows |
  | M2, the host `click` let through | 4 | 4 | 4 | the disabled row, C20's two `click()` rows and its label press |
  | M3, a remove-only host `click` replaced by the remove button's activation | 2 | 2 | 2 | C20's two `click()` rows |
  | M4, the stop alone removed | 6 | 6 | 6 | M2's four rows and C10's two input chip `click()` rows |

  The rows that the amendment names fail under C1 in each engine, and M1 to M4 fail both the earlier rows and the new ones.

## `verify`

Run 48774240192 on `2dc0770fd` passed every job ([`checks/recheck-2-verify.txt`](checks/recheck-2-verify.txt)).

| Job | `chip.browser` | `chip-set.browser` | `chip.spec.browser` | Other files | Test files |
| --- | --- | --- | --- | --- | --- |
| `chromium` | 101 | 29 | 250 | `traits-baseline`, the snackbar's files, and V1 to V11 | 346 passed |
| `firefox` | 101, 6 skipped | 29, 1 skipped | 250 | `traits-baseline` and the snackbar's files | 243 passed, 1 skipped |
| `webkit` | 101, 6 skipped | 29, 1 skipped | 250, 18 skipped | `traits-baseline` and the snackbar's files | 242 passed, 2 skipped |

The skipped rows are the ones that the feature proof named: the Chromium tree rows, and the forced-colors rows in WebKit.

## Not repeated

- The first recheck's other mutations (R6, R7, W4 and W14). The merge doesn't change their code or their rows. The implementer's `checks/recheck-witnesses.txt` reports that R6 and R7 still fail.
- The size reading. The new commits change only rows and records.

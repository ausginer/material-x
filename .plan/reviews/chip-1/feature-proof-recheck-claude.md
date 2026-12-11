# PR #690: recheck of the chips' feature proof

**Files read at:** `317bffc73`, the head of PR #690 (`material-x/chip-1`), from `origin`, checked out detached in slot e. The head didn't change during the recheck.

**Subject:** the remedies of the [feature proof](feature-proof-claude.md)'s findings `reviewer-1` to `reviewer-5`:

- `7da46f2f7`: the source and the rows;
- `317bffc73`: the report's section _Remedies of the feature proof_;
- `checks/remedy-witnesses.txt`: the implementer's witnesses.

Read against [`repo:RD-154`](../../decisions/RD-154.md) as amended a second time, and the [plan](../../chip-1/chip-plan.md) as amended with it, both at `12c26925a`.

**Verdict: the five remedies hold, and #690 isn't accepted at `317bffc73` because `verify` hasn't passed there.**

- **Each finding is remedied.** Each of the plan's new witnesses, and the review's own mutations for the five findings, fail the rows named below in Chromium, Firefox and WebKit.
- **Blocked: `verify` has no run on `317bffc73`, and it can't have one.** GitHub reports #690 as `dirty`. `origin/main` has 9 commits that the branch doesn't, and #673 (`61be9392a`, `mx-snackbar`) conflicts with the branch in three files:
  - `tests/__snapshots__/traits-baseline.json`;
  - `tests/traits-baseline.browser.test.ts`;
  - `tests/support/visual-contracts.node.ts`.

  GitHub starts no `pull_request` run while those conflict. The last run, 48563709508 on `ba33dbce6`, is the feature proof's.

- **`recheck-1`, tier C, for the architect:** no row holds the capture phase of the input chip's host listener, which keeps a page listener that was added before the upgrade to one `click`.
- **Baselines:** the 11 images on the branch are byte-identical to `4e5f74224`, the proposal that the `baselines` pass approved. The remedies change no visual row. CI's `chromium` job on the head after the merge reads V1 to V11.

## Scope

- **Read:**
  - the diff from `b71f3539c` to `7da46f2f7` in `src` and `tests`: `input-chip.ts`, the input chip's sheet, `chip.browser.test.ts` and `chip-set.browser.test.ts`;
  - `RD-154`'s second amendment and the plan's amended C10, C20 and witnesses, in `12c26925a`;
  - the report's new section, `checks/remedy-witnesses.txt` and the pull request's description.
- **Runs, in slot e at `317bffc73`, after `aube install` and the builds of core and `vite-custom-element-assets`, one engine at a time:**
  - **The affected files, unmutated, in Chromium:**
    - `tests/chip`, its visual rows excluded;
    - `axe`, `reduced-motion`, `traits-baseline`, `private-properties`, `preflight-restore` and `core/hidden`;
    - `core/parts.node` and `support/visual-contracts.node`.

    13 files and 1122 rows passed. The visual rows are CI's.

  - **Mutations:** [`recheck-mutations.sh`](recheck-mutations.sh) ran 9 mutations on the chips' two browser files in each of the three engines ([`checks/recheck-mutations.txt`](checks/recheck-mutations.txt)). Unmutated, the two files passed 128 rows in Chromium, and 121 with 7 skipped in Firefox and in WebKit. The skipped rows are the Chromium tree rows.
  - **A probe:** [`probes/upgrade-click.ts`](probes/upgrade-click.ts) ([`checks/recheck-upgrade-click.txt`](checks/recheck-upgrade-click.txt)), in the three engines, unmutated and under C1.
- **Not repeated:**
  - the size reading: the input chip −3 B and `complete` +21 B, from the implementer;
  - the visual rows: the implementer ran V1 to V11 in Chromium against #695's images, and CI's run is the reading that counts;
  - the feature proof's other mutations, whose code the remedies don't change.

## The findings against their remedies

| Mutation | What it removes | Chromium | Firefox | WebKit | Rows that fail |
| --- | --- | --- | --- | --- | --- |
| M1 | the primary button's activation: every host `click` stopped, as at `b76d780e8` | 1 | 1 | 1 | C10's input chip `click()` row |
| M2 | the stop and the activation: the host `click` let through | 3 | 3 | 3 | C10's disabled input chip `click()` row, C20's `click()` row, C20's label press |
| M3 | a remove-only chip's host `click` replaced by the remove button's activation | 1 | 1 | 1 | C20's `click()` row |
| M4 | the stop alone: the primary button's `click` added, and the host's kept | 4 | 4 | 4 | M2's three rows and C10's input chip `click()` row |
| C1 | the capture phase of the host listener | 0 | 0 | 0 | none (`recheck-1`) |
| R6 | the set's `:focus-within` condition for a removal | 1 | 1 | 1 | C16's new row: a removal without focus |
| R7 | nothing: a 200ms `background-color` transition added to the chip's button | 4 | 4 | 4 | C19's four rows |
| W4 | the remove button's `stopPropagation()` | 7 | 7 | 7 | the feature proof's W4 rows |
| W14 | `inert` on a remove-only chip's primary button | 4 | 2 | 2 | the feature proof's W14 rows, the tree rows in Chromium only |

- **reviewer-1: remedied.** The input chip's host has a capture listener for a `click` whose path starts at the host. It stops the `click` and, without `removeonly`, calls the primary button's `click()`.
  - A page's listeners at the host and on the document see one `click` and no `remove`. A disabled chip's primary button fires nothing. A remove-only chip fires nothing, and a press on its label fires nothing, as property 15 says.
  - The plan's three witnesses (M1 to M3) and C10's third (M4) each fail the rows that the plan names, in the three engines. M1 to M3 fail the same rows in the implementer's witnesses and in mine.
  - The `@event click` JSDoc names the host's `click`.
- **reviewer-2: remedied.** C19's two rows read the button's look before `selected` changes. R7 now fails C19's four rows in Firefox too, as it does in Chromium and WebKit.
- **reviewer-3: remedied.** C16's new row prevents `mousedown`'s default in the set, removes a chip whose remove button a real click pressed while a page button had focus, and reads that focus stays on the page button. R6 fails it in the three engines. Unmutated, it passes in the three engines, so the press doesn't focus the remove button in any engine.
- **reviewer-4: remedied.** The `.remove > .press-target` rule is gone. C9's rows pass in the three engines, and the shared press-target sheet gives the same inset.
- **reviewer-5: remedied.**
  - The report's new section names `7da46f2f7` and says that `verify` was pending on the head that adds the section.
  - The pull request's description agrees with the branch: `RD-154`'s status sentence, the second amendment, #695's baselines and the remedies.

## recheck-1: no row holds the capture phase of the input chip's host listener

- **Tier:** C. The behaviour is correct in the three engines. No instrument that the repository relies on reads this case, and the plan names no witness for it.
- **Behaviour.** The probe adds a page listener to an `mx-input-chip`'s host before the element is defined, imports the chip, and calls `click()` on the host. In the three engines, the page's listener sees one `click`. With the chip's listener in the bubble phase (C1), it sees two in each engine: the host's `click`, which runs before the chip's listener because the page registered first, and the primary button's.
- **Why it matters.** `RD-154` property 2, as amended, says that listeners at the host see one `click`. The capture phase holds that for a listener that the page added before the upgrade, which a page does when it defines the element after rendering it. C1 fails no row in any engine, because every row adds its listeners after the chip's constructor has added its own.
- **Routing.** For the architect: whether a row holds a listener that the page added before the upgrade. Not a defect of this branch, and it doesn't block acceptance.
- **Evidence.** [`checks/recheck-upgrade-click.txt`](checks/recheck-upgrade-click.txt), and C1 in [`checks/recheck-mutations.txt`](checks/recheck-mutations.txt).
- **Required property.** `RD-154` property 2's single `click` at the host, for a listener added before the upgrade too.

## Open

- **For the implementer:** merge `main` and resolve the three conflicts with #673. A change to the chips' source or rows in the merge, beyond resolving those conflicts, gets a recheck.
- **For the gate:** `verify` on the head after the merge. Its `firefox` and `webkit` jobs must pass the chips' three row files, and its `chromium` job V1 to V11. #690 is accepted then, unless that run fails.
- **For the architect:** `recheck-1`.

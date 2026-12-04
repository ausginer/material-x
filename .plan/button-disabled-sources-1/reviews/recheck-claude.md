# A grouped button's own and group disabled (#404 r1) — recheck

**Files were read at:** `716e556bd` (`material-x/button-disabled-sources-1`, the head of #412, detached in slot g, equal to `origin`). **Diff rechecked:** `4e515897b`, the [feature proof](feature-proof-claude.md)'s commit, to `716e556bd`.

**Governing records:**

- #404 at revision 1, read with `node .scripts/finding.ts 404 r1`. Property 1's witness now has three rows per group element. The first connects the link button in a group that already has `disabled`. The second sets the group's `disabled` after the link button connected. Each of these reads the anchor's three attributes and clicks it. The third changes the `href` while the group disables the link button. Properties 2 to 4 are unchanged.
- The architect's rulings on the feature proof: reviewer-1 is #413 (tier A, open), and #412 doesn't wait for it. reviewer-2 is #404 r1. reviewer-3 is the implementer's.
- The unit's record at `716e556bd`: [`button-disabled-sources-report.md`](../button-disabled-sources-report.md), `checks/before-r1.txt`, `checks/mutations-r1.txt` and `probes/mutate.ts`.

**Lens:** recheck of what `716e556bd` changed: the rows, the report, #412's description and `accessibility.md`. No source file changed after `eb409b156`, so the feature proof's readings of the source and of properties 2 to 4 stand. Each run is saved in [`checks/recheck-checks.txt`](checks/recheck-checks.txt) (§1 to §4). I repaired nothing. I reverted each mutation, and the tracked tree was clean after each revert. To read the witness, I wrote the head's test file into the tree at `7340c3a8e`, where the file doesn't exist, and I removed it afterwards.

**Verdict: #412 meets #404 r1, and the feature proof's three findings are closed.** r1's three witness shapes are committed rows in both groups. The six added rows fail against the source before the repair, in the three engines. M5 and M6 each fail committed link-button rows in the three engines. `verify` run 46694303663 passed on `716e556bd`, a full run. No new finding.

## r1's witness for property 1

| Shape that r1 names | Committed rows (per group) | Reading |
| --- | --- | --- |
| Connect the link button in a group that already has `disabled`, read the three attributes, click | _connected in a disabled group_: _should remove its anchor from navigation and the tab order_, and _should prevent the default of a click on its anchor and stop it_. `createFixture(…, true)` sets the group's `disabled` before the group connects | Pass at the head in Chromium ([§1](checks/recheck-checks.txt)), Firefox and WebKit ([§2](checks/recheck-checks.txt)). Fail before the repair in the three engines ([§3](checks/recheck-checks.txt)) |
| Set the group's `disabled` after the link button connected, read the three attributes, click | _disabled by its group after it connected_: the same two rows | The same |
| Change the `href` while the group disables the link button, read the `href` | _should keep a changed href off its anchor_: connected in a disabled group, then `href="#changed"`, anchor `href` read as `null` | The same |

Each of the first two shapes is two rows, one for the attributes and one for the click, as in the feature proof. r1 says that each shape fails today on the `href`. The attribute rows and the `href` row do. The click rows fail on the click, which the shape also asserts. I don't count this as a departure, because together the two rows assert everything that the shape asserts.

**Before the repair** ([§3](checks/recheck-checks.txt)), in Chromium, Firefox and WebKit: 42 of 50 rows fail. These are the 36 rows that failed before r1 and the 6 added rows, as `checks/before-r1.txt` records for Chromium. The 8 passing rows are the native-button rows in the group-first order, as before.

## Mutations

Repeated in the three engines, with the committed file only and without my probe ([§4](checks/recheck-checks.txt)). The edits are the feature proof's, and `probes/mutate.ts` at the head has the same edits.

- **M5** (the `href` callback reads the host's own attribute): in each engine, the two _should keep a changed href off its anchor_ rows fail, 2 of 50. Core's 10 linkable rows pass, as before.
- **M6** (the context's first delivery skips `disabled`): in each engine, the four _connected in a disabled group_ rows and the two `href` rows fail, 6 of 50. The `href` row's link button also connects in a disabled group.

Each result is the same in the three engines and matches `checks/mutations-r1.txt`. M1 to M4 weren't repeated, because the rows they failed didn't change and no source changed.

## The feature proof's findings

| Finding | Status at `716e556bd` |
| --- | --- |
| reviewer-1, Tier A: a button moved out of a disabled group | **Closed for #412** by the architect's ruling. It is #413 (open, `tier:A`, `pkg:material-x`). The report's _Read beyond the finding_ and #412's description now name #413. They now say that `main` re-enables the button after its own `disabled` is set and removed, and that the repair changes this |
| reviewer-2, Tier B: property 1's rows miss two paths | **Closed.** #404 r1 names the paths, and the rows above cover them and catch M5 and M6 in the three engines |
| reviewer-3, Tier C: `accessibility.md` names `useDisableable` in `ButtonCore.ts` | **Closed.** Line 10 now says that one function in `useButtonCore` reads the own and the group `disabled` and sets the internal button's native `disabled`. That matches `ButtonCore.ts`. Line 12 now says that the link treatment applies from either source and that `link-button.ts` passes `useDisableableLinkable` to `useButtonCore`, which also matches |

## Not covered

The rest of the suite, which is CI's: run 46694303663 passed on `716e556bd`. Format and lint of the test file: CI's `static` job passed in the same run. The feature proof's _Not covered_ list stands, including the ripple, which reads only the host's own attribute and which I named for the architect with no tier.

## Next

The architect: the acceptance of #404 at `716e556bd`, or at this record's commit, revision 1. `verify` passed on `716e556bd`, and this record's commit is `[noci]`.

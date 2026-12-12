# PR #721, the list items' press on the runtime spring: recheck of `recheck-1`

**Files were read at:** `52fad3c55`, the head of `material-x/spring-list-press-1` and of PR #721, in slot e. **Remediation reviewed:** `f4129c82b...52fad3c55`, all of it: L-10's check in `packages/material-x/tests/list/list-item-press.spec.browser.test.ts`, and the report's L-10 sentence and its _Remediation of the recheck_, with `checks/recheck-l10.txt` and `probes/recheck-l10.sh`. Slot e was used read-only. W2 was reverted after each run, and `git status` was clean before this record was written.

**Governing records:** [the recheck](recheck-claude.md) of `8544a03b6`, its `recheck-1` and its _Next_: rerun L-10 under W2 in the three engines. [The feature proof](feature-proof-claude.md) and the [plan's rulings](../../spring-list-press-1/spring-list-press-plan.md#feature-proofs-rulings) for the rest.

**Lens:** feature proof, recheck. Every claim comes from my own runs or reading.

**Verdict:** `recheck-1` is fixed. `verify` passes on `52fad3c55`. With `reviewer-1`, `reviewer-2` and `recheck-1` fixed, `reviewer-3` accepted by the architect's ruling with #722 open, and `reviewer-4` asking for nothing, **this review accepts #721 at `52fad3c55`.**

## `recheck-1`: L-10's check that the corner has no transition

- **The change.** L-10 now looks for a `CSSTransition` of each of `border-top-left-radius`, `border-top-right-radius`, `border-bottom-right-radius` and `border-bottom-left-radius` on the container, and expects none. The corner check beside it is unchanged. The comment says why the longhands are named.
- **Unmutated,** the file's 39 rows pass in Chromium, Firefox and WebKit ([output](checks/recheck-2-l10.txt)).
- **Under W2,** L-10 fails for each of the four items in each engine ([output](checks/recheck-2-l10.txt)):

  | Engine   | Rows that fail                                | L-10   |
  | -------- | --------------------------------------------- | ------ |
  | Chromium | 16: L-1 and L-2 without `actions`, L-10, L-13 | 4 of 4 |
  | Firefox  | 8: L-10, L-13                                 | 4 of 4 |
  | WebKit   | 16: L-1 and L-2 without `actions`, L-10, L-13 | 4 of 4 |

  These are the counts that my longhand probe gave at `8544a03b6`, and the implementer's [`recheck-l10.txt`](../../spring-list-press-1/checks/recheck-l10.txt) gives the same.

- **The report's L-10 sentence** now says that the selection change starts the four longhand transitions in each engine for each item, and that L-10 reads them. That matches what my probe read at `8544a03b6` ([`checks/recheck-probe.txt`](checks/recheck-probe.txt)).

**Fixed.** `reviewer-1`'s required property holds: L-2 fails W15 in each engine, W2 can't be shown by a course row in Firefox or for an item with `actions`, and the report says why. L-10 fails W2 in each engine for each item.

## `verify`

`verify`'s run 48919597147 on `52fad3c55` passes: `chromium`, `firefox` and `webkit` pass ([CI](checks/recheck-2-ci.txt)). `list-item-press.spec.browser.test.ts`'s 39 rows pass in the `firefox` and `webkit` jobs. The WebKit card row that failed on `8544a03b6`, `interactive-card.spec.browser.test.ts`'s IC-3 hover, passes in this run.

## Scope

- **Ran:** `list-item-press.spec.browser.test.ts` unmutated and under W2, in Chromium, Firefox and WebKit, one engine at a time.
- **Not rerun:** the other files and mutations. The remediation changes one row's check and the report. The recheck at `8544a03b6` covers the rest, and `verify` on this head runs every row in the three engines.

## Next

#721 is accepted by this review at `52fad3c55`. The record commit that follows changes only `.plan/`, so `verify` on `52fad3c55` stands for it. Arming #721 is the coordinator's step. The stacked #725, #726 and #727 follow it.

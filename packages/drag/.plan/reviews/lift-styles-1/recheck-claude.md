# PR #387, `DRD-73`: recheck of `reviewer-1` to `reviewer-3`

**Files were read at:** `c0aadfaf3`, the head of `drag/lift-styles-1`, detached in slot h. The last code commit is `2a1792652`. **Diff rechecked:** `4e86967c0..c0aadfaf3`, the [feature proof](feature-proof-claude.md)'s head to this head, all of it:

- `46f9d6a49`: the architect's rulings;
- `2a1792652`: T3, T4 and the JSDoc;
- `c0aadfaf3`: the owner's Q3 (a).

**Governing records:**

- `DRD-73` with its two notes of 2026-12-01 and Q3.
- The plan's note of 2026-12-01 and its amendment.
- The contract's _Lift_ row and its change-record row.
- The implementer's dated section of the report, and [`checks/t3-t4-witnesses.txt`](../../lift-styles-1/checks/t3-t4-witnesses.txt).

**Lens:** a recheck of what the remediation changed. The runs are in [`checks/`](checks/), and the scripts in [`probes/`](probes/), under the `recheck-` prefix.

- **Restoring:** each mutation was restored with `git checkout --`.
- **Probe file:** it sat in `packages/drag/tests/` only while it ran.
- **State:** `git status` was clean before this record.

**Verdict:**

- **`reviewer-1` is closed by the owner's Q3 (a).** The record states the answer, the cost, the condition and the new _Lift_ row, and `DRD-73` and the contract agree.
- **`reviewer-2` is repaired.** T3 and T4 pass, and each witness fails its own row and no other, in the three engines.
- **`reviewer-3` is repaired.** The JSDoc is the architect's text, verbatim.
- **CI:** `verify` on `2a1792652` passed.
- **One Tier C finding, `recheck-1`, is routed to the architect.** The new cost bullet says that a running descendant transition _"restarts from its current color, with its full duration"_. Measured in the three engines, the replacement keeps the original's progress and ends within 52 ms of when the original would have. The record overstates the cost. It doesn't block the unit.

**The unit can be accepted.**

## `reviewer-1`: Q3 (a), in the record

- **`DRD-73`'s status sentence** names the owner's Q3 (a) and the second note of 2026-12-01.
- **The note of the owner's answer** quotes the owner's words. It states Q3 (a):
  - property 1 stands;
  - the costs gain the bullet;
  - the contract's _Lift_ gets the new text;
  - no code, row or size changes.

  It also states the condition: a case where the restart breaks something reopens Q3, the owner then expects (b), and such a case is a finding against `DRD-73`.

- **The cost bullet** (`DRD-73.md:37`) is word for word the text that Q3 (a) proposed.
- **The contract's _Lift_ row** (`contract.md:16`) reads _"Top-layer promotion of the visual, with the visual's rendering preserved, except a descendant's transition of a property that promotion changed"_. That is exactly the text in the Q3 (a) note (`DRD-73.md:66`). A change-record row of 2026-12-01 (`contract.md:391`) cites `DRD-73` and #373 and says what it used to say.
- **The architect's reading of the probe** matches my [`checks/promotion-probe.txt`](checks/promotion-probe.txt):
  - cancelled and replaced in the three engines;
  - `transitionrun`, `transitionstart` and `transitioncancel` in Chromium;
  - `transitionrun`, `transitionstart` and `transitionend` in Firefox;
  - nothing in WebKit's idle case.

  Its claim that no Material X component is such a visual holds: `mx-list-item`'s `:host` sets `color`.

- **No code changes for `reviewer-1`:** `git diff 4e86967c0 c0aadfaf3 -- packages/drag/src` is empty.

## `reviewer-2`: T3 and T4, re-run

The runs are in [`checks/recheck-t3-t4.txt`](checks/recheck-t3-t4.txt). Each engine ran on its own, with drag's `lift.browser.test.ts` in its `browser` and `consumer` projects.

| Run | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| unmutated | 10 of 10 pass | 10 of 10 pass | 10 of 10 pass |
| `LIST_SEPARATOR` splits on every comma | T3 fails (`lift.browser.test.ts:132`), in both projects: `[ 'translate', '--lift-test-a' ]` against `[ '--lift-test-a' ]` | the same | the same |
| `list[i]` in place of `list[i % list.length]` | T4 fails (`:154`), in both projects: `{ duration: 250, delay: 0 }` against `{ duration: 1000, delay: 250 }` | the same | the same |

**Each mutation fails its own row and no other.** Both rows read the running transitions through `getAnimations()`, as the plan's note asks.

- **T3** rests at `translate: 1px 0`. The plan's amendment names that, with its reason: the lift's `translate: none` must be a change for a `translate` transition to exist. It asserts the effect's easing, `cubic-bezier(0.2, 0, 0, 1)`.
- **T4** asserts the duration and the delay of each of the two custom properties.

These are the two mutations that survived the feature proof.

**CI:** `verify` run 46629446708 on `2a1792652` passed. Its `firefox` job (142580122913) and `webkit` job (142580122914) each pass `tests/lift.browser.test.ts`, 5 rows, in `browser/drag` and in `consumer/drag`, and each ran 152 files and skipped 1. The head's reduced run, 46633225183, passed.

## `reviewer-3`: the JSDoc

`packages/material-x/src/list/sortable-list.ts:65–68` reads _"A page's `color` and `background-color` on an `mx-list-item` replace them, and a page's popover rule that sets either keeps that one at the color the item had before the lift."_ That is the plan's note's text, verbatim, with the sentences on `--md-list-item-container-color` and other popover rules kept.

The statement is accurate. Promotion changes only the property that the page's popover rule sets, so the lift copies only that one. The other keeps the reorder color. The Q3 (b) wording doesn't apply under Q3 (a), as the plan's note says.

## Findings

### `recheck-1` — Tier C, routed: the cost bullet overstates what the restart does

- **Finding:** `DRD-73`'s new cost says _"A descendant's `color` transition that is running at the grab restarts from its current color, with its full duration"_ (`packages/drag/.plan/decisions/DRD-73.md:37`). The contract's change-record row says it _"restarts"_ (`packages/drag/.plan/contract.md:391`).
- **The setup:** [`probes/recheck-restart-duration.browser.test.ts`](probes/recheck-restart-duration.browser.test.ts), with a descendant `color` transition of 2 s, linear, started just before the grab ([`checks/recheck-restart.txt`](checks/recheck-restart.txt)).
- **What it measures:**

  | Engine | Elapsed at the grab | The replacement's duration | Its progress | Its end against the original's |
  | --- | --: | --: | --: | --: |
  | Chromium | 136 ms | 2000 ms | 0.042 | +52 ms |
  | Firefox | 117 ms | 1967 ms | 0.042 | −1 ms |
  | WebKit | 49 ms | 1984 ms | 0.008 | +16 ms |

- **What that shows:**
  - **The replacement is a new animation, as the bullet says.** Its progress isn't 0, though, and its color right after the grab (`rgb(15, 0, 0)` in Chromium) is about where the original would be.
  - **It ends close to when the original would have.** _"From its current color, with its full duration"_ would mean ending one elapsed time later, 136 ms in Chromium. Measured, it ends at most 52 ms later, and in Firefox within a millisecond.
- **Why it matters little:** the record is an internal decision and contract entry. The behavior it describes is milder than it says, so no consumer is misled into harm. It is Tier C.
- **Limits:** one duration and one elapsed time each. The probe reads `startTime`, or the timeline's time while that is unresolved, and `getComputedTiming().endTime`.
- **Required property:** the cost states what the restart does as the engines show it, which is a replacement that keeps about the original's progress and end, not a fresh run of the full duration. Or it states the bound that the architect accepts.
